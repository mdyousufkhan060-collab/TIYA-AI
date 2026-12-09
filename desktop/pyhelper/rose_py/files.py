"""Find and open his files (Dec 9 2026). There is NO delete, move or rename here — on purpose."""
from __future__ import annotations

import os
import time

from .security import OFF_LIMITS, RUN_EXT, Refused, blocked, safe_to_open, user_roots


def find(p: dict, _yes: bool, roots: list[str] | None = None):
    name = str(p.get("name") or "").strip().lower()
    if len(name) < 2:
        raise Refused("ফাইলের নাম বলুন।")
    want_ext = str(p.get("ext") or "").lower().lstrip(".")
    found, start = [], time.monotonic()
    for root in roots if roots is not None else user_roots():
        for d, dirs, files in os.walk(root):
            low = "\\" + d.lower().replace("/", "\\") + "\\"
            if any(x in low for x in OFF_LIMITS) or blocked(d):
                dirs[:] = []
                continue
            dirs[:] = [x for x in dirs if not x.startswith(".") and x.lower() not in ("node_modules", "$recycle.bin")]
            for f in files:
                fl = f.lower()
                ext = os.path.splitext(fl)[1]
                if name in fl and ext not in RUN_EXT and (not want_ext or ext == "." + want_ext) and not blocked(fl):
                    found.append(os.path.join(d, f))
                    if len(found) >= 15:
                        break
            if len(found) >= 15 or time.monotonic() - start > 6:
                break
        if len(found) >= 15 or time.monotonic() - start > 6:
            break
    if not found:
        return "failed", {"files": []}, f'"{name}" নামে কোনো ফাইল পাইনি।'
    return "done", {"files": found}, f"{len(found)}টা ফাইল পেয়েছি।"


def open_file(p: dict, _yes: bool, roots: list[str] | None = None):
    full = safe_to_open(str(p.get("path") or ""), roots)
    if not os.path.isfile(full):
        return "failed", {}, "ফাইলটা পাইনি।"
    os.startfile(full)  # noqa: the Windows default app opens it; programs and scripts were refused above
    return "done", {}, f"খুলেছি: {os.path.basename(full)}"
