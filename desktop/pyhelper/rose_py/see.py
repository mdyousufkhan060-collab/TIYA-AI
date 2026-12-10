"""
🔒 SEE EVERYTHING (Dec 10 2026, owner MD YOUSUF KHAN: "পিসি সব বাটন গুলো নিজে দেখতে পারে এবং নিজের ভিতর নিয়ে কাজ করতে পারে").
ROSE's normal look (ROSE.exe read_screen) sees only the visible part of the window in front. This file adds, by NAME:
  py.ui_find  — finds a button / box / item ANYWHERE in the front window, also below the visible part, and scrolls it
                into view (then the normal look shows it and ROSE presses it)
  py.ui_menu  — reads an open menu / drop-down list / pop-up (they are separate windows the normal look misses)
  py.ui_set   — a tick box ON/OFF, a radio choice, a drop-down option, a tab, or a text box's text, by name
  py.ui_state — whether a thing is ON/OFF, open/closed, chosen, or greyed out
  py.ui_wait  — waits (max 10 s) until a word appears / disappears on the window, instead of a fixed sleep (faster)
Safety (same as the rest of the helper): bank / password windows and password boxes are never read or touched; a
Send / Delete / Pay / Post … item needs his YES. py.ui_press (Dec 10 18:23) presses by name in the background.
"""
from __future__ import annotations

import time

from .security import Refused, blocked, danger

SET_TYPES = {"CheckBox", "RadioButton", "ComboBox", "ListItem", "TabItem", "TreeItem", "Edit", "MenuItem", "DataItem"}
MENU_TYPES = {"Menu", "List", "Tree", "Window", "Pane"}
POPUP_CLASSES = ("#32768", "Chrome_WidgetWin_2", "ComboLBox", "DropDown", "Popup", "Xaml_WindowedPopupClass")


def norm(t: str) -> str:
    return " ".join(str(t or "").lower().split())


def score(want: str, name: str) -> int:
    """how well a thing's name matches what ROSE looks for: 3 same, 2 starts with, 1 contains, 0 no"""
    w, n = norm(want), norm(name)
    if not w or not n:
        return 0
    if n == w:
        return 3
    if n.startswith(w) or w.startswith(n) and len(n) > 2:
        return 2
    if w in n:
        return 1
    return 0


def pick(want: str, items: list[tuple[str, object]]):
    """the best match (earliest wins a tie), or None"""
    best, best_s = None, 0
    for name, obj in items:
        s = score(want, name)
        if s > best_s:
            best, best_s = obj, s
            if s == 3:
                break
    return best


def state_word(ctype: str, toggle, expanded, selected, enabled: bool) -> str:
    parts = []
    if toggle is not None:
        parts.append({0: "OFF", 1: "ON", 2: "half"}.get(int(toggle), ""))
    if expanded is not None and ctype in ("ComboBox", "MenuItem", "TreeItem", "SplitButton", "Button"):
        parts.append("open" if int(expanded) in (1, 2) else "closed")
    if selected:
        parts.append("chosen")
    if not enabled:
        parts.append("greyed")
    return " ".join(p for p in parts if p)


# ---------------- Windows parts (only run on his PC) ----------------

def _front():
    import win32gui
    from pywinauto import Desktop
    h = win32gui.GetForegroundWindow()
    w = Desktop(backend="uia").window(handle=h).wrapper_object()
    t = w.window_text() or ""
    if blocked(t):
        raise Refused("সামনে ব্যাংক বা পাসওয়ার্ডের জানালা — ROSE এখানে হাত দেয় না।")
    if t.strip().lower() == "rose":
        raise Refused("সামনে ROSE নিজেই আছে — আগে যে অ্যাপে কাজ, সেটা সামনে আনুন।")
    return w


def _info(c) -> tuple[str, str]:
    try:
        return (c.element_info.control_type or ""), (c.window_text() or "").strip()
    except Exception:
        return "", ""


