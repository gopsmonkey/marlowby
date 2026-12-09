"""Development server with live reload.

    python3 tools/dev.py          # http://localhost:8743
    python3 tools/dev.py 9000     # another port

Watches the sources the build reads, rebuilds when one changes, and writes a
new build id. js/dev-reload.js polls that id and reloads the page. The reload
script is only linked into pages when MARLOWBY_DEV=1, which this sets, so a
normal `python3 tools/build.py .` still produces a clean publishable site.

Stop it with Ctrl-C.
"""
import http.server
import os
import socketserver
import subprocess
import sys
import threading
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8743

# Everything the build reads. HTML is generated, so it is deliberately absent:
# watching it would rebuild in a loop.
WATCH_DIRS = [ROOT / "tools", ROOT / "js", ROOT / "css"]
WATCH_SUFFIX = {".py", ".js", ".css", ".json", ".svg"}
IGNORE = {"dev.py", "dev-reload.js"}


def sources():
    for d in WATCH_DIRS:
        if not d.exists():
            continue
        for p in d.rglob("*"):
            if p.suffix in WATCH_SUFFIX and p.name not in IGNORE:
                yield p


def fingerprint():
    return {p: p.stat().st_mtime for p in sources()}


def build(reason=""):
    env = {**os.environ, "MARLOWBY_DEV": "1"}
    started = time.time()
    r = subprocess.run([sys.executable, "tools/build.py", "."],
                       cwd=ROOT, env=env, capture_output=True, text=True)
    ms = int((time.time() - started) * 1000)
    if r.returncode != 0:
        # Keep serving the last good build rather than dying; the error is the
        # useful output, and the page stays up while it is fixed.
        print(f"\n  build FAILED {reason}\n{r.stderr.strip()[-1200:]}\n")
        return False
    (ROOT / ".build-id").write_text(str(time.time()))
    print(f"  rebuilt in {ms} ms {reason}")
    return True


def watch():
    last = fingerprint()
    while True:
        time.sleep(0.4)
        try:
            now = fingerprint()
        except FileNotFoundError:
            continue
        changed = [p for p, m in now.items() if last.get(p) != m] + \
                  [p for p in last if p not in now]
        if changed:
            names = ", ".join(sorted({p.name for p in changed}))[:70]
            build(f"({names})")
            last = now


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(ROOT), **kw)

    def end_headers(self):
        # Never cache during development, or an edit appears not to have worked.
        self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()

    def log_message(self, *a):
        pass        # the rebuild lines are the only output worth seeing


class Server(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


if __name__ == "__main__":
    print(f"Marlowby dev server\n  building...")
    build("(first run)")
    threading.Thread(target=watch, daemon=True).start()
    print(f"  watching tools/, js/, css/\n  http://localhost:{PORT}\n  Ctrl-C to stop\n")
    try:
        with Server(("", PORT), Handler) as httpd:
            httpd.serve_forever()
    except KeyboardInterrupt:
        # Leave the tree publishable. Without this the last thing the watcher
        # wrote is a MARLOWBY_DEV build, and every page keeps the reload script
        # until someone happens to run a plain build.
        print("\nstopped — restoring a clean build")
        subprocess.run([sys.executable, "tools/build.py", "."], cwd=ROOT,
                       capture_output=True, text=True)
