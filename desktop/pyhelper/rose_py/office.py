"""Word and Excel straight from the inside (COM, Dec 9 2026). A new document only — his old files are never overwritten."""
from __future__ import annotations

import os

from .security import Refused, safe_path, user_roots


def _save_path(name: str, ext: str) -> str | None:
    name = "".join(ch for ch in str(name or "") if ch not in '<>:"/\\|?*').strip()[:80]
    if not name:
        return None
    docs = os.path.join(os.environ.get("USERPROFILE") or os.path.expanduser("~"), "Documents")
    full = safe_path(os.path.join(docs, name + ext), user_roots())
    if os.path.exists(full):
        raise Refused("ওই নামে ফাইল আগে থেকেই আছে — অন্য নাম বলুন (পুরনো ফাইল ROSE বদলায় না)।")
    return full


def word_write(p: dict, _yes: bool):
    import win32com.client
    text = str(p.get("text") or "")
    if not text.strip():
        raise Refused("কী লিখব, বলুন।")
    path = _save_path(str(p.get("save_as") or ""), ".docx")
    word = win32com.client.Dispatch("Word.Application")
    word.Visible = True
    doc = word.Documents.Add()
    doc.Content.Text = text
    if path:
        doc.SaveAs2(path, FileFormat=16)
    return "done", {"path": path}, f"Word-এ লিখেছি{' এবং সেভ করেছি: ' + os.path.basename(path) if path else ''}।"


def excel_write(p: dict, _yes: bool):
    import win32com.client
    rows = [r.split("\t") if "\t" in r else r.split(",") for r in str(p.get("text") or "").splitlines() if r.strip()]
    if not rows:
        raise Refused("কী লিখব, বলুন (প্রতি লাইনে একটা সারি, কমা দিয়ে ঘর)।")
    path = _save_path(str(p.get("save_as") or ""), ".xlsx")
    xl = win32com.client.Dispatch("Excel.Application")
    xl.Visible = True
    wb = xl.Workbooks.Add()
    ws = wb.Worksheets(1)
    for i, r in enumerate(rows[:500], start=1):
        for j, v in enumerate(r[:30], start=1):
            v = v.strip()
            ws.Cells(i, j).Value = ("'" + v) if v[:1] in "=+-@" else v  # a formula from words is never run
    if path:
        wb.SaveAs(path, FileFormat=51)
    return "done", {"path": path}, f"Excel-এ {len(rows)}টা সারি লিখেছি।"
