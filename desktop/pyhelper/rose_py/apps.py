"""
Any app's buttons and boxes BY NAME (Windows UI Automation, Dec 9 2026) — far surer than clicking a guessed spot.
Bank / password apps are never touched. A Send / Delete / Pay / Post … button needs his YES (from the server).
"""
from __future__ import annotations

from .security import Refused, blocked, danger


def _window(title: str):
    from pywinauto import Desktop
    want = str(title or "").strip().lower()
    if not want:
        raise Refused("কোন অ্যাপে, নামটা বলুন।")
    for w in Desktop(backend="uia").windows():
        t = (w.window_text() or "")
        if want in t.lower():
            if blocked(t):
                raise Refused("ব্যাংক বা পাসওয়ার্ডের অ্যাপে ROSE হাত দেয় না।")
            return w
    raise Refused(f'"{title}" নামে খোলা কোনো অ্যাপ পাইনি।')


def _find(win, name: str):
    want = str(name or "").strip().lower()
    best = None
    for c in win.descendants():
        try:
            t = (c.window_text() or "").strip()
        except Exception:
            continue
        if not t:
            continue
        if t.lower() == want:
            return c
        if best is None and want and want in t.lower():
            best = c
    return best


def click(p: dict, yes: bool):
    win = _window(str(p.get("window") or ""))
    name = str(p.get("name") or "")
    c = _find(win, name)
    if c is None:
        return "failed", {}, f'"{name}" বাটনটা পাইনি।'
    label = c.window_text() or name
    if danger(label) and not yes:
        return "failed", {"needs_yes": True}, f'"{label}" চাপার আগে আপনার "হ্যাঁ" দরকার।'
    try:
        c.invoke()
    except Exception:
        c.click_input()
    return "done", {}, f'"{label}" চেপেছি।'


_SPECIAL = str.maketrans({c: "{" + c + "}" for c in "{}+^%~()[]"})


def type_text(p: dict, _yes: bool):
    win = _window(str(p.get("window") or ""))
    text = str(p.get("text") or "")
    field = str(p.get("field") or "")
    target = _find(win, field) if field else None
    win.set_focus()
    (target or win).type_keys(text.translate(_SPECIAL), with_spaces=True, with_newlines=False, pause=0.01)
    return "done", {}, "লিখে দিয়েছি।"


def read(p: dict, _yes: bool):
    win = _window(str(p.get("window") or ""))
    out = []
    for c in win.descendants():
        try:
            t = (c.window_text() or "").strip()
            k = c.element_info.control_type
        except Exception:
            continue
        if t and not blocked(t) and k in ("Button", "MenuItem", "Hyperlink", "Edit", "TabItem", "ListItem", "CheckBox", "Text"):
            out.append(f"{k}: {t[:60]}")
        if len(out) >= 80:
            break
    return "done", {"items": out}, f"{len(out)}টা জিনিস দেখছি।"
