"""Put maple-compat.js (and maple-policy.js) inline at the top of DSH's web index.html.

Re-run after any DSH upgrade.

DSH reads dist/index.html on every request, so no restart is needed. The file is a pnpm store
hard link: write a new file and rename it into place so the store copy is never modified; the
untouched original is kept beside it as index.html.dsh-original.
Usage: python3 patch-dsh-index.py <dist-dir> <script.js>...   (in order; idempotent; --undo restores)
"""
import os
import re
import shutil
import sys
from pathlib import Path

args = [arg for arg in sys.argv[1:] if not arg.startswith("--")]
dist, scripts = Path(args[0]), [Path(arg) for arg in args[1:]]
index, original = dist / "index.html", dist / "index.html.dsh-original"
START, END = "<!-- maple-compat -->", "<!-- /maple-compat -->"

if "--undo" in sys.argv:
    if original.exists():
        shutil.copyfile(original, index.with_suffix(".tmp"))
        os.replace(index.with_suffix(".tmp"), index)
    print("restored original index.html")
    sys.exit(0)

html = index.read_text(encoding="utf-8")
if not original.exists():
    clean = re.sub(re.escape(START) + ".*?" + re.escape(END), "", html, flags=re.S)
    original.write_text(clean, encoding="utf-8")
html = re.sub(re.escape(START) + ".*?" + re.escape(END), "", html, flags=re.S)
if not scripts:
    sys.exit("give at least one script to inline")
inline = "".join("<script>" + path.read_text(encoding="utf-8").replace("</script", "<\\/script") + "</script>"
                 for path in scripts)
block = f"{START}{inline}{END}"
match = re.search(r"<head(?:\s[^>]*)?>", html, re.I)
if not match:
    sys.exit("no <head> in index.html")
html = html[: match.end()] + block + html[match.end():]
tmp = index.with_suffix(".maple-tmp")
tmp.write_text(html, encoding="utf-8")
os.chmod(tmp, 0o664)
os.replace(tmp, index)  # new inode: the pnpm store's hard-linked original is left alone
print("patched", index, len(block), "bytes inline")
