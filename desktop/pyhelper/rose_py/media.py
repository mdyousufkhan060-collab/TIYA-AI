"""
Any player on the PC (YouTube in any browser, Spotify, VLC, Windows Media Player …) through Windows' own media
controls (Dec 9 2026): what is playing now, play / pause, next, previous. Read and press only — nothing else.
"""
from __future__ import annotations

import asyncio

from .security import Refused


async def _session():
    from winrt.windows.media.control import GlobalSystemMediaTransportControlsSessionManager as M
    mgr = await M.request_async()
    return mgr.get_current_session()


async def _run(action: str):
    s = await _session()
    if s is None:
        return "failed", {}, "এখন PC-তে কোনো গান বা ভিডিও চলছে না।"
    if action == "now":
        info = await s.try_get_media_properties_async()
        title, artist = (info.title or "").strip(), (info.artist or "").strip()
        app = (s.source_app_user_model_id or "").split("!")[0].split(".")[-1]
        return "done", {"title": title, "artist": artist, "app": app}, f"এখন চলছে: {title}{' — ' + artist if artist else ''} ({app})"
    ok = await {"playpause": s.try_toggle_play_pause_async, "next": s.try_skip_next_async, "prev": s.try_skip_previous_async}[action]()
    return ("done", {}, {"playpause": "চালু/থামানো করেছি।", "next": "পরেরটায় গেছি।", "prev": "আগেরটায় গেছি।"}[action]) if ok else ("failed", {}, "প্লেয়ার কথা শোনেনি।")


def control(p: dict, _yes: bool):
    action = str(p.get("action") or "now").lower()
    if action not in ("now", "playpause", "next", "prev"):
        raise Refused("এখন কী চলছে / থামাও / পরেরটা / আগেরটা — এর একটা বলুন।")
    return asyncio.run(_run(action))
