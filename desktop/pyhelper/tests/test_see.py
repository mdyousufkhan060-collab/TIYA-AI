import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from rose_py import see  # noqa: E402
from rose_py.security import ACTIONS, Gate, Refused  # noqa: E402


class SeeTests(unittest.TestCase):
    def test_score(self):
        self.assertEqual(see.score("Save", "save"), 3)
        self.assertEqual(see.score("Save", "Save as PDF"), 2)
        self.assertEqual(see.score("pdf", "Save as PDF"), 1)
        self.assertEqual(see.score("print", "Save"), 0)
        self.assertEqual(see.score("", "Save"), 0)

    def test_pick_best(self):
        items = [("Save as PDF", 1), ("Save", 2), ("Saved", 3)]
        self.assertEqual(see.pick("save", items), 2)
        self.assertEqual(see.pick("pdf", items), 1)
        self.assertIsNone(see.pick("print", items))

    def test_state_word(self):
        self.assertEqual(see.state_word("CheckBox", 1, None, False, True), "ON")
        self.assertEqual(see.state_word("CheckBox", 0, None, False, False), "OFF greyed")
        self.assertEqual(see.state_word("ComboBox", None, 1, False, True), "open")
        self.assertEqual(see.state_word("ListItem", None, None, True, True), "chosen")

    def test_actions_allowed(self):
        for k in ("py.ui_find", "py.ui_menu", "py.ui_set", "py.ui_state", "py.ui_wait"):
            self.assertIn(k, ACTIONS)

    def test_gate_blocks_bank_name(self):
        g = Gate("x" * 40)
        with self.assertRaises(Refused):
            g.check({"token": "x" * 40, "kind": "py.ui_set", "payload": {"name": "bKash PIN", "to": "1234"}})

    def test_empty_name_refused(self):
        with self.assertRaises(Refused):
            see.find({}, False)
        with self.assertRaises(Refused):
            see.set_({"to": "on"}, False)


if __name__ == "__main__":
    unittest.main()


def test_map_lines_groups_and_dedupes():
    from rose_py.see import map_lines
    rows = [("Button", "Save", ""), ("Edit", "Name", ""), ("Button", "save", ""), ("CheckBox", "Dark mode", "ON"), ("Pane", "x", "")]
    out = map_lines(rows)
    assert out[0] == "Button: Save"
    assert out[1] == "Edit: Name"
    assert out[2] == "CheckBox: Dark mode (ON)"
    assert out[3] == "Pane: x"


def test_map_lines_limit():
    from rose_py.see import map_lines
    rows = [("Button", f"b{i}", "") for i in range(300)]
    assert map_lines(rows, limit=10)[0].count("·") == 9


def test_press_way_never_uses_mouse():
    from rose_py.see import press_way
    for k in ("Button", "Hyperlink", "CheckBox", "RadioButton", "ListItem", "MenuItem", "TreeItem", "TabItem", "Image"):
        ways = press_way(k)
        assert ways and not any("click" in w or "mouse" in w for w in ways)
    assert press_way("CheckBox") == ["toggle"]


def test_press_needs_yes_for_danger():
    from rose_py.security import danger
    assert danger("Send") and danger("Delete")
