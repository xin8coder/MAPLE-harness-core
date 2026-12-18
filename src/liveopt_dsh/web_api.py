"""Browser surface for uploads, progress, and artifact downloads."""

from __future__ import annotations

import argparse
import gzip
import json
import mimetypes
import os
import re
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, quote, unquote, urlsplit

from .app_settings import (
    credential_status,
    load_application_settings,
    save_application_settings,
    save_deepseek_api_key,
)
from .documents import SUPPORTED_UPLOAD_SUFFIXES, TABULAR_SUFFIXES
from .exports import export_session
from .explorer import solution_options, save_preference
from .solutions import list_solution_sessions, solution_timeline
from .store import StateStore
from .strategy import submit_decision
from .trials import Trials


_JOB_PATH = re.compile(r"^/jobs/([A-Za-z0-9][A-Za-z0-9_.-]{0,127})$")
_ARTIFACT_PATH = re.compile(r"^/artifacts/(.+)$")
_WORKSPACE_FILE_PATH = re.compile(r"^/workspace-files/(.+)$")
_RESULT_PATH = re.compile(r"^/results/([A-Za-z0-9][A-Za-z0-9_.-]{0,127})$")
_SOLUTION_PATH = re.compile(
    r"^/solution-sessions/([A-Za-z0-9][A-Za-z0-9_.-]{0,127})$"
)
_BRAND_PATH = re.compile(r"^/brand/((?:liveopt-mark-(?:64|256|512)|maple-logo)\.png)$")
_BRAND_DIR = Path(__file__).resolve().parent / "assets"
_EXPLORER_DIR = _BRAND_DIR / "explorer"
_OPTIONS_PATH = re.compile(r"^/solution-options/([A-Za-z0-9][A-Za-z0-9_.-]{0,127})$")
_PREFERENCE_PATH = re.compile(r"^/solution-preferences/([A-Za-z0-9][A-Za-z0-9_.-]{0,127})$")
_EXPLORER_FILES = {"index.html", "explorer.css", "explorer.js", "solution-view.js", "echarts.min.js", "lucide.min.js", "external-link.svg"}

_DOWNLOADABLE_WORKSPACE_SUFFIXES = frozenset(
    {
        ".csv",
        ".docx",
        ".gif",
        ".gz",
        ".jpeg",
        ".jpg",
        ".json",
        ".jsonl",
        ".md",
        ".pdf",
        ".png",
        ".pptx",
        ".svg",
        ".tar",
        ".tgz",
        ".tsv",
        ".txt",
        ".webp",
        ".xls",
        ".xlsx",
        ".zip",
    }
)


