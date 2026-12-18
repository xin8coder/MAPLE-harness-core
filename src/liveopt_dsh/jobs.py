"""Small persistent job manager so MCP calls never wait for an optimization run."""

from __future__ import annotations

import json
import threading
import time
import traceback
import uuid
from concurrent.futures import Future, ThreadPoolExecutor
from dataclasses import dataclass, field
from typing import Any, Callable

from .serialization import json_safe
from .strategy import decision_path, validate_decision
from .store import StateStore, _atomic_json, owner_stamp


TERMINAL_STATUSES = frozenset({"succeeded", "failed", "cancelled", "interrupted"})


@dataclass
class JobRecord:
    job_id: str
    kind: str
    session_id: str
    request: dict[str, Any]
    owner: str = field(default_factory=owner_stamp)
    status: str = "queued"
    phase: str = "queued"
    progress: dict[str, Any] = field(default_factory=dict)
    result: dict[str, Any] | None = None
    error: dict[str, Any] | None = None
    created_at: float = field(default_factory=time.time)
    started_at: float | None = None
    updated_at: float | None = None
    finished_at: float | None = None

    def to_record(self) -> dict[str, Any]:
        return json_safe(self.__dict__)


class JobManager:
    def __init__(self, store: StateStore, max_workers: int):
        self.store = store
        self.executor = ThreadPoolExecutor(max_workers=max_workers, thread_name_prefix="liveopt")
        self._records: dict[str, JobRecord] = {}
        self._futures: dict[str, Future[Any]] = {}
        self._active_sessions: set[str] = set()
        self._lock = threading.RLock()
        self._pending: dict[str, tuple] = {}
        self._closed = threading.Event()
        self._monitor: threading.Thread | None = None
        self.store.recover_interrupted_jobs()

    def submit(
        self,
        *,
        kind: str,
        session_id: str,
        request: dict[str, Any],
        operation: Callable[[Callable[..., None]], dict[str, Any]],
        strategy: dict[str, Any] | None = None,
    ) -> JobRecord:
        with self._lock:
            if session_id in self._active_sessions:
                raise RuntimeError(f"session {session_id} already has an active job")
            job = JobRecord(
                job_id=uuid.uuid4().hex[:16],
                kind=kind,
                session_id=session_id,
                request=json_safe(request),
            )
            if self._closed.is_set():
                raise RuntimeError("Job manager closed")
            if strategy is not None:
                if len(self._pending) >= 16:
                    raise RuntimeError("Too many unconfirmed jobs. Cancel a pending plan first.")
                job.status = job.phase = "awaiting_confirmation"
                job.progress = {"strategy": strategy}
            self.store.save_job(job.job_id, job.to_record())
            self._records[job.job_id] = job
            self._active_sessions.add(session_id)
            if strategy is None:
                self._futures[job.job_id] = self.executor.submit(self._run, job.job_id, operation)
            else:
                self._pending[job.job_id] = (request, operation)
                if self._monitor is None or not self._monitor.is_alive():
                    self._monitor = threading.Thread(target=self._watch_decisions, daemon=True, name="lanchou-confirmation")
                    self._monitor.start()
            return job

    def _watch_decisions(self) -> None:
        # One lightweight reader for all pending cards. Never occupy solver threads.
        while not self._closed.wait(0.15):
            with self._lock:
                if not self._pending:
                    self._monitor = None
                    return
                for job_id in list(self._pending):
                    job = self._records[job_id]
                    path = decision_path(self.store, job_id)
                    offer = job.progress["strategy"]
                    if time.time() >= offer["expires_at"]:
                        self._cancel_pending(job, "expired")
                        continue
                    if not path.is_file():
                        continue
                    try:
                        choice = validate_decision(offer, json.loads(path.read_text(encoding="utf-8")))
                    except (OSError, ValueError, TypeError):
                        self._cancel_pending(job, "invalid_choice")
                        continue
                    if choice.pop("action") == "cancel":
                        self._cancel_pending(job, "user")
                        continue
                    request, operation = self._pending.pop(job_id)
                    request.update(choice, approval_kind=offer["kind"])
                    job.request.update(choice)
                    job.progress = {"confirmed_strategy": {**choice, "kind": offer["kind"]},
                                    "solver_preference": choice["solver_preference"]}
                    job.status = job.phase = "queued"
                    job.updated_at = time.time()
                    self.store.save_job(job_id, job.to_record())
                    self._futures[job_id] = self.executor.submit(self._run, job_id, operation)

    def _finish(self, job: JobRecord) -> None:
        # Finished requests may contain large data tables. Serve history from
        # the durable record, not an unbounded collection of completed futures.
        self._active_sessions.discard(job.session_id)
        self.store.save_job(job.job_id, job.to_record())
        self._records.pop(job.job_id, None)
        self._futures.pop(job.job_id, None)

    def _cancel_pending(self, job: JobRecord, reason: str) -> None:
        self._pending.pop(job.job_id, None)
        job.status = job.phase = "cancelled"
        job.progress = {"reason": reason}
        job.finished_at = job.updated_at = time.time()
        self._finish(job)

    def get(self, job_id: str, *, compact: bool = False) -> dict[str, Any]:
        with self._lock:
            record = self._records.get(job_id)
            if record is not None:
                payload = ({"job_id": job_id, "status": record.status}
                           if compact and record.status not in TERMINAL_STATUSES else record.to_record())
            else:
                payload = self.store.load_progress(job_id) if compact else self.store.load_job(job_id)
                if compact and payload["status"] in TERMINAL_STATUSES:
                    payload = self.store.load_job(job_id)
        started = payload.get("started_at") or payload.get("created_at") or time.time()
        stopped = payload.get("finished_at") or time.time()
        payload["elapsed_seconds"] = round(max(0.0, float(stopped) - float(started)), 3)
        return payload

    def cancel(self, job_id: str) -> dict[str, Any]:
        with self._lock:
            record = self._records.get(job_id)
            if job_id in self._pending:
                self._cancel_pending(record, "user")
                return {"job_id": job_id, "status": "cancelled", "cancelled": True}
            future = self._futures.get(job_id)
            if record is None or future is None:
                stored = self.store.load_job(job_id)
                return {
                    "job_id": job_id,
                    "status": stored.get("status"),
                    "cancelled": False,
                    "reason": "job is not active in this sidecar process",
                }
            if record.status != "queued":
                return {
                    "job_id": job_id,
                    "status": record.status,
                    "cancelled": False,
                    "reason": "running LiveOpt calls commit atomically and cannot be interrupted safely",
                }
            cancelled = future.cancel()
            if cancelled:
                record.status = "cancelled"
                record.phase = "cancelled"
                record.finished_at = time.time()
                record.updated_at = record.finished_at
                self._finish(record)
            return {"job_id": job_id, "status": record.status, "cancelled": cancelled}

    def close(self, wait: bool = True) -> None:
        with self._lock:
            self._closed.set()
            for job_id in list(self._pending):
                self._cancel_pending(self._records[job_id], "disconnected")
        if self._monitor is not None:
            self._monitor.join(timeout=1)
        self.executor.shutdown(wait=wait, cancel_futures=False)

    def _run(
        self,
        job_id: str,
        operation: Callable[[Callable[..., None]], dict[str, Any]],
    ) -> None:
        with self._lock:
            record = self._records[job_id]
            if record.status == "cancelled":
                return
            record.status = "running"
            record.phase = "starting"
            record.started_at = time.time()
            record.updated_at = record.started_at
            self.store.save_job(job_id, record.to_record())

        last_save = 0.
        frame_path = self.store.jobs_dir / f"{job_id}.frames"
        bands = {}
        def report(phase: str, **details: Any) -> None:
            nonlocal last_save
            # Never put coordinates in the MCP response or the large request record.
            frame = details.pop("_frame", None)
            if frame:
                try:
                    for generation, *pair in frame.get("series", []):
                        bands[generation] = pair
                    with frame_path.open("ab") as output:
                        output.write(json.dumps(frame,separators=(",",":"),allow_nan=False).encode()+b"\n")
                except (OSError, ValueError):
                    pass
            with self._lock:
                changed = record.phase != phase
                record.phase = str(phase)
                record.progress = {
                    **record.progress,
                    **json_safe(details),
                }
                record.updated_at = time.time()
                if changed or time.monotonic()-last_save >= 0.25 or (
                        details.get("generation") is not None and details["generation"] == details.get("total_generations")):
                    if changed:
                        self.store.save_job(job_id, record.to_record())
                    else:
                        self.store.save_progress(job_id, record.__dict__)
                    last_save = time.monotonic()

        try:
            result = operation(report)
        except BaseException as exc:  # noqa: BLE001 - job boundary records every failure
            with self._lock:
                record.status = "failed"
                record.phase = "failed"
                record.error = {
                    "type": type(exc).__name__,
                    "message": str(exc)[:4000],
                    "traceback": traceback.format_exc(limit=20)[-12000:],
                }
        else:
            if bands:
                try:
                    turn = int(record.progress.get("turn") or 0)
                    path = self.store.snapshot_path(record.session_id).parent / "fronts" / f"{turn}.json"
                    _atomic_json(path, {"job_id":job_id,"statistic":"population_mean",
                                        "bands":[[g,*bands[g]] for g in sorted(bands)]})
                except (OSError, ValueError, KeyError):
                    pass  # Chart storage is optional, not part of accepting a solution.
            with self._lock:
                record.status = "succeeded"
                record.phase = "completed"
                record.result = json_safe(result)
        finally:
            with self._lock:
                record.finished_at = time.time()
                record.updated_at = record.finished_at
                self._finish(record)
