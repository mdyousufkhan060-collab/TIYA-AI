"""
Tidy his Downloads folder into sub-folders by kind (Dec 10 2026). NOTHING is deleted or overwritten.
First call (no YES) only shows the plan; the moves happen only with his YES from the server. Programs/scripts are
left exactly where they are. A name clash gets " (2)", never a replace.
"""
from __future__ import annotations

import os
import shutil

from .security import RUN_EXT, Refused, blocked

KINDS = {
    "Pictures": {".jpg", ".jpeg", ".png", ".gif", ".webp", ".heic", ".bmp", ".svg"},
    "Videos": {".mp4", ".mkv", ".mov", ".avi", ".webm"},
    "Music": {".mp3", ".wav", ".m4a", ".aac", ".ogg", ".flac"},
    "Documents": {".pdf", ".docx", ".doc", ".xlsx", ".xls", ".csv", ".pptx", ".ppt", ".txt", ".md"},
    "Archives": {".zip", ".rar", ".7z"},
}


def _downloads() -> str:
    return os.path.join(os.environ.get("USERPROFILE") or os.path.expanduser("~"), "Downloads")


def _plan(root: str):
    plan = []
    for f in sorted(os.listdir(root)):
        src = os.path.join(root, f)
        if not os.path.isfile(src) or blocked(f) or f.startswith("."):
            continue
        ext = os.path.splitext(f)[1].lower()
        if ext in RUN_EXT:
            continue
        for kind, exts in KINDS.items():
            if ext in exts:
                plan.append((src, os.path.join(root, kind)))
                break
    return plan


def _free(dest_dir: str, name: str) -> str:
    base, ext = os.path.splitext(name)
    cand, n = os.path.join(dest_dir, name), 2
    while os.path.exists(cand):
        cand = os.path.join(dest_dir, f"{base} ({n}){ext}"); n += 1
    return cand


def tidy(p: dict, yes: bool, root: str | None = None):
    root = root or _downloads()
    if not os.path.isdir(root):
        raise Refused("Downloads ফোল্ডার পাইনি।")
    plan = _plan(root)
    if not plan:
        return "done", {"moved": 0}, "Downloads আগে থেকেই গোছানো।"
    count = {}
    for _src, d in plan:
        k = os.path.basename(d); count[k] = count.get(k, 0) + 1
    summary = ", ".join(f"{k} {v}টা" for k, v in count.items())
    if not yes:
        return "failed", {"needs_yes": True, "plan": count}, f"Downloads গোছানোর পরিকল্পনা: {summary}। কিছু মোছা হবে না। 'হ্যাঁ' বললে সরাব।"
    moved = 0
    for src, d in plan:
        os.makedirs(d, exist_ok=True)
        shutil.move(src, _free(d, os.path.basename(src)))
        moved += 1
    return "done", {"moved": moved, "plan": count}, f"Downloads গুছিয়েছি: {summary}। কিছু মোছা হয়নি।"
