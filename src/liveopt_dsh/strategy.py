"""Interactive route approval shared by the web bridge and the MCP worker."""

from __future__ import annotations

import json
import os
import re
import tempfile
import time
from contextlib import contextmanager
from contextvars import ContextVar
from typing import Any

from evo2.agents.liveopt_workbench_impl import _solver_mode

from .app_settings import DEFAULT_GENERATIONS, DEFAULT_POPULATION_SIZE
from .store import StateStore, _checked_id


APPROVAL_SECONDS = 15 * 60
_ROUTE = ContextVar("lanchou_solver", default=("auto", "unknown"))
KINDS = {"linear", "nonlinear", "pareto", "unknown"}
BUDGET_LIMITS = {"population_size": (2, 10_000), "generations": (1, 10_000)}


def solver_kind(spec: dict, metadata: dict) -> str:
    mode = _solver_mode(spec)
    if mode == "auto":
        selection = str(metadata.get("selection", "")).lower().replace("-", "_")
        if selection in {"nsga2", "nsga_ii", "moea"}:
            return "moea"
        if selection in {"scalar", "scalar_ga", "ga", "tournament"}:
            return "scalar_ga"
        if selection:
            return _solver_mode({"solver_mode": selection})
    return mode


def proposal(request: dict, snapshot: dict | None = None) -> dict:
    """Hints are provisional. The engine checks the selected route again at compile time."""
    previous = snapshot or {}
    search = previous.get("search", {})
    prior = solver_kind(previous.get("problem_spec", {}), previous.get("result", {}).get("metadata", {}))
    preference = request.get("solver_preference", previous.get("solver_preference", "auto"))
    kind = request.get("problem_kind", "unknown")
    if kind not in KINDS:
        raise ValueError("Unknown problem kind")
    text = str(request.get("problem") or request.get("update") or "")
    text = re.split(r"Current runtime context\. This snapshot supersedes|<runtime[-_]context>", text, maxsplit=1, flags=re.I)[0]
    text = re.sub(r"\[(?:LiveOpt|MAPLE) upload:\s*([^;\]\n]+)(?:;[^\]\n]*)?\]", r"\1", text, flags=re.I)
    if kind == "unknown":
        signals = re.sub(r"(?:不(?:要|是|用|需要)|无需|不考虑)\s*(?:求)?(?:帕累托|多目标|非线性|帕雷托)|\b(?:not|no)\s+(?:pareto|nonlinear|multi[- ]objective)\b", "", text, flags=re.I)
        if re.search(r"帕累托|多目标|帕雷托|\b(?:pareto|multi[- ]objective|nsga[- ]?(?:ii|2))\b", signals, re.I):
            kind = "pareto"
        elif re.search(r"非线性|\bnon[- ]?linear\b", signals, re.I):
            kind = "nonlinear"
        elif re.search(r"线性规划|混合整数规划|\b(?:lp|milp|linear program(?:ming)?)\b", signals, re.I):
            kind = "linear"
        elif snapshot:
            kind = previous.get("problem_kind") or "unknown"
            if kind not in KINDS or kind == "unknown":
                kind = {"linear_mip": "linear", "moea": "pareto"}.get(prior, "unknown")
    options = ["auto", "exact", "evolutionary"]
    if kind in {"nonlinear", "pareto"}:
        options.remove("exact")
    recommended = {"linear": "exact", "nonlinear": "evolutionary", "pareto": "evolutionary"}.get(kind, "auto")
    if prior in {"scalar_ga", "moea"} and kind == "unknown":
        recommended = "evolutionary"
    if recommended not in options:
        recommended = "auto"
    selected = preference if preference in options and preference != "auto" else recommended
    tables = (request.get("public_context") or previous.get("public_context") or {}).get("tables", {})
    table_sizes = [len(rows) for rows in tables.values() if isinstance(rows, list)] if isinstance(tables, dict) else []
    return {
        "kind": kind,
        "tables": len(table_sizes), "rows": sum(table_sizes),
        "prior": prior if snapshot else None,
        "rebuild_for": [r for r in options if snapshot and switch_required(prior, r, kind)],
        "turn": int(previous.get("turn", -1)) + 1,
        "summary": " ".join(text.split())[:240],
        "recommended": recommended,
        "selection": selected,
        "options": options,
        "population_size": request.get("population_size", search.get("population_size", DEFAULT_POPULATION_SIZE)),
        "generations": request.get("generations", search.get("generations", DEFAULT_GENERATIONS)),
        "expires_at": time.time() + APPROVAL_SECONDS,
    }


