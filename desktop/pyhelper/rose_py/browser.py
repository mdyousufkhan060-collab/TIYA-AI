"""
🔒 ROSE's own Chrome window for YouTube and websites (Dec 9 2026, owner: "গান ছাড়ে না, বদলায় না").
Playwright drives the Chrome that is already installed, with ROSE's OWN profile (%LOCALAPPDATA%\\ROSE\\chrome-profile) —
never his personal profile, so his passwords and sign-ins are never touched. Talks to Chrome over a private pipe (no
debug port is opened). Downloads are switched off. Only fixed scripts run in the page (play / pause / title) — his words
are never run as code. The song really playing is CHECKED (video not paused, time moving) before ROSE says done.
"""
from __future__ import annotations

import os
import time

from .security import Refused, safe_url, yt_id

_pw = None
_ctx = None
_page = None
_played: list[str] = []


def _profile() -> str:
    d = os.path.join(os.environ.get("LOCALAPPDATA") or os.path.expanduser("~"), "ROSE", "chrome-profile")
    os.makedirs(d, exist_ok=True)
    return d


def _get_page():
    global _pw, _ctx, _page
    if _page is not None and not _page.is_closed():
        return _page
    if _ctx is None:
        from playwright.sync_api import sync_playwright
        _pw = sync_playwright().start()
        _ctx = _pw.chromium.launch_persistent_context(
            _profile(), channel="chrome", headless=False, accept_downloads=False, no_viewport=True,
            args=["--autoplay-policy=no-user-gesture-required", "--disable-features=Translate", "--start-maximized"],
            ignore_default_args=["--enable-automation"],
        )
        _ctx.on("page", lambda pg: None)
    pages = [pg for pg in _ctx.pages if not pg.is_closed()]
    _page = pages[0] if pages else _ctx.new_page()
    return _page


def _front(page):
    try:
        page.bring_to_front()
    except Exception:
        pass


_STATE_JS = """() => { const v = document.querySelector('video'); const t = document.title;
  const ad = !!document.querySelector('.ad-showing');
  return v ? {paused: v.paused, time: v.currentTime, title: t, ad} : {paused: true, time: 0, title: t, ad}; }"""


def _skip_ads(page, wait: float = 0) -> None:
    end = time.monotonic() + wait
    while True:
        try:
            btn = page.query_selector(".ytp-skip-ad-button, .ytp-ad-skip-button, .ytp-ad-skip-button-modern")
            if btn and btn.is_visible():
                btn.click()
            st = page.evaluate(_STATE_JS)
            if not st.get("ad"):
                return
        except Exception:
            return
        if time.monotonic() > end:
            return
        time.sleep(0.3)


def _playing(page, secs: float = 8) -> dict | None:
    """True only when the video really plays: not paused and its time moves"""
    end = time.monotonic() + secs
    last = None
    while time.monotonic() < end:
        try:
            st = page.evaluate(_STATE_JS)
        except Exception:
            st = None
        if st and not st["paused"] and last is not None and st["time"] > last["time"]:
            return st
        if st and st["paused"] and not st.get("ad"):
            try:
                page.evaluate("() => { const v = document.querySelector('video'); if (v) v.play(); }")
            except Exception:
                pass
        last = st
        time.sleep(0.35)  # Dec 10 2026: check twice as often, the song is reported playing sooner
    return None


def _clean_title(t: str) -> str:
    return (t or "").replace(" - YouTube", "").strip()[:100]


def yt_play(p: dict, _yes: bool):
    vid = yt_id(str(p.get("id") or ""))
    page = _get_page()
    page.goto(f"https://www.youtube.com/watch?v={vid}", wait_until="domcontentloaded", timeout=25000)
    _front(page)
    _skip_ads(page, 12)
    st = _playing(page)
    if not st:
        return "failed", {}, "ভিডিওটা খুলেছি, কিন্তু চলছে না।"
    _played.append(vid)
    return "done", {"title": _clean_title(st["title"])}, f"চলছে: {_clean_title(st['title'])}"


def yt_next(_p: dict, _yes: bool):
    page = _get_page()
    if "youtube.com/watch" not in page.url:
        return "failed", {}, "এখন YouTube-এ কোনো গান চলছে না।"
    before = _clean_title(page.title())
    _front(page)
    try:
        page.keyboard.press("Shift+N")
    except Exception:
        pass
    for _ in range(20):
        time.sleep(0.5)
        if _clean_title(page.title()) not in ("", before):
            break
    else:  # Shift+N did nothing (playlist end etc.): the first "Up next" video
        link = page.query_selector("ytd-compact-video-renderer a#thumbnail, ytd-watch-next-secondary-results-renderer a#thumbnail")
        href = link.get_attribute("href") if link else None
        if not href or not href.startswith("/watch?v="):
            return "failed", {}, "পরের গান খুঁজে পাইনি।"
        page.goto("https://www.youtube.com" + href.split("&")[0], wait_until="domcontentloaded", timeout=25000)
    _skip_ads(page, 12)
    st = _playing(page)
    if not st or _clean_title(st["title"]) == before:
        return "failed", {}, "গানটা বদলাতে পারিনি।"
    return "done", {"title": _clean_title(st["title"])}, f"বদলে দিয়েছি: {_clean_title(st['title'])}"


def yt_pause(_p: dict, _yes: bool):
    page = _get_page()
    page.evaluate("() => { const v = document.querySelector('video'); if (v) v.pause(); }")
    return "done", {}, "থামিয়ে দিয়েছি।"


def yt_resume(_p: dict, _yes: bool):
    page = _get_page()
    page.evaluate("() => { const v = document.querySelector('video'); if (v) v.play(); }")
    return ("done", {}, "আবার চালিয়ে দিয়েছি।") if _playing(page, 5) else ("failed", {}, "চালু হলো না।")


def yt_state(_p: dict, _yes: bool):
    if _page is None or _page.is_closed():
        return "done", {"open": False}, "ROSE-এর YouTube খোলা নেই।"
    _skip_ads(_page)
    st = _page.evaluate(_STATE_JS)
    return "done", {"open": True, "paused": st["paused"], "title": _clean_title(st["title"])}, _clean_title(st["title"])


def open_url(p: dict, _yes: bool):
    url = safe_url(str(p.get("url") or ""))
    page = _get_page()
    page.goto(url, wait_until="domcontentloaded", timeout=25000)
    _front(page)
    return "done", {"title": page.title()[:100]}, f"খুলেছি: {page.title()[:60]}"


def web_read(p: dict, _yes: bool):
    """the words of one web page, so ROSE can answer from it (a separate tab, closed after; no scripts of his run)"""
    url = safe_url(str(p.get("url") or ""))
    _get_page()
    pg = _ctx.new_page()
    try:
        pg.goto(url, wait_until="domcontentloaded", timeout=25000)
        text = pg.inner_text("body")[:6000]
        title = pg.title()[:100]
    finally:
        pg.close()
    return "done", {"title": title, "text": text}, f"পড়েছি: {title}"


def close(_p: dict = None, _yes: bool = False):
    global _pw, _ctx, _page
    try:
        if _ctx is not None:
            _ctx.close()
        if _pw is not None:
            _pw.stop()
    except Exception:
        pass
    _pw = _ctx = _page = None
    return "done", {}, "ROSE-এর Chrome বন্ধ করেছি।"
