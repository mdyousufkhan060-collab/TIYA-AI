from rose_py import local_ai
from rose_py.security import ACTIONS


def test_allowed():
    assert "py.local_ai" in ACTIONS


def test_pick_model():
    assert local_ai.pick_model(["nomic-embed-text:latest", "gemma3:4b"]) == "gemma3:4b"
    assert local_ai.pick_model(["mistral:7b", "llama3.2:3b"]) == "llama3.2:3b"
    assert local_ai.pick_model([]) is None


def test_no_ollama():
    st, res, _ = local_ai.chat({"text": "hi"}, False)
    assert st == "failed" and res.get("ollama_off")


def test_fixed_address():
    assert local_ai.BASE == "http://127.0.0.1:11434"
