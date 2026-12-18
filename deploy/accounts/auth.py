#!/usr/bin/env python3
"""Login page, session check and sandbox pairing for the public lanchou.

Caddy calls GET /verify (forward_auth) on every request; a valid signed session
answers 204 with X-Maple-User naming the account, and Caddy routes the request
to that account's own sandbox. Anything else redirects to the login page.
/maple-pair hands a signed-in browser the current pairing token of its own
sandbox. Runs on the host, outside the sandboxes. Standard library only.
"""
import base64
import hashlib
import hmac
import html
import http.client
import json
import math
import os
import re
import socket
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, quote, urlsplit

sys.path.insert(0, str(Path(__file__).resolve().parent))
import accounts  # noqa: E402

SECRET = bytes.fromhex(os.environ["MAPLE_SESSION_SECRET"])
COOKIE = "maple_session"
LANG_COOKIE = "maple_lang"
TTL = 7 * 24 * 3600
LANGS = ("zh", "en")

STORE = accounts.Store()
_failures = {}
_client_errors = {}  # (user, minute) -> reports, to cap journal noise
# The workspace is desktop-only. Phones get the sign-in page with a "use a computer" guide;
# the front proxy sends them here (same pattern in conf/Caddyfile.front). Tablets are not matched.
PHONE_UA = re.compile(r"iPhone|iPod|Android.*Mobile|Windows Phone|HarmonyOS.*Mobile|Mobile.*Firefox|BlackBerry|webOS|Opera Mini", re.I)


def is_phone(headers):
    return bool(PHONE_UA.search(headers.get("User-Agent", "")))


# Optional anonymous guest entrance: a separate quick tunnel reaches the front proxy's
# anonymous site, which marks every request X-Maple-Entry: anon (and strips any client value).
# There, visitors enter the one anonymous account without a password, see an unbranded English
# page, and nothing about them is recorded. Sessions never cross between the two entrances.
ANON_ACCOUNT = os.environ.get("MAPLE_ANON_ACCOUNT", "guest")
ANON_TTL = 30 * 24 * 3600


def is_anon(headers):
    return headers.get("X-Maple-Entry", "") == "anon"


def entry_user(token, headers):
    """Session account valid for this entrance: only the anonymous account on the anonymous one."""
    user = session_user(token)
    if user is None:
        return None
    anon_account = bool((STORE.get(user) or {}).get("anon"))
    return user if anon_account == is_anon(headers) else None

_lock = threading.Lock()
_prefetch = {"token": None, "urls": [], "at": 0.0}

PUBLIC = Path(__file__).resolve().with_name("public")
SOURCE_ASSETS = Path(__file__).resolve().parents[2] / "src/liveopt_dsh/assets"
PUBLIC_TYPES = {
    "login.css": "text/css; charset=utf-8",
    "login.js": "text/javascript; charset=utf-8",
    "case-demo.json": "application/json; charset=utf-8",
    "lanchou-logo.png": "image/png",
    "echarts.min.js": "text/javascript; charset=utf-8",
    "lucide.min.js": "text/javascript; charset=utf-8",
    "login-logo.png": "image/png",
    "login-icons.min.js": "text/javascript; charset=utf-8",
    "login-charts.min.js": "text/javascript; charset=utf-8",
    "login.min.js": "text/javascript; charset=utf-8",
    "login.min.css": "text/css; charset=utf-8",
    "case-demo.min.json": "application/json; charset=utf-8",
    "login-bg.webp": "image/webp",
    "login-bg-sm.webp": "image/webp",
    "dispatch.webp": "image/webp",
    "wave.webp": "image/webp",
    "sale.json": "application/json; charset=utf-8",
    "example-sale.xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "example-sale-en.xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    # Fictitious example workbooks for the in-app one-click examples.
    "example-garment.xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "example-finance.xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "example-garment-en.xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "example-finance-en.xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
}

TEXT = {
    "zh": {"bad_login": "账号或密码错误", "starting_title": "正在准备你的工作区",
           "starting_body": "工作区正在启动，通常只需几秒，页面会自动刷新。", "retry": "立即刷新"},
    "en": {"bad_login": "Incorrect account or password", "starting_title": "Preparing your workspace",
           "starting_body": "Your workspace is starting. This usually takes a few seconds; the page refreshes on its own.",
           "retry": "Refresh now"},
}


def public_asset(name):
    if name not in PUBLIC_TYPES:
        return None
    path = PUBLIC / name
    if not path.is_file() and name == "lanchou-logo.png":
        path = SOURCE_ASSETS / name
    elif not path.is_file() and name in {"echarts.min.js", "lucide.min.js"}:
        path = SOURCE_ASSETS / "explorer" / name
    return path if path.is_file() else None


