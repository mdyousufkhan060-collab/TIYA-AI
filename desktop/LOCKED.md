
## 🔒 Dec 9 2026 23:00 — ROSE 1.8.0: sealed Python helper (owner: "প্রত্যেকটা জায়গায় সিকিউরিটি থাকবে")
- desktop/pyhelper: rose_py (security gate, audit hash chain, system, files [no delete], browser [ROSE's own Chrome profile, no downloads], apps [UIA by name, danger buttons need YES], office [new files only]). Tests in pyhelper/tests run in CI.
- src-tauri/src/pyhelper.rs: "py.*" jobs; SEAL (manifest hash baked at build + every file + no extra files), pipes only, random token, python -I, near-empty env, no window, below-normal priority.
- CI rose-windows.yml: unit tests, pip-audit --strict, PSF-signed embeddable Python 3.12.8, exact package versions, manifest + seal, a real start test.

## 🔒 Dec 10 2026 08:40 — ROSE 1.8.1, helper 1.2.0 (owner: "সবকিছু রেডি করে রাখো")
- screen.py: py.screenshot (Pictures\ROSE), py.read_screen (Windows OCR, offline; refuses when a bank/password window is in front; its own temp picture removed).
- tidy.py: py.tidy_downloads — plan first, moves only with YES, never deletes/overwrites, programs stay.
- printer.py: py.print — documents only, YES only.
- Tests: TidyPrintTests. CI py.health now also checks mss + OCR.

## 🔒 Dec 15 2026 17:35 — ROSE 1.8.6: LOAD GUARD (owner: "হ্যাঁ ঠিক আছে এটা করে রাখো")
- src-tauri/src/loadguard.rs: main window not loaded in 15 s → load myrosebd.com/app again (4 tries); page loaded but #root empty 12 s → reload (max 3 per session). Fixes the black window after a fresh Store install (F5 was needed).
- main.rs: only `mod loadguard`, the init script, `.on_page_load`, `loadguard::start(&h)`. Not uploaded to Microsoft yet (batch with tonight's update).
- 2026-12-17 (owner OK): Windows icons = MY ROSE BD main logo (black rose on white): msix/Assets/*, icon-rose-512.png. LOCKED.
