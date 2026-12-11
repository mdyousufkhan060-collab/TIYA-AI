"""
🔒 Dec 11 2026 (owner MD YOUSUF KHAN: "কোন বাটন অতিরিক্ত দেওয়ার দরকার নাই যেন কাজ করে"): ROSE's offline brain.
When Gemini/Groq cannot answer (no internet, quota), ROSE asks the Ollama that he installed on this PC.
Talks ONLY to the fixed address 127.0.0.1:11434 (never a URL from the request), text only, nothing is run or saved.
"""
from __future__ import annotations

import json
import urllib.request

BASE = "http://127.0.0.1:11434"
PREFER = ("gemma3", "gemma", "llama3", "qwen", "mistral", "phi")


def _get(path: str, timeout: float):
    with urllib.request.urlopen(BASE + path, timeout=timeout) as r:  # noqa: S310 (fixed local address)
        return json.loads(r.read().decode("utf-8"))


def pick_model(names: list[str]) -> str | None:
    names = [n for n in names if n and "embed" not in n.lower()]
    for p in PREFER:
        for n in names:
            if n.lower().startswith(p):
                return n
    return names[0] if names else None


def chat(p: dict, _yes: bool):
    text = str(p.get("text") or "").strip()
    if not text:
        return "failed", {}, "কী জানতে চান বলুন।"
    try:
        tags = _get("/api/tags", 2)
    except Exception:
        return "failed", {"ollama_off": True}, "এই পিসিতে Ollama চালু নেই।"
    model = pick_model([m.get("name", "") for m in tags.get("models", [])])
    if not model:
        return "failed", {"ollama_off": True}, "Ollama-তে কোনো মডেল নামানো নেই।"
    body = json.dumps({"model": model, "prompt": text, "stream": False, "options": {"num_predict": 600}}).encode("utf-8")
    req = urllib.request.Request(BASE + "/api/generate", data=body, headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=90) as r:  # noqa: S310
            out = json.loads(r.read().decode("utf-8"))
    except Exception:
        return "failed", {}, "অফলাইন AI উত্তর দিতে পারেনি।"
    said = str(out.get("response") or "").strip()
    return ("done", {"model": model}, said) if said else ("failed", {}, "অফলাইন AI কোনো উত্তর দেয়নি।")