def make_handler(
    store: StateStore,
    *,
    max_upload_bytes: int | None = None,
    workspace_root: Path | None = None,
) -> type[BaseHTTPRequestHandler]:
    upload_limit = int(
        max_upload_bytes
        if max_upload_bytes is not None
        else os.getenv("LIVEOPT_MCP_MAX_UPLOAD_BYTES", str(25 * 1024 * 1024))
    )
    resolved_workspace_root = (
        workspace_root.expanduser().resolve(strict=True)
        if workspace_root is not None
        else None
    )

    trials = Trials(store.root)

    class LiveOptWebHandler(BaseHTTPRequestHandler):
        server_version = "LiveOptProgress/1.0"

        def do_GET(self) -> None:  # noqa: N802 - stdlib handler contract
            request_url = urlsplit(self.path)
            path = request_url.path
            query = parse_qs(request_url.query)
            if path == "/health":
                self._json({"status": "ok"})
                return
            if path in (
                "/examples/redispatch-zh.xlsx", "/examples/redispatch-en.xlsx",
                "/examples/industry-opening-zh.xlsx", "/examples/industry-opening-en.xlsx",
                "/examples/industry-coffee-zh.xlsx", "/examples/industry-coffee-en.xlsx",
                "/examples/industry-hall-zh.xlsx", "/examples/industry-hall-en.xlsx",
                "/examples/example-finance.xlsx", "/examples/example-finance-en.xlsx",
                "/examples/example-garment.xlsx", "/examples/example-garment-en.xlsx",
                "/examples/example-sale.xlsx", "/examples/example-sale-en.xlsx",
            ):
                asset = Path(__file__).parent / "assets" / path.rsplit("/", 1)[1]
                if not asset.is_file():
                    self._json({"error": "example not found"}, status=404)
                    return
                data = asset.read_bytes()
                self.send_response(200)
                self.send_header("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
                self.send_header("Content-Length", str(len(data)))
                self.send_header("Cache-Control", "private, no-cache")
                self.send_header("X-Content-Type-Options", "nosniff")
                self.end_headers()
                self.wfile.write(data)
                return
            if path == "/explorer" or path.startswith("/explorer/"):
                if path == "/explorer":
                    self.send_response(307)
                    self.send_header("Location", "explorer/" + ("?" + request_url.query if request_url.query else ""))
                    self.end_headers()
                    return
                filename = "index.html" if path in {"/explorer", "/explorer/"} else path.removeprefix("/explorer/")
                asset = _EXPLORER_DIR / filename
                if filename not in _EXPLORER_FILES or not asset.is_file():
                    self._json({"error": "not found"}, status=404)
                    return
                data = asset.read_bytes()
                self.send_response(200)
                self.send_header("Content-Type", (mimetypes.guess_type(filename)[0] or "application/octet-stream") + "; charset=utf-8")
                self.send_header("Content-Length", str(len(data)))
                self.send_header("Cache-Control", "no-cache")
                self.send_header("X-Content-Type-Options", "nosniff")
                self.send_header("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'")
                self.end_headers()
                self.wfile.write(data)
                return
            match = _PREFERENCE_PATH.fullmatch(path)
            if match:
                session = match[1]
                source = trials.lookup(store, session)
                try:
                    turn = int(query.get("turn", ["-1"])[0])
                    if not 0 <= turn <= 10**7:
                        raise ValueError
                    preferred = source.resolve_artifact(f"sessions/{session}/preferences/t{turn:03d}.json")
                    self._json({"preference": json.loads(preferred.read_bytes())})
                except FileNotFoundError:
                    self._json({"preference": None})
                except ValueError:
                    self._json({"error": "invalid turn"}, status=400)
                return
            match = _OPTIONS_PATH.fullmatch(path)
            if match:
                try:
                    requested = query.get("turn", [None])[0]
                    source = trials.lookup(store,match.group(1))
                    if query.get("view")==["front"]:
                        turn = int(requested or 0)
                        path = source.snapshot_path(match.group(1)).parent / "fronts" / f"{turn}.json"
                        key = None
                        if path.is_file():
                            key = json.loads(path.read_bytes()).get("job_id")
                            if key and source is trials.store:
                                key = "trial-"+key
                        self._json({"job_id":key})
                        return
                    payload = solution_options(source, match.group(1), int(requested) if requested is not None else None)
                    path = source.snapshot_path(match.group(1)).parent / "fronts" / f"{int(payload['turn'])}.json"
                    if path.is_file():
                        try:
                            history = json.loads(path.read_bytes())
                            if history.get("statistic") == "population_mean":
                                payload["bands"] = history.get("bands",[])
                        except (OSError, ValueError):
                            pass
                except KeyError:
                    self._json({"error": "session or turn not found"}, status=404)
                    return
                except ValueError as exc:
                    self._json({"error": str(exc)}, status=400)
                    return
                self._json(payload)
                return
            if path == "/settings":
                self._json(
                    {
                        **load_application_settings(store.root),
                        "api": credential_status(),
                        "provider": "DeepSeek",
                        "model": "deepseek-flash",
                        "endpoint": "https://api.deepseek.com/v1",
                        "theme": "light",
                    }
                )
                return
            if path == "/solution-sessions":
                self._json({"sessions": list_solution_sessions(store)})
                return
            match = _SOLUTION_PATH.fullmatch(path)
            if match:
                try:
                    payload = solution_timeline(store, match.group(1))
                except KeyError:
                    self._json({"error": "session not found"}, status=404)
                    return
                self._json(payload)
                return
            match = _BRAND_PATH.fullmatch(path)
            if match:
                asset = _BRAND_DIR / match.group(1)
                if not asset.is_file():
                    self._json({"error": "brand asset not found"}, status=404)
                    return
                payload = asset.read_bytes()
                self.send_response(200)
                self.send_header("Content-Type", "image/png")
                self.send_header("Content-Length", str(len(payload)))
                self.send_header("Cache-Control", "public, max-age=86400")
                self.send_header("Access-Control-Allow-Origin", "*")
                self.end_headers()
                self.wfile.write(payload)
                return
            match = _JOB_PATH.fullmatch(path)
            if match:
                key = match.group(1)
                trial = re.fullmatch(r"trial-([0-9a-f]{16})",key)
                source = trials.store if trial else store
                job_id = trial[1] if trial else key
                try:
                    payload = source.load_progress(job_id) if query.get("view") == ["front"] else source.load_job(job_id)
                except KeyError:
                    self._json({"error": "job not found"}, status=404)
                    return
                if query.get("view") == ["front"]:
                    # A byte cursor follows only completely written JSON lines.
                    # No workbooks, prompts, generated code or genomes on this path.
                    payload = {k:payload.get(k) for k in ("session_id","phase","progress","status","started_at","created_at","finished_at")}
                    payload["job_id"] = key
                    frames = []
                    more = False
                    try:
                        cursor = int(query.get("after", ["0"])[0])
                        if not 0 <= cursor <= 64*1024*1024:
                            raise ValueError
                        with (source.jobs_dir / (job_id+".frames")).open("rb") as f:
                            if cursor > 0:
                                f.seek(cursor-1)
                                if f.read(1) != b"\n":
                                    raise ValueError
                            start_cursor = cursor
                            for _ in range(128):
                                row = f.readline(2 * 1024 * 1024)
                                if not row.endswith(b"\n"):
                                    break
                                frames.append(json.loads(row))
                                cursor = f.tell()
                                if cursor - start_cursor >= 256 * 1024:
                                    break
                            more = f.tell() == cursor and bool(f.read(1))
                    except FileNotFoundError:
                        cursor = 0
                    except ValueError:
                        self._json({"error":"invalid cursor"},status=400)
                        return
                    payload.update(frames=frames, cursor=cursor, has_more=more)
                started = payload.get("started_at") or payload.get("created_at") or time.time()
                stopped = payload.get("finished_at") or time.time()
                payload["elapsed_seconds"] = round(
                    max(0.0, float(stopped) - float(started)), 3
                )
                self._json(payload)
                return
            match = _RESULT_PATH.fullmatch(path)
            if match:
                session_id = match.group(1)
                try:
                    snapshot = store.load_snapshot(session_id)
                    requested_turn = query.get("turn", [None])[0]
                    turn = (
                        int(requested_turn)
                        if requested_turn is not None
                        else int(snapshot.get("turn") or 0)
                    )
                    if not 0 <= turn <= int(snapshot.get("turn") or 0):
                        raise ValueError("invalid turn")
                    artifact = store.resolve_artifact(
                        f"sessions/{session_id}/exports/t{turn:03d}/ui_result.json"
                    )
                    payload = json.loads(artifact.read_text(encoding="utf-8"))
                except ValueError:
                    self._json({"error": "invalid turn or result"}, status=400)
                    return
                except FileNotFoundError:
                    try:
                        if turn == int(snapshot.get("turn") or 0):
                            payload = export_session(store, session_id)
                        else:
                            # Never substitute a later plan for an old request.
                            options = solution_options(store, session_id, turn)
                            points = [{"objectives": row["objectives"], "feasible": row["feasible"],
                                       "is_pareto": row["pareto"]} for row in options["candidates"]]
                            payload = {
                                "session_id": session_id, "turn": turn,
                                "objective_names": options["objective_names"],
                                "objective_directions": options["objective_directions"],
                                "solver_info": options["solver_info"],
                                "solution_count": options["counts"]["pareto"],
                                "population_preview": points[:1000],
                                "pareto_preview": [row for row in points if row["is_pareto"]][:500],
                                "downloads": [], "coverage": options["coverage"],
                            }
                    except KeyError:
                        self._json({"error": "session not found"}, status=404)
                        return
                except KeyError:
                    self._json({"error": "session not found"}, status=404)
                    return
                self._json(payload)
                return
            match = _ARTIFACT_PATH.fullmatch(path)
            if match:
                try:
                    artifact = store.resolve_artifact(unquote(match.group(1)))
                except (FileNotFoundError, ValueError):
                    self._json({"error": "artifact not found"}, status=404)
                    return
                content_type = mimetypes.guess_type(artifact.name)[0] or "application/octet-stream"
                payload = artifact.read_bytes()
                self.send_response(200)
                self.send_header("Content-Type", content_type)
                self.send_header("Content-Length", str(len(payload)))
                safe_name = re.sub(r"[^A-Za-z0-9._() -]+", "_", artifact.name)
                disposition = f'attachment; filename="{safe_name}"'
                if safe_name != artifact.name:
                    disposition += "; filename*=UTF-8''" + quote(artifact.name, safe="")
                self.send_header(
                    "Content-Disposition", disposition
                )
                self.send_header("Access-Control-Allow-Origin", "*")
                self.end_headers()
                self.wfile.write(payload)
                return
            match = _WORKSPACE_FILE_PATH.fullmatch(path)
            if match:
                try:
                    artifact = _resolve_workspace_download(
                        unquote(match.group(1)), resolved_workspace_root
                    )
                except (FileNotFoundError, ValueError):
                    self._json({"error": "downloadable file not found"}, status=404)
                    return
                content_type = (
                    mimetypes.guess_type(artifact.name)[0]
                    or "application/octet-stream"
                )
                payload = artifact.read_bytes()
                fallback_name = re.sub(
                    r"[^A-Za-z0-9._-]+", "_", artifact.name
                ).strip("._") or "liveopt-download"
                encoded_name = quote(artifact.name, safe="")
                self.send_response(200)
                self.send_header("Content-Type", content_type)
                self.send_header("Content-Length", str(len(payload)))
                self.send_header(
                    "Content-Disposition",
                    f'attachment; filename="{fallback_name}"; filename*=UTF-8\'\'{encoded_name}',
                )
                self.send_header("Cache-Control", "no-store")
                self.send_header("Access-Control-Allow-Origin", "*")
                self.end_headers()
                self.wfile.write(payload)
                return
            self._json({"error": "not found"}, status=404)

        def do_POST(self) -> None:  # noqa: N802 - stdlib handler contract
            parsed = urlsplit(self.path)
            match = re.fullmatch(r"/jobs/([0-9a-f]{16})/strategy", parsed.path)
            if match:
                try:
                    size = int(self.headers.get("Content-Length") or "0")
                    if (not 0 < size <= 1024 or self.headers.get_content_type() != "application/json"
                            or self.headers.get("Sec-Fetch-Site") in {"cross-site", "same-site"}):
                        raise ValueError("Invalid solver confirmation")
                    body = json.loads(self.rfile.read(size))
                    self._json(submit_decision(store, match[1], body), status=202)
                except KeyError:
                    self._json({"error": "Job not found"}, status=404)
                except (TypeError, ValueError) as exc:
                    self._json({"error": str(exc)}, status=400)
                except RuntimeError as exc:
                    self._json({"error": str(exc)}, status=409)
                return
            if parsed.path in ("/fashion-trial", "/finance-trial", "/redispatch-trial"):
                try:
                    n=int(self.headers.get("Content-Length") or 0)
                    if not (0<n<=256) or self.headers.get_content_type() != "application/json":
                        raise ValueError
                    body=json.loads(self.rfile.read(n))
                    if not isinstance(body,dict):
                        raise ValueError
                    if parsed.path == "/redispatch-trial":
                        self._json(trials.submit_dispatch(body), status=202)
                    else:
                        self._json(trials.submit(body,finance=parsed.path=="/finance-trial"),status=202)
                except ValueError:
                    self._json({"error":"invalid parameters"},status=400)
                except RuntimeError:
                    self._json({"error":"trial in progress"},status=409)
                return
            match = _PREFERENCE_PATH.fullmatch(parsed.path)
            if match:
                try:
                    if "application/json" not in self.headers.get("Content-Type", ""):
                        raise ValueError("preference requires application/json")
                    size = int(self.headers.get("Content-Length") or "0")
                    if not 0 < size <= 4096:
                        raise ValueError("invalid preference request")
                    payload = json.loads(self.rfile.read(size))
                    if not isinstance(payload, dict):
                        raise ValueError("preference must be an object")
                    saved = save_preference(trials.lookup(store,match.group(1)), match.group(1), payload.get("turn"), str(payload.get("candidate_id") or ""))
                except KeyError:
                    self._json({"error": "session, turn or candidate not found"}, status=404)
                    return
                except (TypeError, ValueError) as exc:
                    self._json({"error": str(exc)}, status=400)
                    return
                self._json(saved)
                return
            if parsed.path == "/settings":
                try:
                    content_length = int(self.headers.get("Content-Length") or "0")
                except ValueError:
                    content_length = 0
                if content_length <= 0 or content_length > 64 * 1024:
                    self._json({"error": "invalid settings request"}, status=400)
                    return
                try:
                    payload = json.loads(self.rfile.read(content_length).decode("utf-8"))
                except (UnicodeDecodeError, ValueError):
                    self._json({"error": "settings body must be a JSON object"}, status=400)
                    return
                if not isinstance(payload, dict):
                    self._json({"error": "settings body must be a JSON object"}, status=400)
                    return
                try:
                    current = load_application_settings(store.root)
                    generations = payload.get("generations", current["generations"])
                    settings = save_application_settings(
                        store.root,
                        generations=generations,
                    )
                    if payload.get("api_key") is not None:
                        save_deepseek_api_key(str(payload["api_key"]))
                except ValueError as exc:
                    self._json({"error": str(exc)}, status=400)
                    return
                self._json(
                    {
                        **settings,
                        "api": credential_status(),
                        "provider": "DeepSeek",
                        "model": "deepseek-flash",
                        "endpoint": "https://api.deepseek.com/v1",
                        "theme": "light",
                    }
                )
                return
            if parsed.path != "/uploads":
                self._json({"error": "not found"}, status=404)
                return
            filename = (parse_qs(parsed.query).get("filename") or [""])[0].strip()
            suffix = Path(filename).suffix.lower()
            if suffix not in SUPPORTED_UPLOAD_SUFFIXES:
                self._json(
                    {
                        "error": "unsupported document type",
                        "supported_extensions": sorted(SUPPORTED_UPLOAD_SUFFIXES),
                    },
                    status=415,
                )
                return
            try:
                content_length = int(self.headers.get("Content-Length") or "0")
            except ValueError:
                content_length = 0
            if content_length <= 0:
                self._json({"error": "uploaded document is empty"}, status=400)
                return
            if content_length > upload_limit:
                self._json(
                    {"error": "uploaded document exceeds the size limit", "limit_bytes": upload_limit},
                    status=413,
                )
                return
            payload = self.rfile.read(content_length)
            if len(payload) != content_length:
                self._json({"error": "incomplete upload body"}, status=400)
                return
            media_type = (self.headers.get("Content-Type") or "application/octet-stream").split(";", 1)[0]
            try:
                metadata = store.save_upload(
                    filename=filename,
                    media_type=media_type,
                    payload=payload,
                )
            except ValueError as exc:
                self._json({"error": str(exc)}, status=400)
                return
            self._json(
                {
                    "upload_id": metadata["upload_id"],
                    "filename": metadata["filename"],
                    "media_type": metadata["media_type"],
                    "size_bytes": metadata["size_bytes"],
                    "sha256": metadata["sha256"],
                    "kind": "tables" if suffix in TABULAR_SUFFIXES else "document",
                },
                status=201,
            )

        def do_OPTIONS(self) -> None:  # noqa: N802 - stdlib handler contract
            self.send_response(204)
            self.send_header("Access-Control-Allow-Origin", "*")
            self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")
            self.end_headers()

        def log_message(self, _format: str, *_args: object) -> None:
            return

        def _json(self, payload: dict[str, object], *, status: int = 200) -> None:
            encoded = json.dumps(payload, ensure_ascii=False,separators=(",",":")).encode("utf-8")
            self.send_response(status)
            if len(encoded)>1024 and "gzip" in [s.strip() for s in self.headers.get("Accept-Encoding","").split(",")]:
                encoded=gzip.compress(encoded,compresslevel=2)
                self.send_header("Content-Encoding","gzip")
                self.send_header("Vary","Accept-Encoding")
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(encoded)))
            self.send_header("Cache-Control", "no-store")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
            self.end_headers()
            self.wfile.write(encoded)

    return LiveOptWebHandler


