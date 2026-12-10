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


# 🔒 Dec 10 2026 (owner: "পিসি আরো শক্তিশালী… খরচ কমাও", free = premium): FIND WORDS ON SCREEN for free.
# Windows' own OCR gives every word with its box; the place of a word he named is found here, offline, with no AI
# and no key. ROSE then clicks it with ROSE.exe's click_xy (this helper itself presses nothing). Hybrid idea from
# Microsoft UFO2 (names + picture). Read-only; bank / password windows are refused in _grab().
def norm(s: str) -> str:
    return " ".join(str(s or "").lower().replace("…", " ").replace("...", " ").split())


def best_span(want: str, words: list[tuple[str, tuple[float, float, float, float]]]):
    """words: [(text, (x, y, w, h))] of one line. Returns (score, box) of the shortest run of words that holds
    `want` (3 = the same words, 2 = starts with them, 1 = holds them), or None."""
    w = norm(want)
    if not w:
        return None
    best = None
    for i in range(len(words)):
        acc = ""
        for j in range(i, min(len(words), i + 8)):
            acc = norm(acc + " " + words[j][0])
            if w in acc:
                sc = 3 if acc == w else 2 if acc.startswith(w) else 1
                xs = [words[k][1] for k in range(i, j + 1)]
                x0, y0 = min(b[0] for b in xs), min(b[1] for b in xs)
                x1, y1 = max(b[0] + b[2] for b in xs), max(b[1] + b[3] for b in xs)
                cand = (sc, -(j - i), (x0, y0, x1 - x0, y1 - y0))
                if best is None or cand[:2] > best[:2]:
                    best = cand
                break
    return (best[0], best[2]) if best else None


async def _ocr_words(path: str):
    from winrt.windows.graphics.imaging import BitmapDecoder
    from winrt.windows.media.ocr import OcrEngine
    from winrt.windows.storage import FileAccessMode, StorageFile
    f = await StorageFile.get_file_from_path_async(path)
    stream = await f.open_async(FileAccessMode.READ)
    bmp = await (await BitmapDecoder.create_async(stream)).get_software_bitmap_async()
    eng = OcrEngine.try_create_from_user_profile_languages()
    if eng is None:
        raise Refused("এই PC-তে লেখা পড়ার (OCR) ভাষা নেই।")
    res = await eng.recognize_async(bmp)
    out = []
    for ln in res.lines:
        out.append([(w.text, (w.bounding_rect.x, w.bounding_rect.y, w.bounding_rect.width, w.bounding_rect.height)) for w in ln.words])
    return out


def find_text(p: dict, _yes: bool):
    want = str(p.get("text") or "").strip()[:120]
    if not want:
        raise Refused("কোন লেখাটা খুঁজব, বলুন।")
    if blocked(want):
        raise Refused("এই লেখায় ROSE হাত দেয় না।")
    import mss
    with mss.mss() as s:
        mon = s.monitors[1]
    path = _grab()
    try:
        lines = asyncio.run(_ocr_words(path))
    finally:
        try:
            os.remove(path)
        except OSError:
            pass
    hits = []
    for ln in lines:
        b = best_span(want, ln)
        if b:
            hits.append(b)
    if not hits:
        return "failed", {}, f'স্ক্রিনে "{want[:50]}" লেখা পাইনি।'
    hits.sort(key=lambda h: -h[0])
    sc, (x, y, w, h) = hits[0]
    cx, cy = int(mon["left"] + x + w / 2), int(mon["top"] + y + h / 2)
    return "done", {"x": cx, "y": cy, "score": sc, "count": len(hits)}, f'"{want[:50]}" পেয়েছি ({len(hits)} জায়গায়)।'
