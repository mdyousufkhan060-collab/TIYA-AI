"""Windows of open apps by name (Dec 9 2026): bring to front, minimize, maximize, restore. Closing needs his YES."""
from __future__ import annotations

from .security import Refused, blocked


def control(p: dict, yes: bool):
    from pywinauto import Desktop
    want = str(p.get("name") or "").strip().lower()
    action = str(p.get("action") or "").lower()
    if action not in ("focus", "min", "max", "restore", "close"):
        raise Refused("সামনে আনো / ছোট করো / বড় করো / আগের মতো / বন্ধ — এর একটা বলুন।")
    if not want:
        raise Refused("কোন অ্যাপ, নামটা বলুন।")
    for w in Desktop(backend="uia").windows():
        t = w.window_text() or ""
        if want in t.lower():
            if blocked(t) or "rose" == t.strip().lower():
                raise Refused("এই উইন্ডোতে ROSE হাত দেয় না।")
            if action == "close":
                if not yes:
                    return "failed", {"needs_yes": True}, f'"{t[:40]}" বন্ধ করার আগে আপনার "হ্যাঁ" দরকার (না সেভ করা কাজ হারাতে পারে)।'
                w.close()
                return "done", {}, f'"{t[:40]}" বন্ধ করেছি।'
            {"focus": w.set_focus, "min": w.minimize, "max": w.maximize, "restore": w.restore}[action]()
            return "done", {}, f'"{t[:40]}" — {"সামনে এনেছি" if action == "focus" else "ঠিক করেছি"}।'
    return "failed", {}, f'"{want}" নামে খোলা কোনো উইন্ডো পাইনি।'