def _resolve_workspace_download(raw_path: str, workspace_root: Path | None) -> Path:
    if workspace_root is None:
        raise ValueError("workspace downloads are disabled")
    candidate_path = Path(str(raw_path or ""))
    if not candidate_path.parts or any(
        part in {".", ".."} or part.startswith(".") for part in candidate_path.parts
    ):
        raise ValueError("hidden and traversal paths are not downloadable")
    candidate = (
        candidate_path
        if candidate_path.is_absolute()
        else workspace_root / candidate_path
    ).resolve(strict=True)
    try:
        candidate.relative_to(workspace_root)
    except ValueError as exc:
        raise ValueError("download path escapes the workspace") from exc
    if not candidate.is_file():
        raise FileNotFoundError(candidate)
    if candidate.suffix.lower() not in _DOWNLOADABLE_WORKSPACE_SUFFIXES:
        raise ValueError("file type is not downloadable")
    return candidate


def main() -> None:
    parser = argparse.ArgumentParser(description="LiveOpt browser progress API")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8766)
    args = parser.parse_args()
    state_dir = Path(
        os.getenv("LIVEOPT_MCP_STATE_DIR", "~/.local/share/liveopt-dsh/state")
    ).expanduser()
    workspace_root = Path(
        os.getenv("LIVEOPT_MCP_WORKSPACE_ROOT", os.getcwd())
    ).expanduser()
    server = ThreadingHTTPServer(
        (args.host, args.port),
        make_handler(StateStore(state_dir), workspace_root=workspace_root),
    )
    try:
        server.serve_forever(poll_interval=0.25)
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