def _is_password(c) -> bool:
    try:
        return bool(c.element_info.element.CurrentIsPassword)
    except Exception:
        return False


def _state(c, ctype: str) -> str:
    def get(fn):
        try:
            return fn()
        except Exception:
            return None
    toggle = get(c.get_toggle_state) if hasattr(c, "get_toggle_state") else None
    expanded = get(c.get_expand_state) if hasattr(c, "get_expand_state") else None
    selected = get(c.is_selected) if hasattr(c, "is_selected") else None
    enabled = get(c.is_enabled)
    return state_word(ctype, toggle, expanded, bool(selected), enabled is not False)


def _named(win, types: set[str] | None = None) -> list[tuple[str, object]]:
    out = []
    for c in win.descendants():
        k, t = _info(c)
        if not t or (types and k not in types) or _is_password(c):
            continue
        out.append((t, c))
        if len(out) >= 1500:
            break
    return out


def _into_view(c) -> None:
    try:
        c.iface_scroll_item.ScrollIntoView()
        return
    except Exception:
        pass
    try:
        c.scroll("down", "page", 0)  # a harmless no-op on things that cannot scroll
    except Exception:
        pass


def _found(c, verb: str):
    k, t = _info(c)
    r = None
    try:
        rc = c.rectangle()
        r = [rc.left, rc.top, rc.width(), rc.height()]
    except Exception:
        pass
    st = _state(c, k)
    return "done", {"type": k, "name": t[:80], "state": st, "r": r}, f'{verb}: "{t[:50]}"' + (f" ({st})" if st else "")


def find(p: dict, _yes: bool):
    want = str(p.get("name") or "").strip()
    if not want:
        raise Refused("কী খুঁজব, নামটা বলুন।")
    win = _front()
    c = pick(want, _named(win))
    if c is None:
        return "failed", {}, f'"{want}" এই জানালায় কোথাও পাইনি।'
    _into_view(c)
    _flash(c)
    time.sleep(0.3)
    return _found(c, "পেয়েছি, সামনে এনেছি")


def _popups(pid: int | None):
    from pywinauto import Desktop
    out = []
    for w in Desktop(backend="uia").windows():
        try:
            cls = w.element_info.class_name or ""
            k = w.element_info.control_type or ""
            if pid and w.element_info.process_id != pid and cls != "#32768":
                continue
            if k == "Menu" or any(x in cls for x in POPUP_CLASSES):
                if not blocked(w.window_text() or ""):
                    out.append(w)
        except Exception:
            continue
    return out


def menu(_p: dict, _yes: bool):
    try:
        front = _front()
        pid = front.element_info.process_id
    except Refused:
        raise
    except Exception:
        front, pid = None, None
    items: list[str] = []
    seen = set()
    sources = _popups(pid)
    if front is not None:  # a drop-down inside the window itself (Chrome's <select>, a ComboBox list)
        sources.append(front)
    for w in sources:
        for c in w.descendants():
            k, t = _info(c)
            if k not in ("MenuItem", "ListItem", "TreeItem", "DataItem") or not t or blocked(t) or t in seen:
                continue
            seen.add(t)
            st = _state(c, k)
            items.append(f"{t[:60]}" + (f" ({st})" if st else ""))
            if len(items) >= 60:
                break
    if not items:
        return "failed", {"items": []}, "এখন কোনো মেনু বা তালিকা খোলা দেখছি না।"
    return "done", {"items": items}, f"মেনুতে {len(items)}টা জিনিস: " + ", ".join(items[:8])


