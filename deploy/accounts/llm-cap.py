#!/usr/bin/env python3
"""Daily request cap in front of the preset-key model proxy, for capped guest accounts.

Listens on run/llm-capped/llm.sock (bound into capped sandboxes as their model socket) and
forwards to run/llm/llm.sock, whose proxy adds the preset DeepSeek key. Each model request
counts once; past MAPLE_LLM_DAILY_CAP requests in a day (Asia/Shanghai) it answers 429 until
midnight. Streams responses through unchanged. Records only the daily count: no addresses,
no prompts. Standard library only.
"""
import datetime
import http.client
import json
import os
import socket
import socketserver
import sys
import threading
from http.server import BaseHTTPRequestHandler
from pathlib import Path

ROOT = Path(os.environ.get("MAPLE_PUBLIC_ROOT", Path.home() / "maple-public"))
LISTEN = ROOT / "run/llm-capped/llm.sock"
UPSTREAM = ROOT / "run/llm/llm.sock"
STATE = ROOT / "run/llm-capped-usage.json"
CAP = int(os.environ.get("MAPLE_LLM_DAILY_CAP", "1500"))
TZ = datetime.timezone(datetime.timedelta(hours=8))
MODEL_PATHS = ("/v1/messages", "/chat/completions", "/v1/chat/completions")
HOP = {"connection", "keep-alive", "transfer-encoding", "te", "trailer", "upgrade", "proxy-connection"}

_lock = threading.Lock()


def today():
    return datetime.datetime.now(TZ).date().isoformat()


def load():
    try:
        return json.loads(STATE.read_text())
    except (OSError, ValueError):
        return {}


def admit():
    """Count one model request; False once today's cap is used up."""
    with _lock:
        usage = load()
        day = today()
        used = usage.get(day, 0)
        if used >= CAP:
            return False
        usage = {key: value for key, value in usage.items() if key >= (datetime.datetime.now(TZ).date() - datetime.timedelta(days=40)).isoformat()}
        usage[day] = used + 1
        tmp = STATE.with_suffix(".tmp")
        tmp.write_text(json.dumps(usage, sort_keys=True))
        os.replace(tmp, STATE)
        if usage[day] in (CAP // 2, CAP):
            print(f"llm-cap {day}: {usage[day]}/{CAP} requests", file=sys.stderr, flush=True)
        return True


class Upstream(http.client.HTTPConnection):
    def __init__(self):
        super().__init__("127.0.0.1", timeout=900)

    def connect(self):
        sock = socket.socket(socket.AF_UNIX, socket.SOCK_STREAM)
        sock.settimeout(self.timeout)
        sock.connect(str(UPSTREAM))
        self.sock = sock


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    server_version = "maple-llm-cap"

    def log_message(self, fmt, *args):
        pass

    def address_string(self):
        return "sandbox"

    def body(self):
        if self.headers.get("Transfer-Encoding", "").lower() == "chunked":
            parts = []
            while True:
                size = int(self.rfile.readline().split(b";")[0].strip() or b"0", 16)
                if size == 0:
                    while self.rfile.readline() not in (b"\r\n", b"\n", b""):
                        pass
                    return b"".join(parts)
                parts.append(self.rfile.read(size))
                self.rfile.readline()
        return self.rfile.read(int(self.headers.get("Content-Length") or 0))

    def refuse(self):
        message = ("The anonymous demo has used today's model budget. It resets at midnight (UTC+8). "
                   "Recorded results and earlier sessions remain available.")
        payload = json.dumps({"type": "error", "error": {"type": "rate_limit_error", "message": message}}).encode()
        self.send_response(429)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(payload)))
        self.send_header("Retry-After", "3600")
        self.end_headers()
        self.wfile.write(payload)

    def forward(self):
        data = self.body()
        if self.command == "POST" and self.path.split("?")[0].startswith(MODEL_PATHS) and not admit():
            return self.refuse()
        headers = {key: value for key, value in self.headers.items() if key.lower() not in HOP | {"content-length"}}
        upstream = Upstream()
        try:
            upstream.request(self.command, self.path, body=data if data or self.command in ("POST", "PUT", "PATCH") else None,
                             headers=headers)
            response = upstream.getresponse()
            self.send_response(response.status, response.reason)
            length = response.getheader("Content-Length")
            for key, value in response.getheaders():
                if key.lower() not in HOP:
                    self.send_header(key, value)
            chunked = length is None and self.command != "HEAD" and response.status not in (204, 304)
            if chunked:
                self.send_header("Transfer-Encoding", "chunked")
            self.end_headers()
            while True:
                piece = response.read1(65536)
                if not piece:
                    break
                if chunked:
                    self.wfile.write(b"%x\r\n%s\r\n" % (len(piece), piece))
                else:
                    self.wfile.write(piece)
                self.wfile.flush()
            if chunked:
                self.wfile.write(b"0\r\n\r\n")
        except OSError:
            self.close_connection = True
            try:
                self.send_error(502)
            except OSError:
                pass
        finally:
            upstream.close()

    do_GET = do_POST = do_PUT = do_PATCH = do_DELETE = do_HEAD = forward


class Server(socketserver.ThreadingMixIn, socketserver.UnixStreamServer):
    daemon_threads = True


if __name__ == "__main__":
    LISTEN.parent.mkdir(parents=True, exist_ok=True)
    LISTEN.unlink(missing_ok=True)
    server = Server(str(LISTEN), Handler)
    os.chmod(LISTEN, 0o600)  # same owner as the sandbox processes (same host user)
    print(f"llm-cap listening, cap {CAP}/day", file=sys.stderr, flush=True)
    server.serve_forever()
