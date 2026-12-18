"""Authenticated, bounded trials. Never share state with the MCP coordinator."""
import re
import threading
import uuid

from .app_settings import DEFAULT_GENERATIONS, DEFAULT_POPULATION_SIZE
from .compat import evolution_progress, install_provider_compatibility
from .fashion import NAMES, solve
from .jobs import JobManager, TERMINAL_STATUSES
from .serialization import candidate_to_record
from .store import StateStore


def _validate_budget(generations, size):
    if (type(generations) is not int or not 1 <= generations <= 5000
            or type(size) is not int or not 10 <= size <= 100 or size * generations > 100_000):
        raise ValueError("invalid trial budget")


class Trials:
    def __init__(self, root):
        self.store = StateStore(root / "fashion-trials")
        self.guard = threading.Lock()
        self.manager = None
        self.current = None

    def lookup(self, store, session):
        return self.store if re.fullmatch(r"trial-[0-9a-f]{16}", session) else store

    def submit(self, body, *, finance=False):
        if not isinstance(body, dict):
            raise ValueError("invalid trial")
        generations = body.get("generations", DEFAULT_GENERATIONS)
        size = body.get("population_size", DEFAULT_POPULATION_SIZE)
        stage = body.get("stage",0)
        en = body.get("language") == "en"
        if type(stage) is not int or stage not in (0,1):
            raise ValueError("invalid trial budget or stage")
        if not finance:
            _validate_budget(generations, size)
        seeds = []
        initial = body.get("initial_session")
        if initial is not None:
            if finance or not stage or not isinstance(initial, str) or not re.fullmatch(r"trial-[0-9a-f]{16}", initial):
                raise ValueError("invalid base plan")
            try:
                previous = self.store.load_snapshot(initial)
            except KeyError as exc:
                raise ValueError("unknown base plan") from exc
            demo = previous.get("demo_metadata", {})
            if demo.get("mode") != "fashion" or demo.get("stage") != 0:
                raise ValueError("wrong base plan")
            seen = set()
            for row in previous["result"]["population"]:
                genome = row.get("genome") or {}
                key = tuple(genome.get("outsourced", []))
                if key and key not in seen and (row.get("result") or {}).get("feasible"):
                    seen.add(key)
                    seeds.append(genome)
                    if len(seeds) == size // 2:
                        break
        sid = "trial-"+uuid.uuid4().hex[:16]
        names = ["Extra production cost (CNY)","Satisfaction loss (pts)"] if en else NAMES
        def run(progress):
            if finance:
                from .finance import efficient_plans
                objectives = ["Annual return (%)","Volatility (%)"] if en else ["预期年化收益率（%）","年化波动率（%）"]
                progress("quadratic_solver", objective_names=objectives, solver_mode="finance_qp",
                         solver_info={"mode":"finance_qp","method":"QP","objective_directions":["max","min"]})
                options = efficient_plans(stage,en)
                title = ("Seller portfolio" if en else "跨境店主闲钱配置") + ((" · Updated" if en else " · 付款调整") if stage else "")
                rule = ("CNY 300,000, equities up to 35%. USD minimum " if en else "30 万元、权益合计上限 35%，美元货基最低 ") + ("20%" if stage else "10%")
                self.store.save_event(sid,0,"initial",{"problem":rule})
                self.store.save_snapshot(sid,{"task_id":title,"turn":0,
                    "demo_metadata":{"mode":"finance_qp","stage":stage},
                    "problem_spec":{"objective_names":objectives},
                    "result":{"population":[],"archive":[candidate_to_record(c) for c in options]}})
                return {"session_id":sid}
            progress("evolutionary_search", objective_names=names, solver_mode="moea",
                     solver_info={"mode":"moea","method":"NSGA-II","population_size":size},
                     reused_solution_count=len(seeds), total_generations=generations, population_size=size)
            def observe(metrics):
                progress("evolutionary_search",objective_names=names,**metrics)
            with evolution_progress(observe,total_generations=generations):
                result = solve(stage, generations, en, seeds=seeds or None, population_size=size)
            prompt = ("Flash sale: 12 SKUs, 3 lines, outsource up to 3000 units." if en else
                      "直播大促，三条产线生产 12 款服装，合计最多外协 3000 件。")
            if stage:
                prompt += " A2: 1600 units due at hour 8." if en else "白 T 追加至 1600 件，发货截止改为第 8 小时。"
            self.store.save_event(sid,0,"initial",{"problem":prompt})
            self.store.save_snapshot(sid,{
                "task_id": ("Flash sale" if en else "服装电商大促") + ((" · Rush order" if en else " · 直播追单") if stage else ""),
                "turn":0,"problem_spec":{"objective_names":names,"solver_mode":"moea"},
                "demo_metadata":{"mode":"fashion","stage":stage,"population_size":size,
                                 "generations":generations,"reused":len(seeds)},
                "result":{"metadata":result.metadata,"population":[candidate_to_record(c) for c in result.population],
                          "archive":[candidate_to_record(c) for c in result.archive]},
            })
            return {"session_id":sid}
        return self._submit(sid, run)

    def submit_dispatch(self, body):
        from . import redispatch as model
        if not isinstance(body, dict) or body.get("method") not in ("dp", "evolutionary"):
            raise ValueError("invalid dispatch strategy")
        exact = body["method"] == "dp"
        allowed = {"language", "method"} if exact else {"language", "method", "generations", "population_size"}
        if body.keys() - allowed or body.get("language", "zh") not in ("zh", "en"):
            raise ValueError("invalid dispatch arguments")
        size = body.get("population_size", DEFAULT_POPULATION_SIZE)
        generations = body.get("generations", DEFAULT_GENERATIONS)
        if not exact:
            _validate_budget(generations, size)
        en = body.get("language") == "en"
        names = model.EN_NAMES if en else model.NAMES
        sid = "trial-" + uuid.uuid4().hex[:16]
        mode, method = ("dispatch_dp", "DP") if exact else ("moea", "NSGA-II")
        phase = "dynamic_programming" if exact else "evolutionary_search"
        baseline = model.evaluate(model.original()).objectives
        budget = {} if exact else {"total_generations": generations, "population_size": size}

        def run(progress):
            progress(phase, objective_names=names, solver_mode=mode, dispatch_baseline=baseline,
                     solver_info={"mode": mode, "method": method, "objective_directions": ["min", "min"]},
                     **budget)
            demo = {"mode": "redispatch", "method": method, "baseline": baseline, **budget,
                    "lane_table": model.lane_table(en)}
            if exact:
                prior_id = "trial-" + uuid.uuid4().hex[:16]
                locked = list(model.exact_candidates(locked=True))
                archive = list(model.exact_candidates())
                demo["stage"] = 1
                population, metadata = [], {}
            else:
                def observe(metrics):
                    progress(phase, objective_names=names, **metrics)
                with evolution_progress(observe, total_generations=generations):
                    result = model.run(generations, size)
                archive, population, metadata = result.archive, result.population, result.metadata
            def records(candidates):
                return [candidate_to_record(model.checked(c)) for c in candidates]
            snapshot = {
                "task_id": ("Apparel rerouting" if en else "服装电商临时改仓") + " · " + method,
                "turn": 0, "problem_spec": {"objective_names": names, "solver_mode": mode},
                "demo_metadata": demo,
                "result": {"metadata": metadata, "population": records(population), "archive": records(archive)},
            }
            if exact:
                # Store each policy separately. Combining both fronts in a single
                # solution set would incorrectly discard every locked solution.
                first = {**snapshot, "demo_metadata": {**demo, "stage": 0},
                         "result": {"metadata": {}, "population": [], "archive": records(locked)}}
                rule = ("Use updated hubs and deadlines. Warehouses are locked. Choose which batches to expedite."
                        if en else "按新收货点与时限发货。发货仓暂时锁定，分配各仓加急名额，兼顾仓配附加费和累计超时。")
                self.store.save_event(prior_id, 0, "initial", {"problem": rule})
                self.store.save_snapshot(prior_id, first)
            prompt = ("Warehouses can now change for all 32 batches. Keep updated hubs and deadlines. "
                      "Each warehouse ships eight whole batches. Reduce surcharges and late unit-hours." if en else
                      "现在允许换发货仓。仍按新收货点和新时限重排 32 批共 9,150 件货，四仓各发 8 批，不拆批。"
                      "分配有限的加急名额，兼顾仓配附加费和累计超时。")
            self.store.save_event(sid, 0, "initial", {"problem": prompt})
            self.store.save_snapshot(sid, snapshot)
            if exact:
                # A discrete Pareto set is not an evolutionary generation.
                progress(phase, exact_front=[c.result.objectives for c in archive],
                         locked_front=[c.result.objectives for c in locked], locked_session=prior_id)
            return {"session_id": sid}
        return self._submit(sid, run)

    def _submit(self, sid, run):
        with self.guard:
            if self.manager is None:
                install_provider_compatibility()
                self.manager = JobManager(self.store,1)
            if self.current and self.manager.get(self.current)["status"] not in TERMINAL_STATUSES:
                raise RuntimeError("A trial is running")
            job = self.manager.submit(kind="trial",session_id=sid,request={},operation=run)
            self.current=job.job_id
            return {"session_id":sid,"job_id":"trial-"+job.job_id,"status":job.status}

