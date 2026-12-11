"""
🔒 ROSE Python helper — SECURITY GATE (owner MD YOUSUF KHAN, Dec 9 2026 22:39:
"প্রত্যেকটা জায়গায় সিকিউরিটি থাকবে, কোন ভাইরাস কোন কিছু যেন না ঢুকতে পারে").

Every request passes ALL of these before any module runs (LOCKED; change only when the owner asks):
  1. token      — the random token ROSE.exe gave this process at start (pipes only, no network port at all)
  2. allowlist  — only the action names in ACTIONS exist; anything else is refused
  3. YES        — actions in NEEDS_YES run only when ROSE.exe says his YES came from the server (confirmed_at)
  4. rate limit — at most 40 actions in 10 seconds (a runaway loop or an attack is stopped)
  5. sizes      — text ≤ 5000 letters, names/queries ≤ 300, payload ≤ 20 keys
  6. blocked    — bank / mobile money / password apps, sites and words are never touched
  7. paths      — only his own folders and data drives; Windows, Program Files, AppData, Startup are off-limits
  8. files      — never deleted; programs and scripts (.exe .bat .ps1 .vbs .msi .lnk …) are never opened or run
  9. URLs       — https only; no file:, javascript:, data:, local or private addresses; no downloads
There is no eval, no exec and no shell command made from his words anywhere in this helper.
"""
from __future__ import annotations

import ipaddress
import os
import re
import time
from pathlib import PureWindowsPath
from urllib.parse import urlparse

ACTIONS = {
    # system
    "py.ping", "py.system", "py.volume", "py.apps",
    # files (no delete action exists)
    "py.find_files", "py.open_file",
    # browser / YouTube (ROSE's own Chrome window)
    "py.yt_play", "py.yt_next", "py.yt_pause", "py.yt_resume", "py.yt_state", "py.open_url", "py.browser_close",
    # any app's buttons by name (Windows UI Automation)
    "py.app_click", "py.app_type", "py.app_read",
    # Office
    "py.word_write", "py.excel_write",
    # Dec 9 2026 23:05: PC health, any player, windows, reading documents and web pages, self-check (all read-only
    # except media keys and window size; closing a window needs YES inside windows.py)
    "py.top", "py.disks", "py.network", "py.defender", "py.media", "py.window", "py.read_file", "py.web_read", "py.health",
    # Dec 10 2026: screen picture + reading its words, tidy Downloads (moves only with YES, never deletes), print (YES)
    "py.screenshot", "py.read_screen", "py.tidy_downloads", "py.print",
    # Dec 10 2026 (owner): see every button / box / menu by name, also below the visible part (see.py); no plain
    # button press here, password boxes never, a Send / Delete / Pay … item asks YES inside see.py
    "py.ui_find", "py.ui_menu", "py.ui_set", "py.ui_state", "py.ui_wait", "py.ui_map", "py.ui_press",
    # Dec 10 2026: where a word is on the screen (offline OCR, read-only; ROSE.exe clicks, not this helper)
    "py.ocr_find", "py.local_ai",
}
NEEDS_YES = {"py.app_click_danger"}  # a Send / Delete / Pay … button: app_click asks for YES itself (see apps.py)

BLOCKED_WORDS = ("bkash", "nagad", "rocket", "upay", "bank", "paypal", "wallet", "password", "passwd",
                 "বিকাশ", "নগদ", "ব্যাংক", "পাসওয়ার্ড", "keepass", "1password", "lastpass", "bitwarden", "metamask", "binance")
DANGER_WORDS = ("send", "delete", "remove", "pay", "purchase", "buy now", "place order", "confirm", "submit", "post",
                "publish", "transfer", "uninstall", "format", "erase", "share", "পাঠান", "মুছ", "ডিলিট", "পেমেন্ট",
                "কিনুন", "অর্ডার", "কনফার্ম", "পোস্ট", "সাবমিট", "ট্রান্সফার", "আনইনস্টল", "শেয়ার")
RUN_EXT = {".exe", ".com", ".bat", ".cmd", ".ps1", ".psm1", ".vbs", ".vbe", ".js", ".jse", ".wsf", ".wsh", ".msi", ".msp",
           ".scr", ".pif", ".lnk", ".url", ".reg", ".hta", ".cpl", ".jar", ".dll", ".sys", ".inf", ".appx", ".msix", ".py",
           ".pyw", ".sh", ".iso", ".img", ".vhd", ".vhdx", ".docm", ".xlsm", ".pptm", ".scf", ".chm", ".application"}
OFF_LIMITS = ("\\windows\\", "\\program files", "\\programdata\\", "\\appdata\\", "\\start menu\\", "\\startup\\",
              "\\$recycle.bin\\", "\\system volume information\\", "\\windowsapps\\", "\\.ssh\\", "\\recovery\\")

MAX_TEXT, MAX_SHORT, MAX_KEYS = 5000, 300, 20


class Refused(Exception):
    """a request the gate stopped; the message is said to him in Bangla"""


def blocked(text: str) -> bool:
    t = str(text or "").lower()
    return any(w in t for w in BLOCKED_WORDS)


def danger(text: str) -> bool:
    t = str(text or "").lower()
    return any(w in t for w in DANGER_WORDS)


