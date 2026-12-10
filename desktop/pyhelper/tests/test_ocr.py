import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from rose_py import screen  # noqa: E402
from rose_py.security import ACTIONS, Gate, Refused  # noqa: E402

LINE = [("File", (10, 5, 30, 12)), ("Save", (50, 5, 30, 12)), ("as", (85, 5, 15, 12)), ("PDF", (105, 5, 25, 12))]


class OcrTests(unittest.TestCase):
    def test_exact_word(self):
        sc, box = screen.best_span("save", LINE)
        self.assertEqual(sc, 3)
        self.assertEqual(box, (50, 5, 30, 12))

    def test_phrase_spans_words(self):
        sc, box = screen.best_span("Save as PDF", LINE)
        self.assertEqual(sc, 3)
        self.assertEqual(box, (50, 5, 80, 12))

    def test_missing(self):
        self.assertIsNone(screen.best_span("print", LINE))
        self.assertIsNone(screen.best_span("", LINE))

    def test_allowed_and_bank_blocked(self):
        self.assertIn("py.ocr_find", ACTIONS)
        g = Gate("x" * 40)
        with self.assertRaises(Refused):
            g.check({"token": "x" * 40, "kind": "py.ocr_find", "payload": {"text": "bKash"}})


if __name__ == "__main__":
    unittest.main()