def asset_representation(path, accept_encoding):
    quality = {}
    for item in accept_encoding.split(","):
        name, *parameters = item.strip().lower().split(";")
        if not name:
            continue
        value = 1.0
        for parameter in parameters:
            key, _, text = parameter.strip().partition("=")
            if key == "q":
                try:
                    value = float(text)
                except ValueError:
                    value = 0.0
                if not math.isfinite(value) or not 0 <= value <= 1:
                    value = 0.0
        quality[name] = value
    identity = quality.get("identity", 0 if quality.get("*") == 0 else 1)
    choices = [(identity, 0, "", path)]
    for priority, encoding, suffix in ((1, "gzip", ".gz"), (2, "br", ".br")):
        encoded = path.with_name(path.name + suffix)
        if encoded.is_file():
            choices.append((quality.get(encoding, quality.get("*", 0)), priority, encoding, encoded))
    score, _, encoding, selected = max(choices)
    return (encoding, selected) if score > 0 else None


def _mac(message):
    return hmac.new(SECRET, message.encode(), hashlib.sha256).hexdigest()


def sign(user, epoch, expires):
    body = f"v2.{user}.{epoch}.{expires}"
    return f"{body}.{_mac(body)}"


def session_user(token):
    """Account named by a valid session cookie, or None."""
    parts = token.split(".")
    try:
        if len(parts) == 2:  # sessions issued before accounts existed belong to admin
            user, epoch, expires, mac, body = accounts.LEGACY, None, parts[0], parts[1], parts[0]
        elif len(parts) == 5 and parts[0] == "v2":
            user, epoch, expires, mac = parts[1], int(parts[2]), parts[3], parts[4]
            body = ".".join(parts[:4])
        else:
            return None
        if not hmac.compare_digest(mac, _mac(body)) or int(expires) <= time.time():
            return None
    except ValueError:
        return None
    account = STORE.get(user)
    if account is None:
        return None
    if epoch is not None and epoch != account.get("epoch", 1):
        return None  # password changed or sessions revoked
    if epoch is None and account.get("epoch", 1) != 1:
        return None
    return user


def safe_next(value):
    # Only same-site relative paths, never another host.
    if (not value.startswith("/") or value.startswith("//") or "\\" in value
            or any(ord(char) < 32 or ord(char) == 127 for char in value)):
        return "/"
    if urlsplit(value).path in {"/maple-login", "/maple-logout", "/verify", "/maple-pair"}:
        return "/"
    return value


class UnixHTTPConnection(http.client.HTTPConnection):
    def __init__(self, path, timeout=5):
        super().__init__("127.0.0.1", 3101, timeout=timeout)
        self.unix_path = path

    def connect(self):
        sock = socket.socket(socket.AF_UNIX, socket.SOCK_STREAM)
        sock.settimeout(self.timeout)
        sock.connect(str(self.unix_path))
        self.sock = sock


def sandbox_request(user, path, cookie=""):
    connection = UnixHTTPConnection(accounts.web_socket(user))
    try:
        headers = {"Host": "127.0.0.1:3101"}
        if cookie:
            headers["Cookie"] = cookie
        connection.request("GET", path, headers=headers)
        response = connection.getresponse()
        return response.status, response.getheader("Set-Cookie", ""), response.read(4 << 20)
    finally:
        connection.close()


def live_token(user):
    """The account sandbox's pairing token, only once the running sandbox accepts it."""
    token = accounts.latest_token(user)
    if not token:
        return ""
    try:
        status, _, _ = sandbox_request(user, "/?token=" + quote(token, safe=""))
    except OSError:
        return ""
    return token if status in (302, 303, 307) else ""


def prefetch_urls():
    """Static, version-stamped client bundles to warm the browser cache during sign-in.

    Every sandbox runs the same release, so the admin sandbox's page names them all.
    Refreshed when that sandbox restarts (new token) or every ten minutes.
    """
    token = accounts.latest_token(accounts.LEGACY)
    with _lock:
        if token and token == _prefetch["token"] and time.time() - _prefetch["at"] < 600:
            return _prefetch["urls"]
    urls = []
    try:
        status, set_cookie, _ = sandbox_request(accounts.LEGACY, "/?token=" + quote(token, safe=""))
        if token and status in (302, 303, 307) and set_cookie:
            status, _, body = sandbox_request(accounts.LEGACY, "/", set_cookie.split(";", 1)[0])
            if status == 200:
                page = body.decode("utf-8", "replace")
                for match in re.finditer(r'(?:src|href)="\.?/?((?:plugins/\?\?|assets/)[^"]+)"', page):
                    url = "/" + html.unescape(match.group(1))
                    if url.startswith("/plugins/") and "rev=" not in url:
                        continue
                    if url.startswith("/assets/") and not url.endswith((".js", ".css")):
                        continue
                    if url not in urls:
                        urls.append(url)
    except OSError:
        urls = []
    with _lock:
        _prefetch.update(token=token, urls=urls, at=time.time())
    return urls