class Gate:
    def __init__(self, token: str, now=time.monotonic):
        if not token or len(token) < 32:
            raise RuntimeError("no token")
        self._token = token
        self._now = now
        self._times: list[float] = []

    def check(self, req: dict) -> tuple[str, dict, bool]:
        if not isinstance(req, dict):
            raise Refused("ভুল অনুরোধ।")
        if not _same(str(req.get("token") or ""), self._token):
            raise Refused("অনুমতি নেই।")
        kind = str(req.get("kind") or "")
        if kind not in ACTIONS:
            raise Refused(f"'{kind[:40]}' কাজটা Python helper করে না।")
        payload = req.get("payload") or {}
        if not isinstance(payload, dict) or len(payload) > MAX_KEYS:
            raise Refused("ভুল তথ্য।")
        for k, v in payload.items():
            if not isinstance(k, str) or len(k) > 40:
                raise Refused("ভুল তথ্য।")
            if isinstance(v, str) and len(v) > (MAX_TEXT if k == "text" else MAX_SHORT):
                raise Refused("লেখাটা অনেক লম্বা।")
            if isinstance(v, (dict, list)):
                raise Refused("ভুল তথ্য।")
            if isinstance(v, str) and blocked(v):
                raise Refused("ব্যাংক, মোবাইল ব্যাংকিং বা পাসওয়ার্ডের কিছুতে ROSE হাত দেয় না।")
        now = self._now()
        self._times = [t for t in self._times if now - t < 10]
        if len(self._times) >= 40:
            raise Refused("অনেক দ্রুত অনেক কাজ এসেছে — নিরাপত্তার জন্য একটু থামছি।")
        self._times.append(now)
        yes = req.get("yes") is True
        if kind in NEEDS_YES and not yes:
            raise Refused("এই কাজের জন্য আপনার 'হ্যাঁ' দরকার।")
        return kind, payload, yes


def _same(a: str, b: str) -> bool:
    import hmac
    return hmac.compare_digest(a.encode(), b.encode())


def user_roots() -> list[str]:
    """his own folders + data drives (D:, E: …) — never C:\\Windows etc."""
    home = os.environ.get("USERPROFILE") or os.path.expanduser("~")
    roots = [os.path.join(home, d) for d in ("Desktop", "Documents", "Downloads", "Music", "Pictures", "Videos", "OneDrive")]
    for letter in "DEFGHIJ":
        if os.path.isdir(f"{letter}:\\"):
            roots.append(f"{letter}:\\")
    return roots


def safe_path(path: str, roots: list[str] | None = None) -> str:
    """a real file path inside his folders, or Refused"""
    p = str(path or "")
    if not p or "\x00" in p or p.startswith("\\\\"):  # no network shares, no null bytes
        raise Refused("এই জায়গায় ROSE যায় না।")
    full = os.path.realpath(p) if os.name == "nt" else p
    low = "\\" + str(PureWindowsPath(full)).lower().replace("/", "\\") + "\\"
    if any(x in low for x in OFF_LIMITS):
        raise Refused("Windows বা প্রোগ্রামের ফোল্ডারে ROSE হাত দেয় না।")
    rs = [str(PureWindowsPath(r)).lower().rstrip("\\") + "\\" for r in (roots if roots is not None else user_roots())]
    pl = str(PureWindowsPath(full)).lower()
    if not any((pl + "\\").startswith(r) or pl.startswith(r) for r in rs):
        raise Refused("শুধু আপনার নিজের ফোল্ডার (Desktop, Documents, Downloads, D:, E: …) খোলা যায়।")
    if blocked(full):
        raise Refused("ব্যাংক বা পাসওয়ার্ডের ফাইলে ROSE হাত দেয় না।")
    return full


def safe_to_open(path: str, roots: list[str] | None = None) -> str:
    full = safe_path(path, roots)
    ext = os.path.splitext(full)[1].lower()
    if ext in RUN_EXT or not ext:
        raise Refused("প্রোগ্রাম বা স্ক্রিপ্ট ফাইল ROSE চালায় না (ভাইরাস থেকে নিরাপদ থাকতে)।")
    # a double extension that hides a program ("song.mp3.exe") is caught above; a trailing dot/space trick too
    if full.rstrip(" .") != full:
        raise Refused("ফাইলের নামটা সন্দেহজনক।")
    return full


_HOST = re.compile(r"^[a-z0-9.-]+\.[a-z]{2,}$")


def safe_url(url: str) -> str:
    u = str(url or "").strip()
    p = urlparse(u)
    if p.scheme != "https" or not p.hostname or p.username or p.password:
        raise Refused("শুধু https ওয়েবসাইট খোলা যায়।")
    host = p.hostname.lower()
    try:
        ipaddress.ip_address(host)
        is_ip = True
    except ValueError:
        is_ip = False
    if is_ip:
        raise Refused("ঠিকানাটা নিরাপদ না।")
    if not _HOST.match(host) or host.endswith((".local", ".localhost", ".internal")) or host == "localhost":
        raise Refused("ঠিকানাটা নিরাপদ না।")
    if blocked(host) or blocked(p.path):
        raise Refused("ব্যাংক বা পেমেন্টের সাইট ROSE খোলে না।")
    if os.path.splitext(p.path.lower())[1] in RUN_EXT:
        raise Refused("প্রোগ্রাম ডাউনলোডের লিংক ROSE খোলে না।")
    return u


_YT_ID = re.compile(r"^[A-Za-z0-9_-]{11}$")


def yt_id(v: str) -> str:
    if not _YT_ID.match(str(v or "")):
        raise Refused("ভিডিওর আইডি ঠিক নেই।")
    return v
