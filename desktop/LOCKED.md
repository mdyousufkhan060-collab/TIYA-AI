
## 🔒 Dec 9 2026 23:00 — ROSE 1.8.0: sealed Python helper (owner: "প্রত্যেকটা জায়গায় সিকিউরিটি থাকবে")
- desktop/pyhelper: rose_py (security gate, audit hash chain, system, files [no delete], browser [ROSE's own Chrome profile, no downloads], apps [UIA by name, danger buttons need YES], office [new files only]). Tests in pyhelper/tests run in CI.
- src-tauri/src/pyhelper.rs: "py.*" jobs; SEAL (manifest hash baked at build + every file + no extra files), pipes only, random token, python -I, near-empty env, no window, below-normal priority.
- CI rose-windows.yml: unit tests, pip-audit --strict, PSF-signed embeddable Python 3.12.8, exact package versions, manifest + seal, a real start test.
