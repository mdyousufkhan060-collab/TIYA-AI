import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from rose_py import local_ai  # noqa: E402
from rose_py.security import ACTIONS  # noqa: E402


class LocalAiTests(unittest.TestCase):
    def test_allowed(self):
        self.assertIn("py.local_ai", ACTIONS)

    def test_pick_model(self):
        self.assertEqual(local_ai.pick_model(["nomic-embed-text:latest", "gemma3:4b"]), "gemma3:4b")
        self.assertEqual(local_ai.pick_model(["mistral:7b", "llama3.2:3b"]), "llama3.2:3b")
        self.assertIsNone(local_ai.pick_model([]))

    def test_no_ollama(self):
        st, res, _ = local_ai.chat({"text": "hi"}, False)
        self.assertEqual(st, "failed")
        self.assertTrue(res.get("ollama_off"))

    def test_fixed_address(self):
        self.assertEqual(local_ai.BASE, "http://127.0.0.1:11434")


if __name__ == "__main__":
    unittest.main()
