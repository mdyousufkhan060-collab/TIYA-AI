"""
Screen: take a picture of the screen and READ its words (Windows' own OCR, offline), Dec 10 2026.
Pictures are saved only in his Pictures\\ROSE folder. Bank / password windows in front → refused.
"""
from __future__ import annotations

import asyncio
import os
import time

from .security import Refused, blocked


def _front_title() -> str:
    try:
        import win32gui
        return win32gui.GetWindowText(win32gui.GetForegroundWindow()) or ""
    except Exception:
        return ""


def _folder() -> str:
    d = os.path.join(os.environ.get("USERPROFILE") or os.path.expanduser("~"), "Pictures", "ROSE")
    os.makedirs(d, exist_ok=True)
    return d


def _grab() -> str:
    if blocked(_front_title()):
        raise Refused("সামনে ব্যাংক বা পাসওয়ার্ডের জানালা খোলা — এর ছবি ROSE নেয় না।")
    import mss
    import mss.tools
    path = os.path.join(_folder(), time.strftime("screen-%Y%m%d-%H%M%S.png"))
    with mss.mss() as s:
        shot = s.grab(s.monitors[1])
        mss.tools.to_png(shot.rgb, shot.size, output=path)
    return path


def screenshot(_p: dict, _yes: bool):
    path = _grab()
    return "done", {"path": path}, f"স্ক্রিনের ছবি রেখেছি: Pictures\\ROSE\\{os.path.basename(path)}"


async def _ocr(path: str) -> tuple[str, str]:
    from winrt.windows.globalization import Language
    from winrt.windows.graphics.imaging import BitmapDecoder
    from winrt.windows.media.ocr import OcrEngine
    from winrt.windows.storage import FileAccessMode, StorageFile
    f = await StorageFile.get_file_from_path_async(path)
    stream = await f.open_async(FileAccessMode.READ)
    bmp = await (await BitmapDecoder.create_async(stream)).get_software_bitmap_async()
    eng = None
    for tag in ("bn-BD", "bn-IN", "bn"):  # Bangla when its Windows language pack is installed
        try:
            if OcrEngine.is_language_supported(Language(tag)):
                eng = OcrEngine.try_create_from_language(Language(tag)); lang = tag; break
        except Exception:
            pass
    if eng is None:
        eng = OcrEngine.try_create_from_user_profile_languages(); lang = "user"
    if eng is None:
        raise Refused("এই PC-তে লেখা পড়ার (OCR) ভাষা নেই।")
    res = await eng.recognize_async(bmp)
    return "\n".join(l.text for l in res.lines), lang


def read_screen(_p: dict, _yes: bool):
    path = _grab()
    try:
        text, lang = asyncio.run(_ocr(path))
    finally:
        try:
            os.remove(path)  # the helper's OWN temporary picture only (never his files)
        except OSError:
            pass
    text = text.strip()[:6000]
    if not text:
        return "failed", {}, "স্ক্রিনে পড়ার মতো লেখা পাইনি।"
    note = "" if lang.startswith("bn") else " (বাংলা পড়তে Windows-এ Bangla ভাষা যোগ করতে হবে)"
    return "done", {"text": text, "lang": lang}, f"স্ক্রিনের লেখা পড়েছি{note}।"