def set_(p: dict, yes: bool):
    want = str(p.get("name") or "").strip()
    to = str(p.get("to") or "").strip()
    if not want:
        raise Refused("কোনটা বদলাব, নামটা বলুন।")
    win = _front()
    c = pick(want, _named(win, SET_TYPES))
    if c is None:
        for w in _popups(win.element_info.process_id):
            c = pick(want, _named(w, SET_TYPES))
            if c is not None:
                break
    if c is None:
        return "failed", {}, f'"{want}" নামে বদলানোর মতো কিছু পাইনি।'
    k, t = _info(c)
    if _is_password(c) or blocked(t):
        raise Refused("পাসওয়ার্ড বা ব্যাংকের ঘরে ROSE হাত দেয় না।")
    if k in ("ListItem", "TabItem", "TreeItem", "MenuItem", "DataItem") and danger(t) and not yes:
        return "failed", {"needs_yes": True}, f'"{t[:40]}" বাছার আগে আপনার "হ্যাঁ" দরকার।'
    _into_view(c)
    _flash(c)
    low = norm(to)
    if k == "CheckBox":
        st = c.get_toggle_state()
        if (low in ("on", "true", "yes", "1", "চালু", "টিক") and st != 1) or (low in ("off", "false", "no", "0", "বন্ধ") and st != 0) or not low:
            c.toggle()
    elif k == "RadioButton":
        c.select() if hasattr(c, "select") else c.click_input()
    elif k == "ComboBox":
        if low in ("open", "খোলো"):
            c.expand()
        elif low in ("close", "বন্ধ"):
            c.collapse()
        elif to:
            if danger(to) and not yes:
                return "failed", {"needs_yes": True}, f'"{to[:40]}" বাছার আগে আপনার "হ্যাঁ" দরকার।'
            c.select(to)
    elif k in ("TreeItem", "MenuItem"):
        if low in ("close", "বন্ধ"):
            c.collapse()
        elif low in ("open", "খোলো"):
            c.expand()
        else:
            c.select() if hasattr(c, "select") else c.invoke()
    elif k in ("ListItem", "TabItem", "DataItem"):
        c.select()
    elif k == "Edit":
        try:
            c.set_edit_text(to)
        except Exception:
            c.iface_value.SetValue(to)
    time.sleep(0.35)
    return _found(c, "ঠিক করেছি")


def state(p: dict, _yes: bool):
    want = str(p.get("name") or "").strip()
    win = _front()
    c = pick(want, _named(win))
    if c is None:
        return "failed", {}, f'"{want}" পাইনি।'
    return _found(c, "অবস্থা")


def wait(p: dict, _yes: bool):
    want = str(p.get("text") or p.get("name") or "").strip()
    gone = str(p.get("until") or "") == "gone"
    secs = min(10.0, max(0.5, float(p.get("secs") or 6)))
    if not want:
        raise Refused("কোন লেখার জন্য অপেক্ষা করব, বলুন।")
    end = time.monotonic() + secs
    while time.monotonic() < end:
        try:
            win = _front()
            here = norm(want) in norm(win.window_text()) or any(score(want, n) for n, _ in _named(win))
        except Refused:
            raise
        except Exception:
            here = False
        if here != gone:
            return "done", {}, f'"{want[:40]}" {"চলে গেছে" if gone else "এসেছে"}।'
        time.sleep(0.4)
    return "failed", {}, f'{int(secs)} সেকেন্ডেও "{want[:40]}" {"যায়নি" if gone else "আসেনি"}।'


# 🔒 Dec 10 2026 17:50 (owner: "পিসি আরো শক্তিশালী, নিখুঁত"): MAP — the whole front window by name in one go (also the
# parts below the visible area), grouped by kind with each one's state, so ROSE plans before she clicks. Read only;
# password boxes are never listed.
KINDS_ORDER = ["Button", "Edit", "CheckBox", "RadioButton", "ComboBox", "TabItem", "MenuItem", "ListItem", "Hyperlink", "TreeItem"]


