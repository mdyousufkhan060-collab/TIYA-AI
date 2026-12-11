"""
🔒 ROSE Python helper — entry (Dec 9 2026, owner MD YOUSUF KHAN). LOCKED.
Started ONLY by ROSE.exe (which first checks the SHA-256 of every file of this helper). It reads one JSON request per
line from its stdin and writes one JSON answer per line to stdout. It opens NO network port. When ROSE.exe closes the
pipe, the helper exits. Every request goes through security.Gate first and is written to the audit log.
"""
from __future__ import annotations

import json
import os
import sys

from . import VERSION
from .audit import Audit
from .security import Gate, Refused


def _routes():
    from . import apps, browser, docs, files, local_ai, media, office, printer, screen, see, system, tidy, windows
    return {
        "py.ping": lambda p, y: ("done", {"version": VERSION}, f"Python helper {VERSION} READY"),
        "py.system": system.info, "py.volume": system.volume, "py.apps": system.apps,
        "py.find_files": files.find, "py.open_file": files.open_file,
        "py.yt_play": browser.yt_play, "py.yt_next": browser.yt_next, "py.yt_pause": browser.yt_pause,
        "py.yt_resume": browser.yt_resume, "py.yt_state": browser.yt_state, "py.open_url": browser.open_url,
        "py.browser_close": browser.close,
        "py.app_click": apps.click, "py.app_type": apps.type_text, "py.app_read": apps.read,
        "py.word_write": office.word_write, "py.excel_write": office.excel_write,
        "py.top": system.top, "py.disks": system.disks, "py.network": system.network, "py.defender": system.defender,
        "py.media": media.control, "py.window": windows.control, "py.read_file": docs.read, "py.web_read": browser.web_read,
        "py.health": health,
        "py.screenshot": screen.screenshot, "py.read_screen": screen.read_screen, "py.tidy_downloads": tidy.tidy,
        "py.print": printer.print_file,
        # Dec 10 2026: see every button by name (see.py)
        "py.ui_find": see.find, "py.ui_menu": see.menu, "py.ui_set": see.set_, "py.ui_state": see.state, "py.ui_wait": see.wait, "py.ui_map": see.map_, "py.ui_press": see.press,
        "py.ocr_find": screen.find_text,
        # Dec 11 2026: offline brain (Ollama on this PC, fixed 127.0.0.1:11434)
        "py.local_ai": local_ai.chat,
    }


def health(_p: dict, _yes: bool):
    """self-check: which parts can start on this PC (nothing is run, only loaded)"""
    import importlib
    parts = {"system": "psutil", "sound": "pycaw.pycaw", "apps": "pywinauto", "office": "win32com.client",
             "browser": "playwright.sync_api", "media": "winrt.windows.media.control", "pdf": "pypdf", "word": "docx",
             "excel": "openpyxl", "screen": "mss", "ocr": "winrt.windows.media.ocr"}
    ok, bad = [], []
    for name, mod in parts.items():
        try:
            importlib.import_module(mod)
            ok.append(name)
        except Exception:
            bad.append(name)
    return "done", {"ok": ok, "bad": bad, "version": VERSION}, (f"সব {len(ok)}টা অংশ READY" if not bad else f"READY: {', '.join(ok)} — চালু হয়নি: {', '.join(bad)}")


def _low_priority() -> None:
    try:
        import psutil
        psutil.Process().nice(psutil.BELOW_NORMAL_PRIORITY_CLASS if os.name == "nt" else 10)
    except Exception:
        pass


def serve(stdin=None, stdout=None, token: str | None = None, audit: Audit | None = None) -> None:
    if stdin is None:  # python -I ignores PYTHONIOENCODING: the pipes are set to UTF-8 here (Bangla words)
        try:
            sys.stdin.reconfigure(encoding="utf-8", errors="replace")
        except Exception:
            pass
    stdin = stdin or sys.stdin
    stdout = stdout or sys.stdout
    token = token if token is not None else os.environ.pop("ROSE_PY_TOKEN", "")
    gate = Gate(token)
    log = audit or Audit()
    routes = _routes()
    _low_priority()
    for line in stdin:
        line = line.strip().lstrip("\ufeff")  # a BOM some Windows pipes put first
        if not line:
            continue
        rid, kind = None, "?"
        try:
            if len(line) > 40000:
                raise Refused("অনুরোধটা অনেক বড়।")
            req = json.loads(line)
            rid = req.get("id") if isinstance(req, dict) else None
            kind, payload, yes = gate.check(req)
            status, result, text = routes[kind](payload, yes)
            log.write(kind, status, text)
        except Refused as e:
            status, result, text = "failed", {"refused": True}, str(e)
            log.write(kind, "refused", text)
        except Exception as e:  # never a stack trace to the outside
            status, result, text = "failed", {}, "কাজটা হয়নি।"
            log.write(kind, "error", type(e).__name__)
        # pure ASCII on the pipe (Bangla as \\u escapes): no Windows code page can break it
        stdout.write(json.dumps({"id": rid, "status": status, "result": result, "text": text}, ensure_ascii=True) + "\n")
        stdout.flush()
    try:
        from . import browser
        browser.close()
    except Exception:
        pass


if __name__ == "__main__":
    serve()
