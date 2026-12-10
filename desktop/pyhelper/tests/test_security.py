import io
import json
import os
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from rose_py import audit, security  # noqa: E402
from rose_py.security import Gate, Refused  # noqa: E402

TOK = "x" * 40
ROOTS = ["C:\\Users\\Yousuf\\Documents", "D:\\"]


class GateTests(unittest.TestCase):
    def setUp(self):
        self.t = [0.0]
        self.g = Gate(TOK, now=lambda: self.t[0])

    def test_wrong_token(self):
        with self.assertRaises(Refused):
            self.g.check({"token": "y" * 40, "kind": "py.ping"})

    def test_unknown_action(self):
        for k in ("py.delete_file", "py.shell", "os.system", "", "py.exec"):
            with self.assertRaises(Refused):
                self.g.check({"token": TOK, "kind": k})

    def test_ok(self):
        self.assertEqual(self.g.check({"token": TOK, "kind": "py.ping", "payload": {}})[0], "py.ping")

    def test_blocked_words(self):
        with self.assertRaises(Refused):
            self.g.check({"token": TOK, "kind": "py.open_url", "payload": {"url": "https://www.bkash.com"}})

    def test_sizes_and_nesting(self):
        with self.assertRaises(Refused):
            self.g.check({"token": TOK, "kind": "py.yt_play", "payload": {"id": "a" * 400}})
        with self.assertRaises(Refused):
            self.g.check({"token": TOK, "kind": "py.yt_play", "payload": {"id": {"$x": 1}}})

    def test_rate_limit(self):
        for _ in range(40):
            self.g.check({"token": TOK, "kind": "py.ping"})
        with self.assertRaises(Refused):
            self.g.check({"token": TOK, "kind": "py.ping"})
        self.t[0] = 11
        self.g.check({"token": TOK, "kind": "py.ping"})

    def test_short_token_refused(self):
        with self.assertRaises(RuntimeError):
            Gate("short")


class PathTests(unittest.TestCase):
    def test_programs_never_opened(self):
        for f in ("song.mp3.exe", "a.bat", "x.ps1", "run.vbs", "setup.msi", "short.lnk", "m.docm", "noext"):
            with self.assertRaises(Refused):
                security.safe_to_open("D:\\Music\\" + f, ROOTS)

    def test_documents_open(self):
        self.assertTrue(security.safe_to_open("D:\\Music\\song.mp3", ROOTS).endswith("song.mp3"))
        security.safe_to_open("C:\\Users\\Yousuf\\Documents\\cv.pdf", ROOTS)

    def test_system_folders(self):
        for p in ("C:\\Windows\\System32\\x.txt", "C:\\Program Files\\a.txt", "C:\\Users\\Yousuf\\AppData\\Roaming\\a.txt",
                  "D:\\Microsoft\\Windows\\Start Menu\\Programs\\Startup\\a.txt", "\\\\server\\share\\a.txt", "E:\\a.txt"):
            with self.assertRaises(Refused):
                security.safe_path(p, ROOTS)


class UrlTests(unittest.TestCase):
    def test_bad(self):
        for u in ("http://youtube.com", "file:///C:/a", "javascript:alert(1)", "https://127.0.0.1/", "https://192.168.0.1/",
                  "https://localhost/", "https://user:pw@site.com/", "https://site.com/setup.exe", "https://x.local/",
                  "data:text/html,hi", "https://www.dutchbanglabank.com/"):
            with self.assertRaises(Refused):
                security.safe_url(u)

    def test_good(self):
        security.safe_url("https://www.youtube.com/watch?v=XmpVRgCUrzc")
        security.safe_url("https://myrosebd.com/")

    def test_yt_id(self):
        security.yt_id("XmpVRgCUrzc")
        for v in ("", "abc", "XmpVRgCUrzc&list=1", "<script>aaaa"):
            with self.assertRaises(Refused):
                security.yt_id(v)


class DocTests(unittest.TestCase):
    def test_read_only_types(self):
        from rose_py import docs
        for f in ("a.docm", "b.xlsm", "c.exe", "d.ps1", "e.pptx"):
            with self.assertRaises(Refused):
                docs.check("D:\\Work\\" + f, ROOTS)
        self.assertTrue(docs.check("D:\\Work\\sales.xlsx", ROOTS).endswith("sales.xlsx"))
        with self.assertRaises(Refused):
            docs.check("C:\\Windows\\a.txt", ROOTS)

    def test_new_actions_known(self):
        g = Gate(TOK)
        for k in ("py.top", "py.media", "py.window", "py.read_file", "py.web_read", "py.health", "py.defender"):
            self.assertEqual(g.check({"token": TOK, "kind": k})[0], k)


class TidyPrintTests(unittest.TestCase):
    def test_tidy_needs_yes_and_never_deletes(self):
        from rose_py import tidy
        with tempfile.TemporaryDirectory() as d:
            for f in ("a.jpg", "b.pdf", "c.exe", "a.mp3", "x.zip"):
                open(os.path.join(d, f), "w").write("1")
            os.makedirs(os.path.join(d, "Pictures")); open(os.path.join(d, "Pictures", "a.jpg"), "w").write("old")
            st, res, _ = tidy.tidy({}, False, d)
            self.assertEqual(st, "failed"); self.assertTrue(res["needs_yes"])
            self.assertEqual(len(os.listdir(d)), 6)  # nothing moved without YES
            st, res, _ = tidy.tidy({}, True, d)
            self.assertEqual(res["moved"], 4)
            self.assertTrue(os.path.exists(os.path.join(d, "c.exe")))  # programs stay
            self.assertEqual(sorted(os.listdir(os.path.join(d, "Pictures"))), ["a (2).jpg", "a.jpg"])  # no overwrite
            self.assertEqual(open(os.path.join(d, "Pictures", "a.jpg")).read(), "old")

    def test_print_needs_yes_and_documents_only(self):
        from rose_py import printer
        with self.assertRaises(Refused):
            printer.print_file({"path": "D:\\a\\setup.exe"}, True, ROOTS)
        with self.assertRaises(Refused):
            printer.print_file({"path": "D:\\a\\song.mp3"}, True, ROOTS)


class ServeTests(unittest.TestCase):
    def test_serve_and_audit_chain(self):
        from rose_py import main
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, "audit.log")
            reqs = [{"id": 1, "token": TOK, "kind": "py.ping"}, {"id": 2, "token": "bad" * 20, "kind": "py.ping"},
                    {"id": 3, "token": TOK, "kind": "py.shell"}]
            out = io.StringIO()
            main.serve(io.StringIO("\n".join(json.dumps(r) for r in reqs) + "\nnot json\n"), out, TOK, audit.Audit(path))
            ans = [json.loads(x) for x in out.getvalue().splitlines()]
            self.assertEqual([a["status"] for a in ans], ["done", "failed", "failed", "failed"])
            self.assertTrue(ans[1]["result"].get("refused"))
            self.assertTrue(audit.verify(path))
            lines = open(path, encoding="utf-8").read().splitlines()
            rec = json.loads(lines[1]); rec["status"] = "done"; lines[1] = json.dumps(rec, ensure_ascii=False)
            open(path, "w", encoding="utf-8").write("\n".join(lines) + "\n")
            self.assertFalse(audit.verify(path))  # a changed line is caught


if __name__ == "__main__":
    unittest.main()
