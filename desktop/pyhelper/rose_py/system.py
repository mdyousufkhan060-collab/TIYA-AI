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


def top(_p: dict, _yes: bool):
    """which apps use the most CPU / memory right now (read only) — "PC স্লো কেন?" """
    import psutil
    procs = list(psutil.process_iter(["name", "memory_info"]))
    for pr in procs:
        try:
            pr.cpu_percent(None)
        except Exception:
            pass
    import time
    time.sleep(0.8)
    rows = []
    for pr in procs:
        try:
            name = pr.info["name"] or "?"
            if blocked(name) or name.lower() in ("system idle process", "idle"):
                continue
            rows.append((pr.cpu_percent(None), (pr.info["memory_info"].rss if pr.info["memory_info"] else 0) // (1024 * 1024), name))
        except Exception:
            continue
    by_cpu = sorted(rows, reverse=True)[:5]
    by_ram = sorted(rows, key=lambda r: r[1], reverse=True)[:5]
    line = ", ".join(f"{n} {c:.0f}%" for c, _m, n in by_cpu)
    return "done", {"cpu": [[n, round(c, 1)] for c, _m, n in by_cpu], "ram_mb": [[n, m] for _c, m, n in by_ram]}, f"সবচেয়ে বেশি CPU: {line}"


def disks(_p: dict, _yes: bool):
    import psutil
    out = []
    for part in psutil.disk_partitions(all=False):
        try:
            u = psutil.disk_usage(part.mountpoint)
        except Exception:
            continue
        out.append({"drive": part.mountpoint, "free_gb": round(u.free / 1e9, 1), "total_gb": round(u.total / 1e9, 1)})
    line = ", ".join(f"{d['drive'].rstrip(chr(92))} {d['free_gb']} GB খালি" for d in out)
    return "done", {"drives": out}, line or "ড্রাইভ পাইনি।"


def network(_p: dict, _yes: bool):
    """internet on? how fast does a known server answer (read only; one fixed address, nothing he says is sent)"""
    import socket
    import time
    t = time.monotonic()
    try:
        with socket.create_connection(("www.google.com", 443), timeout=4):
            ms = round((time.monotonic() - t) * 1000)
        return "done", {"online": True, "ms": ms}, f"ইন্টারনেট চালু আছে, সাড়া দিতে {ms} মিলিসেকেন্ড লাগছে।"
    except OSError:
        return "done", {"online": False}, "ইন্টারনেট পাচ্ছি না।"


def defender(_p: dict, _yes: bool):
    """Windows Security (Defender) status — read only"""
    import win32com.client
    wmi = win32com.client.GetObject("winmgmts:\\\\.\\root\\Microsoft\\Windows\\Defender")
    st = list(wmi.ExecQuery("SELECT AntivirusEnabled, RealTimeProtectionEnabled, AntivirusSignatureAge, QuickScanAge FROM MSFT_MpComputerStatus"))
    if not st:
        return "failed", {}, "Windows Security-এর তথ্য পাইনি (অন্য অ্যান্টিভাইরাস চালু থাকতে পারে)।"
    s = st[0]
    on, rt = bool(s.AntivirusEnabled), bool(s.RealTimeProtectionEnabled)
    age, scan = int(s.AntivirusSignatureAge or 0), int(s.QuickScanAge or 0)
    ok = on and rt and age <= 3
    text = ("PC সুরক্ষিত ✅ " if ok else "সতর্কতা: ") + f"অ্যান্টিভাইরাস {'চালু' if on else 'বন্ধ'}, রিয়েল-টাইম সুরক্ষা {'চালু' if rt else 'বন্ধ'}, ভাইরাস-তালিকা {age} দিন পুরনো, শেষ স্ক্যান {scan} দিন আগে।"
    return "done", {"av": on, "realtime": rt, "sig_age": age, "scan_age": scan}, text