def preferred_lang(headers):
    if is_anon(headers):
        return "en"
    for part in headers.get("Cookie", "").split(";"):
        name, _, value = part.strip().partition("=")
        if name == LANG_COOKIE and value in LANGS:
            return value
    accept = headers.get("Accept-Language", "").lower()
    return "zh" if not accept or accept.startswith("zh") else "en"


class Handler(BaseHTTPRequestHandler):
    server_version = "maple-auth"

    def log_message(self, fmt, *args):
        pass

    def cookie(self):
        for part in self.headers.get("Cookie", "").split(";"):
            name, _, value = part.strip().partition("=")
            if name == COOKIE:
                return value
        return ""

    def send(self, status, body=b"", headers=(), *, cache="no-store"):
        self.send_response(status)
        for key, value in headers:
            self.send_header(key, value)
        self.send_header("Cache-Control", cache)
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "same-origin")
        if status != 304:
            self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def page(self, next_path="/", error="", username="", lang=None, phone=False):
        anon = is_anon(self.headers)
        lang = "en" if anon else lang or preferred_lang(self.headers)
        body = (PUBLIC / ("anon.html" if anon else "index.html")).read_text(encoding="utf-8")
        script = (PUBLIC / ("anon.min.js" if anon else "login.min.js")).read_text(encoding="utf-8")
        digest = base64.b64encode(hashlib.sha256(script.encode()).digest()).decode("ascii")
        values = {name: html.escape(value, quote=True) for name, value in
                  {"NEXT": safe_next(next_path), "ERROR": TEXT[lang].get(error, ""), "ERRORCODE": error,
                   "USERNAME": username, "LANG": lang, "HTMLLANG": "zh-CN" if lang == "zh" else "en",
                   "DEVICE": "phone" if phone or is_phone(self.headers) else "desktop"}.items()}
        logo = PUBLIC / ("anon-logo.png" if anon else "login-logo.png")
        values.update(STYLE=(PUBLIC / "login.min.css").read_text(encoding="utf-8"), SCRIPT=script,
                      LOGO="data:image/png;base64," + base64.b64encode(logo.read_bytes()).decode("ascii"))
        # Substitute once so a user value cannot expand a trusted asset placeholder.
        body = re.sub(r"__LOGIN_(NEXT|ERRORCODE|ERROR|USERNAME|STYLE|SCRIPT|LOGO|HTMLLANG|LANG|DEVICE)__",
                      lambda match: values[match.group(1)], body)
        policy = ("default-src 'self'; script-src 'self' 'sha256-" + digest + "'; style-src 'self' 'unsafe-inline'; "
                  "img-src 'self' data:; connect-src 'self'; font-src 'self'; "
                  "base-uri 'none'; form-action 'self'; frame-ancestors 'none'; object-src 'none'")
        self.send(200 if not error else 401, body.encode(), [("Content-Type", "text/html; charset=utf-8"),
                                                             ("Content-Security-Policy", policy),
                                                             ("Vary", "Cookie, Accept-Language, User-Agent")])

    def starting(self):
        """Shown while the account's sandbox is (re)starting; refreshes until it pairs."""
        lang = preferred_lang(self.headers)
        text = TEXT[lang]
        body = f"""<!doctype html><html lang="{'zh-CN' if lang == 'zh' else 'en'}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="3;url=/maple-pair">
<title>{text['starting_title']}</title><style>
:root{{color-scheme:light dark;--bg:#f6f7f6;--fg:#17211f;--mute:#5e6b68;--card:#fff;--line:#e3e8e6;--accent:#2f7d73}}
@media (prefers-color-scheme:dark){{:root{{--bg:#0f1413;--fg:#e8eeec;--mute:#9aa7a4;--card:#161d1b;--line:#26302e;--accent:#5fb3a7}}}}
body{{margin:0;min-height:100vh;display:grid;place-items:center;background:var(--bg);color:var(--fg);
font:15px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;padding:24px}}
main{{max-width:380px;width:100%;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:28px;text-align:center}}
.spin{{width:28px;height:28px;margin:0 auto 16px;border-radius:50%;border:3px solid var(--line);border-top-color:var(--accent);animation:s 1s linear infinite}}
@keyframes s{{to{{transform:rotate(1turn)}}}}@media (prefers-reduced-motion:reduce){{.spin{{animation:none}}}}
h1{{font-size:17px;margin:0 0 6px}}p{{margin:0 0 18px;color:var(--mute)}}a{{color:var(--accent);font-weight:600;text-decoration:none}}
</style></head><body><main><div class="spin" aria-hidden="true"></div><h1>{text['starting_title']}</h1>
<p>{text['starting_body']}</p><a href="/maple-pair">{text['retry']}</a></main></body></html>"""
        self.send(503, body.encode(), [("Content-Type", "text/html; charset=utf-8"), ("Retry-After", "3"),
                                       ("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'")])

    def do_GET(self):
        path = urlsplit(self.path)
        if path.path == "/verify":
            user = entry_user(self.cookie(), self.headers)
            if user:
                return self.send(204, headers=[("X-Maple-User", user)])
            original = self.headers.get("X-Forwarded-Uri", "/")
            return self.send(302, headers=[("Location", "/maple-login?next=" + quote(safe_next(original), safe=""))])
        if path.path == "/maple-pair":
            user = entry_user(self.cookie(), self.headers)
            if not user or is_phone(self.headers):
                return self.send(302, headers=[("Location", "/maple-login")])
            token = live_token(user)
            # Bridge short named-workspace restarts without a browser retry.
            if not token and not is_anon(self.headers):
                deadline = time.monotonic() + 3
                for delay in (0.25, 0.5, 0.75, 1.25):
                    if time.monotonic() + delay > deadline:
                        break
                    time.sleep(delay)
                    token = live_token(user)
                    if token:
                        break
            if not token:
                return self.starting()
            return self.send(302, headers=[("Location", "/?token=" + quote(token, safe=""))])
        if path.path == "/maple-logout":
            return self.send(302, headers=[("Location", "/maple-login"),
                                           ("Set-Cookie", f"{COOKIE}=; Max-Age=0; Path=/; Secure; HttpOnly; SameSite=Lax")])
        if path.path == "/maple-login/me.json":
            # The workspace plugin locks each account to its one workspace (/data/workspace/<name>).
            user = entry_user(self.cookie(), self.headers)
            if not user:
                return self.send(401)
            workspace = (STORE.get(user) or {}).get("workspace", user)
            body = json.dumps({"user": user, "workspace": workspace}).encode()
            return self.send(200, body, [("Content-Type", "application/json; charset=utf-8")])
        if path.path == "/maple-login/prefetch.json":
            # Prefetched bundles come from the branded admin sandbox: never on the anonymous entrance.
            body = json.dumps({"urls": [] if is_anon(self.headers) else prefetch_urls()}).encode()
            return self.send(200, body, [("Content-Type", "application/json; charset=utf-8")], cache="private, max-age=300")
        prefix = "/maple-login/assets/"
        if path.path.startswith(prefix):
            name = path.path[len(prefix):]
            asset = public_asset(name)
            if asset is None:
                return self.send(404)
            representation = asset_representation(asset, self.headers.get("Accept-Encoding", ""))
            if representation is None:
                return self.send(406, headers=[("Vary", "Accept-Encoding")])
            encoding, asset = representation
            body = asset.read_bytes()
            etag = '"' + hashlib.sha256(body).hexdigest() + '"'
            headers = [("Content-Type", PUBLIC_TYPES[name]), ("ETag", etag), ("Vary", "Accept-Encoding")]
            if encoding:
                headers.append(("Content-Encoding", encoding))
            matches = [value.strip() for value in self.headers.get("If-None-Match", "").split(",")]
            matches = [value[2:] if value.startswith("W/") else value for value in matches]
            if etag in matches or "*" in matches:
                return self.send(304, headers=headers, cache="public, max-age=86400")
            return self.send(200, body, headers, cache="public, max-age=86400")
        if path.path not in {"/", "/maple-login"}:
            return self.send(404)
        query = parse_qs(path.query)
        next_path = safe_next(query.get("next", ["/"])[0])
        # device=phone comes from the workspace itself when a phone in "desktop site" mode got
        # past the user-agent check; show the guide instead of bouncing back to the workspace.
        phone = is_phone(self.headers) or query.get("device", [""])[0] == "phone"
        if entry_user(self.cookie(), self.headers) and not phone:
            return self.send(303, headers=[("Location", next_path)])
        lang = query.get("lang", [""])[0]
        return self.page(next_path, lang=lang if lang in LANGS else None, phone=phone)

    do_HEAD = do_GET

    def client_error(self):
        """Signed-in workspaces report plugin start-up errors here; one capped line in the journal."""
        user = entry_user(self.cookie(), self.headers)
        if not user:
            return self.send(401)
        try:
            length = int(self.headers.get("Content-Length", 0) or 0)
        except ValueError:
            return self.send(400)
        if not 0 <= length <= 4096:
            return self.send(413)
        minute = int(time.time() // 60)
        with _lock:
            key = (user, minute)
            count = _client_errors[key] = _client_errors.get(key, 0) + 1
            for old in [k for k in _client_errors if k[1] < minute]:
                _client_errors.pop(old, None)
        if count > 20:
            return self.send(429)
        text = self.rfile.read(length).decode("utf-8", "replace")
        text = re.sub(r"[\x00-\x08\x0b-\x1f\x7f]", " ", text)[:3000]
        agent = re.sub(r"[\x00-\x1f\x7f]", " ", self.headers.get("User-Agent", ""))[:300]
        if is_anon(self.headers):
            agent = "(anonymous entrance: not recorded)"
        print("client-error " + json.dumps({"user": user, "ua": agent, "report": text}, ensure_ascii=False), file=sys.stderr, flush=True)
        return self.send(204)

    def do_POST(self):
        if urlsplit(self.path).path == "/maple-login/client-error":
            return self.client_error()
        if is_anon(self.headers):
            if urlsplit(self.path).path != "/maple-login/anon":
                return self.send(404)  # no password sign-in on the anonymous entrance
            return self.anon_enter()
        if urlsplit(self.path).path != "/maple-login":
            return self.send(404)
        try:
            length = int(self.headers.get("Content-Length", 0) or 0)
        except ValueError:
            return self.send(400)
        if not 0 <= length <= 4096:
            return self.send(413)
        form = parse_qs(self.rfile.read(length).decode("utf-8", "replace"))
        user = form.get("username", [""])[0].strip().lower()
        password = form.get("password", [""])[0]
        next_path = safe_next(form.get("next", ["/"])[0])
        lang = form.get("lang", [""])[0]
        lang = lang if lang in LANGS else preferred_lang(self.headers)
        client = self.headers.get("X-Forwarded-For", self.client_address[0]).split(",")[0].strip()
        with _lock:
            fails = _failures.get(client, 0)
        if fails:
            time.sleep(min(fails, 10))  # slow down repeated guessing
        if STORE.check(user, password) and not STORE.get(user).get("anon"):
            with _lock:
                _failures.pop(client, None)
            account = STORE.get(user)
            session = sign(user, account.get("epoch", 1), int(time.time()) + TTL)
            return self.send(303, headers=[
                ("Location", next_path),
                ("Set-Cookie", f"{COOKIE}={session}; Max-Age={TTL}; Path=/; Secure; HttpOnly; SameSite=Lax"),
                # Readable by the workspace once, to open in the language picked at sign-in.
                ("Set-Cookie", f"{LANG_COOKIE}={lang}; Max-Age=31536000; Path=/; Secure; SameSite=Lax"),
                ("Set-Cookie", f"maple_lang_apply=1; Max-Age=600; Path=/; Secure; SameSite=Lax")])
        with _lock:
            _failures[client] = fails + 1
        return self.page(next_path, "bad_login", user, lang)

    def anon_enter(self):
        """One click, no password: a session for the anonymous account, in English."""
        account = STORE.get(ANON_ACCOUNT)
        if not account or not account.get("anon"):
            return self.send(503)
        session = sign(ANON_ACCOUNT, account.get("epoch", 1), int(time.time()) + ANON_TTL)
        return self.send(303, headers=[
            ("Location", "/"),
            ("Set-Cookie", f"{COOKIE}={session}; Max-Age={ANON_TTL}; Path=/; Secure; HttpOnly; SameSite=Lax"),
            ("Set-Cookie", f"{LANG_COOKIE}=en; Max-Age={ANON_TTL}; Path=/; Secure; SameSite=Lax"),
            ("Set-Cookie", "maple_lang_apply=1; Max-Age=600; Path=/; Secure; SameSite=Lax")])


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", int(os.environ.get("MAPLE_AUTH_PORT", "18991"))), Handler).serve_forever()
