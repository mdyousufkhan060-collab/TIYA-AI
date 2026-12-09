"""System facts and sound (Dec 9 2026). Read-only except the volume."""
from __future__ import annotations

from .security import Refused, blocked


def info(_p: dict, _yes: bool):
    import platform
    import psutil
    b = psutil.sensors_battery()
    vm = psutil.virtual_memory()
    bat = f", ব্যাটারি {int(b.percent)}%{' (চার্জ হচ্ছে)' if b.power_plugged else ''}" if b else ""
    return "done", {"cpu": psutil.cpu_percent(interval=0.3), "ram": vm.percent, "battery": b.percent if b else None,
                    "os": platform.platform()}, f"CPU {psutil.cpu_percent()}%, RAM {vm.percent}%{bat}"


def _endpoint():
    from ctypes import POINTER, cast
    from comtypes import CLSCTX_ALL
    from pycaw.pycaw import AudioUtilities, IAudioEndpointVolume
    dev = AudioUtilities.GetSpeakers()
    itf = dev.Activate(IAudioEndpointVolume._iid_, CLSCTX_ALL, None)
    return cast(itf, POINTER(IAudioEndpointVolume))


def volume(p: dict, _yes: bool):
    v = _endpoint()
    act = str(p.get("action") or "").lower()
    now = round(v.GetMasterVolumeLevelScalar() * 100)
    if act == "mute":
        v.SetMute(1, None); return "done", {}, "সাউন্ড বন্ধ করেছি।"
    if act == "unmute":
        v.SetMute(0, None); return "done", {}, "সাউন্ড চালু করেছি।"
    if act in ("up", "down"):
        now = max(0, min(100, now + (10 if act == "up" else -10)))
    elif act == "set":
        try:
            now = max(0, min(100, int(p.get("level"))))
        except (TypeError, ValueError):
            raise Refused("কত শতাংশ, সংখ্যাটা বলুন।")
    elif act != "get":
        raise Refused("ভলিউম বাড়াও / কমাও / বন্ধ / কত — এর একটা বলুন।")
    if act != "get":
        v.SetMute(0, None)
        v.SetMasterVolumeLevelScalar(now / 100, None)
    return "done", {"level": now}, f"ভলিউম এখন {now}%"


def apps(_p: dict, _yes: bool):
    from pywinauto import Desktop
    names = []
    for w in Desktop(backend="uia").windows():
        t = (w.window_text() or "").strip()
        if t and not blocked(t) and t not in names:
            names.append(t[:80])
    return "done", {"windows": names[:40]}, f"খোলা আছে {len(names)}টা উইন্ডো।"