def validate_decision(offer: dict, body: dict) -> dict:
    if not isinstance(body, dict):
        raise ValueError("Expected a solver decision")
    if body == {"action": "cancel"}:
        return body
    route = body.get("solver_preference")
    if body.get("action") != "confirm" or route not in offer["options"]:
        raise ValueError("Choose an available solving strategy")
    allowed = {"action", "solver_preference"}
    result = {"action": "confirm", "solver_preference": route}
    if route != "exact":
        for name, (low, high) in BUDGET_LIMITS.items():
            n = body.get(name, offer[name])
            if type(n) is not int or not low <= n <= high:
                raise ValueError(f"{name} must be an integer between {low} and {high}")
            allowed.add(name)
            result[name] = n
    if set(body) - allowed:
        raise ValueError("Unexpected fields in solver confirmation")
    return result


def decision_path(store: StateStore, job_id: str):
    return store.jobs_dir / f"{_checked_id(job_id)}.decision"


def submit_decision(store: StateStore, job_id: str, body: dict) -> dict:
    """Publish only a complete choice. Two browser tabs cannot override each other."""
    job = store.load_job(job_id)
    offer = job.get("progress", {}).get("strategy", {})
    if job.get("status") != "awaiting_confirmation" or time.time() >= offer.get("expires_at", 0):
        raise RuntimeError("Strategy request is no longer pending")
    decision = validate_decision(offer, body)
    path = decision_path(store, job_id)
    with tempfile.NamedTemporaryFile(mode="w", dir=path.parent, delete=False) as output:
        tmp = output.name
        json.dump(decision, output, allow_nan=False)
    try:
        os.link(tmp, path)
    except FileExistsError as exc:
        raise RuntimeError("A decision has already been received") from exc
    finally:
        os.unlink(tmp)
    return {"job_id": job_id, "action": decision["action"]}


@contextmanager
def solve_scope(preference: str, kind: str = "unknown"):
    token = _ROUTE.set((preference, kind))
    try:
        yield
    finally:
        _ROUTE.reset(token)


def switch_required(prior: str, route: str, kind: str) -> bool:
    if prior in {"linear_mip", "exact_enumeration"} and (route == "evolutionary" or kind in {"nonlinear", "pareto"}):
        return True
    if route == "exact" and prior != "linear_mip":
        return True
    return ((kind == "pareto" and prior == "scalar_ga")
            or (kind in {"linear", "nonlinear"} and prior == "moea"))


def route_instruction() -> str:
    preference, kind = _ROUTE.get()
    if kind == "pareto":
        return "Keep every independent Pareto objective and set solver_mode='moea'. Never scalarize."
    if preference == "exact":
        return "Use solver_mode='linear_mip' with a complete linear_program_spec. Preserve the user's objective direction."
    if preference == "evolutionary":
        return ("Use typed segments and evaluate(). Choose scalar_ga for one objective, moea for separate objectives. "
                "Do not use linear_mip or enumeration.")
    if kind == "nonlinear":
        return "Use typed segments and scalar_ga for the single nonlinear objective. Preserve all nonlinear terms."
    return ""


def enforce_route(problem_spec: dict, preference: str | None = None) -> None:
    active, kind = _ROUTE.get()
    preference = preference or active
    mode = _solver_mode(problem_spec)
    if preference == "exact" and mode != "linear_mip":
        raise ValueError(f"Exact Solver was requested, but the Workbench produced solver_mode={mode!r}. Use linear_mip.")
    if preference == "evolutionary" and mode in {"linear_mip", "exact_enumeration"}:
        raise ValueError(f"Evolutionary Search was requested, but the Workbench produced solver_mode={mode!r}. Use scalar_ga or moea.")
    if kind in {"linear","nonlinear"} and mode == "moea":
        raise ValueError("A single-objective model was confirmed. Return one objective.")
    if kind == "nonlinear" and mode == "linear_mip":
        raise ValueError("Preserve nonlinear terms instead of forcing a linear model.")
    if kind == "pareto" and mode not in {"moea", "auto"}:
        raise ValueError("Separate Pareto objectives require moea with at least two objectives, not a weighted scalar.")

