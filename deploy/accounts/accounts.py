"""Account store shared by the login service and the account tool.

secrets/accounts.json (owner-only) maps each account to its password hash, the
session epoch (bumped to sign every session out) and whether its sandbox is
bound to the preset model key. Each account runs in its own sandbox under
accounts/<name>/, with its own data, sessions and default workspace.
Standard library only.
"""
import hashlib
import hmac
import json
import os
import re
import secrets
import tempfile
import time
from pathlib import Path

ROOT = Path(os.environ.get("MAPLE_PUBLIC_ROOT", Path.home() / "maple-public"))
STORE = ROOT / "secrets" / "accounts.json"
ACCOUNTS = ROOT / "accounts"
LOGS = ROOT / "logs"
ITERATIONS = 200_000
NAME = re.compile(r"^[a-z][a-z0-9_]{1,31}$")
# admin predates per-account sandboxes; its legacy paths and log stay in place.
LEGACY = "admin"


def valid_name(name):
    return bool(NAME.match(name or ""))


def hash_password(password, salt=None):
    salt = salt or secrets.token_bytes(24)
    return salt, hashlib.pbkdf2_hmac("sha256", password.encode(), salt, ITERATIONS)


def _bootstrap():
    """First run: carry the existing single admin login over, bound to the preset key."""
    return {"version": 1, "accounts": {LEGACY: {
        "salt": os.environ["MAPLE_FRONT_SALT"], "pbkdf2": os.environ["MAPLE_FRONT_PBKDF2"],
        "preset_llm": True, "workspace": "MAPLE-Workspace", "epoch": 1,
        "disabled": False, "created": int(time.time())}}}


def load():
    if STORE.is_file():
        return json.loads(STORE.read_text(encoding="utf-8"))
    return _bootstrap()


def save(document):
    STORE.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp = tempfile.mkstemp(dir=STORE.parent, prefix=".accounts.", suffix=".json")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as handle:
            json.dump(document, handle, ensure_ascii=False, indent=2, sort_keys=True)
            handle.write("\n")
        os.chmod(tmp, 0o600)
        os.replace(tmp, STORE)
    except BaseException:
        Path(tmp).unlink(missing_ok=True)
        raise


class Store:
    """Reloads the account file whenever it changes, so new accounts need no restart."""

    def __init__(self):
        self._stamp = None
        self._document = None

    def accounts(self):
        try:
            stamp = STORE.stat().st_mtime_ns
        except FileNotFoundError:
            stamp = 0
        if stamp != self._stamp or self._document is None:
            self._document = load()
            self._stamp = stamp
        return self._document["accounts"]

    def get(self, name):
        account = self.accounts().get(name) if valid_name(name) else None
        return None if account is None or account.get("disabled") else account

    def check(self, name, password):
        account = self.get(name)
        # Hash even for unknown names so timing does not reveal which accounts exist.
        salt = bytes.fromhex(account["salt"]) if account else b"\0" * 24
        _, candidate = hash_password(password, salt)
        good = bytes.fromhex(account["pbkdf2"]) if account else b"\1" * 32
        return account is not None and hmac.compare_digest(candidate, good)


def sandbox_log(name):
    return LOGS / ("sandbox.log" if name == LEGACY else f"sandbox-{name}.log")


def web_socket(name):
    return ACCOUNTS / name / "run" / "web" / "web.sock"


def latest_token(name):
    """The pairing token the account's sandbox printed on its latest start."""
    try:
        with open(sandbox_log(name), "rb") as handle:
            handle.seek(0, os.SEEK_END)
            handle.seek(max(0, handle.tell() - 262144))
            tail = handle.read().decode("utf-8", "replace")
    except OSError:
        return ""
    lines = [line for line in tail.splitlines() if "dsh web:" in line and "token=" in line]
    return lines[-1].rsplit("token=", 1)[1].strip() if lines else ""
