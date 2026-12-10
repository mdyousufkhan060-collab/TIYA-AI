"""Print one of his documents (Dec 10 2026) — only with his YES; only documents (programs refused by safe_to_open)."""
from __future__ import annotations

import os

from .security import Refused, safe_to_open

PRINT_EXT = {".pdf", ".docx", ".doc", ".xlsx", ".xls", ".txt", ".jpg", ".jpeg", ".png"}


def print_file(p: dict, yes: bool, roots=None):
    full = safe_to_open(str(p.get("path") or ""), roots)
    if os.path.splitext(full)[1].lower() not in PRINT_EXT:
        raise Refused("শুধু PDF, Word, Excel, ছবি বা লেখার ফাইল প্রিন্ট করা যায়।")
    if not os.path.isfile(full):
        return "failed", {}, "ফাইলটা পাইনি।"
    if not yes:
        return "failed", {"needs_yes": True}, f'"{os.path.basename(full)}" প্রিন্ট করব? "হ্যাঁ" বললে দেব।'
    os.startfile(full, "print")  # noqa: Windows' own print for this document
    return "done", {}, f"প্রিন্টে পাঠিয়েছি: {os.path.basename(full)}"
