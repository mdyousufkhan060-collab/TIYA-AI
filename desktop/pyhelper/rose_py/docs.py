"""
Read his documents so ROSE can answer from them (Dec 9 2026): PDF, Word (.docx), Excel (.xlsx), CSV, TXT, MD.
READ ONLY — the file is never changed. Only his own folders (security.safe_path). Macros are never run
(.docm / .xlsm are refused; openpyxl reads values only).
"""
from __future__ import annotations

import csv
import os

from .security import Refused, safe_path

READ_EXT = {".pdf", ".docx", ".xlsx", ".csv", ".txt", ".md"}
LIMIT = 6000


def check(path: str, roots=None) -> str:
    full = safe_path(path, roots)
    if os.path.splitext(full)[1].lower() not in READ_EXT:
        raise Refused("শুধু PDF, Word, Excel, CSV আর লেখার ফাইল পড়া যায়।")
    return full


def read(p: dict, _yes: bool, roots=None):
    full = check(str(p.get("path") or ""), roots)
    if not os.path.isfile(full):
        return "failed", {}, "ফাইলটা পাইনি।"
    if os.path.getsize(full) > 50_000_000:
        raise Refused("ফাইলটা অনেক বড় (৫০ MB-এর বেশি)।")
    ext = os.path.splitext(full)[1].lower()
    parts: list[str] = []
    if ext == ".pdf":
        from pypdf import PdfReader
        r = PdfReader(full)
        for pg in r.pages[:40]:
            parts.append(pg.extract_text() or "")
            if sum(map(len, parts)) > LIMIT:
                break
    elif ext == ".docx":
        import docx
        d = docx.Document(full)
        parts = [x.text for x in d.paragraphs if x.text.strip()]
        for tb in d.tables[:5]:
            for row in tb.rows[:50]:
                parts.append(" | ".join(c.text.strip() for c in row.cells))
    elif ext == ".xlsx":
        from openpyxl import load_workbook
        wb = load_workbook(full, read_only=True, data_only=True)
        for ws in wb.worksheets[:5]:
            parts.append(f"[{ws.title}]")
            for row in ws.iter_rows(max_row=200, values_only=True):
                if any(v is not None for v in row):
                    parts.append(" | ".join("" if v is None else str(v) for v in row[:20]))
        wb.close()
    elif ext == ".csv":
        with open(full, newline="", encoding="utf-8-sig", errors="replace") as f:
            for i, row in enumerate(csv.reader(f)):
                parts.append(" | ".join(row[:20]))
                if i >= 200:
                    break
    else:
        with open(full, encoding="utf-8", errors="replace") as f:
            parts.append(f.read(LIMIT + 1))
    text = "\n".join(parts).strip()
    if not text:
        return "failed", {}, "ফাইলে পড়ার মতো লেখা পাইনি (ছবি দিয়ে বানানো PDF হতে পারে)।"
    cut = len(text) > LIMIT
    return "done", {"name": os.path.basename(full), "text": text[:LIMIT], "cut": cut}, f"{os.path.basename(full)} পড়েছি।"
