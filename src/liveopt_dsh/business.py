"""Convert the engine's minimized costs to user-facing metrics at read boundaries."""

from __future__ import annotations

import math

from .serialization import candidate_summary
from .strategy import solver_kind


def solver_info(spec, metadata, preference=None):
    metadata = metadata or {}
    mode = solver_kind(spec, metadata)
    names = spec.get("objective_names") or []
    directions = ["min"] * (len(names) or 1)
    backend = {"moea": "NSGA-II", "scalar_ga": "GA", "exact_enumeration": "Enumeration"}.get(mode)
    if mode == "linear_mip":
        lp = spec.get("linear_program_spec") or spec.get("lp_spec") or spec.get("milp_spec") or {}
        sense = lp.get("sense", (lp.get("objective") or {}).get("sense", "min"))
        if str(sense).lower() in {"max", "maximize"}:
            directions = ["max"]
        solver = metadata.get("solver") or {}
        tag = solver.get("solver") if isinstance(solver, dict) else None
        integer = any(isinstance(v, dict) and str(v.get("type", "")).lower() in {"int", "integer", "binary"}
                      for v in lp.get("variables", []))
        backend = "MILP" if tag == "scipy.milp" or integer else "LP"
    return {
        "mode": mode, "method": backend, "preference": preference,
        "objective_directions": directions,
        "status": metadata.get("solver_status"),
        "executed_generations": metadata.get("executed_generations", 0),
        "population_size": metadata.get("population_size"),
    }


def snapshot_info(snapshot):
    demo = snapshot.get("demo_metadata") or {}
    if demo.get("mode") == "redispatch" and demo.get("method") == "DP":
        return {"mode": "dispatch_dp", "method": "DP", "objective_directions": ["min", "min"]}
    if demo.get("mode") == "finance_qp":
        return {"mode": "finance_qp", "method": "QP", "objective_directions": ["max", "min"]}
    return solver_info(snapshot.get("problem_spec") or {}, (snapshot.get("result") or {}).get("metadata"),
                       snapshot.get("solver_preference"))


def flip_values(values, directions):
    return [(-v if i < len(directions) and directions[i] == "max" and isinstance(v, (int, float)) else v)
            for i, v in enumerate(values)]


def max_lp(info):
    return info.get("mode") == "linear_mip" and info.get("objective_directions") == ["max"]


def display_candidate(candidate, info):
    row = candidate_summary(candidate)
    if row and max_lp(info):
        row["objectives"] = flip_values(row["objectives"], ["max"])
        if row.get("scalar") is not None:
            row["scalar"] = -row["scalar"]
    return row


def display_history(history, info):
    if not max_lp(info):
        return list(history)
    return [{**row, "best_scalar": -row["best_scalar"]} if row.get("best_scalar") is not None else row
            for row in history]


def verify_result(result, spec, kind="unknown"):
    mode = solver_kind(spec, result.metadata)
    if kind == "pareto" and mode != "moea":
        raise ValueError("The confirmed Pareto search returned a scalar result. Keep objectives separate.")
    if kind in {"linear", "nonlinear"} and mode == "moea":
        raise ValueError("Expected one objective but the solver returned multiple objectives")
    width = len(spec.get("objective_names") or [])
    found = False
    for candidate in [result.best, *result.archive, *result.population]:
        fitness = candidate.result if candidate else None
        if fitness is None or not fitness.feasible:
            continue
        values = fitness.objectives or [fitness.scalar]
        if not all(math.isfinite(float(v)) for v in values):
            raise ValueError("A feasible candidate has non-finite objective values")
        if mode == "moea" and len(values) < 2:
            raise ValueError("Pareto search requires at least two separate objective values")
        if width and len(values) != width:
            raise ValueError("The number of objective names must match the values in evaluate()")
        width = width or len(values)
        found = True
    if found and result.best and result.best.result and result.best.result.feasible:
        return
    raise ValueError("No feasible solution found with the current constraints and budget. "
                     "Review hard limits or increase the search budget.")

