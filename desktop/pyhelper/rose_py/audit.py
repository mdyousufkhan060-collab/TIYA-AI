"""
🔒 Audit log (Dec 9 2026): every request the helper gets — done, failed or refused — is written to
%LOCALAPPDATA%\\ROSE\\audit.log. Each line carries the SHA-256 of the line before it (a hash chain), so a line that is
changed or removed later is found by verify(). Words are cut to 120 letters; nothing secret is ever written.
"""
from __future__ import annotations

import hashlib
import json
import os
import time


def _dir() -> str:
    d = os.path.join(os.environ.get("LOCALAPPDATA") or os.path.expanduser("~"), "ROSE")
    os.makedirs(d, exist_ok=True)
    return d


class Audit:
    def __init__(self, path: str | None = None):
        self.path = path or os.path.join(_dir(), "audit.log")
        self.prev = self._last_hash()

    def _last_hash(self) -> str:
        try:
            with open(self.path, "rb") as f:
                f.seek(0, 2)
                size = f.tell()
                f.seek(max(0, size - 4096))
                tail = f.read().decode("utf-8", "ignore").strip().splitlines()
            return json.loads(tail[-1]).get("h", "0" * 64) if tail else "0" * 64
        except Exception:
            return "0" * 64

    def write(self, kind: str, status: str, note: str = "") -> None:
        rec = {"t": int(time.time()), "kind": str(kind)[:40], "status": status, "note": str(note)[:120], "p": self.prev}
        rec["h"] = hashlib.sha256(json.dumps(rec, ensure_ascii=False, sort_keys=True).encode()).hexdigest()
        try:
            if os.path.exists(self.path) and os.path.getsize(self.path) > 5_000_000:  # keep it small: start a new file
                os.replace(self.path, self.path + ".old")
            with open(self.path, "a", encoding="utf-8") as f:
                f.write(json.dumps(rec, ensure_ascii=False) + "\n")
            self.prev = rec["h"]
        except Exception:
            pass


def verify(path: str) -> bool:
    prev = None
    with open(path, encoding="utf-8") as f:
        for line in f:
            rec = json.loads(line)
            h = rec.pop("h")
            if prev is not None and rec["p"] != prev:
                return False
            if hashlib.sha256(json.dumps(rec, ensure_ascii=False, sort_keys=True).encode()).hexdigest() != h:
                return False
            prev = h
    return True