def map_lines(items: list[tuple[str, str, str]], limit: int = 140) -> list[str]:
    """items = (kind, name, state) → 'Button: Save · Cancel (greyed)' lines, kinds in a fixed order, names once."""
    groups: dict[str, list[str]] = {}
    seen: set[tuple[str, str]] = set()
    n = 0
    for kind, name, st in items:
        key = (kind, norm(name))
        if key in seen or not name.strip():
            continue
        seen.add(key)
        groups.setdefault(kind, []).append(f"{name.strip()[:40]}{f' ({st})' if st else ''}")
        n += 1
        if n >= limit:
            break
    order = [k for k in KINDS_ORDER if k in groups] + sorted(k for k in groups if k not in KINDS_ORDER)
    return [f"{k}: " + " · ".join(groups[k]) for k in order]


def map_(_p: dict, _yes: bool):
    win = _front()
    rows = []
    for t, c in _named(win, set(KINDS_ORDER)):
        k, _ = _info(c)
        try:
            st = _state(c, k)
        except Exception:
            st = ""
        rows.append((k, t, st if st not in ("", "ON?", "enabled") else ""))
    lines = map_lines(rows)
    if not lines:
        return "failed", {}, "এই জানালায় নাম পড়ার মতো কিছু পাইনি (ছবি দেখে কাজ করুন)।"
    return "done", {"items": lines, "title": win.window_text()[:80]}, f"পুরো জানালা পড়েছি: {len(rows)}টা জিনিস।"


# 🔒 Dec 10 2026 18:23 (owner OK, PC-1 + PC-2): WORK IN THE BACKGROUND + SHOW WHERE.
# py.ui_press presses a button / link / item BY NAME through UI Automation (Invoke / Toggle / Select / Expand) — the
# mouse and keyboard are never touched, so he can keep working while ROSE works. Before it presses, a coloured frame
# flashes around the thing (the "ghost" highlight), so he sees where ROSE acts. Read-only things are never pressed;
# password / bank boxes are refused; Send / Delete / Pay / Post … need his YES (same as the rest of the helper).
PRESS_TYPES = {"Button", "Hyperlink", "MenuItem", "ListItem", "TabItem", "TreeItem", "CheckBox", "RadioButton", "SplitButton", "DataItem", "Image", "Text"}


def press_way(kind: str) -> list[str]:
    """Which UI Automation actions to try, in order, for this kind of thing (no mouse anywhere)."""
    if kind in ("CheckBox",):
        return ["toggle"]
    if kind in ("RadioButton", "ListItem", "TabItem", "DataItem"):
        return ["select", "invoke"]
    if kind in ("TreeItem", "MenuItem", "SplitButton"):
        return ["invoke", "expand", "select"]
    return ["invoke"]


def _flash(c) -> None:
    try:
        c.draw_outline(colour="green", thickness=4)
    except Exception:
        pass


def press(p: dict, yes: bool):
    want = str(p.get("name") or "").strip()
    if not want:
        raise Refused("কোনটা চাপব, নামটা বলুন।")
    win = _front()
    c = pick(want, _named(win, PRESS_TYPES))
    if c is None:
        for w in _popups(win.element_info.process_id):
            c = pick(want, _named(w, PRESS_TYPES))
            if c is not None:
                break
    if c is None:
        return "failed", {}, f'"{want}" নামে চাপার মতো কিছু পাইনি।'
    k, t = _info(c)
    if _is_password(c) or blocked(t):
        raise Refused("পাসওয়ার্ড বা ব্যাংকের ঘরে ROSE হাত দেয় না।")
    if danger(t) and not yes:
        return "failed", {"needs_yes": True}, f'"{t[:40]}" চাপার আগে আপনার "হ্যাঁ" দরকার।'
    _into_view(c)
    _flash(c)
    for way in press_way(k):
        try:
            getattr(c, way)()
            time.sleep(0.35)
            return _found(c, "চাপ দিয়েছি (পেছনে, মাউস না ছুঁয়ে)")
        except Exception:
            continue
    return "failed", {"no_background": True}, f'"{t[:40]}" পেছন থেকে চাপা গেল না — click দিয়ে চাপুন।'
