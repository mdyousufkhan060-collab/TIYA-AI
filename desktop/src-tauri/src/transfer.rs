//! LOCKED (owner MD YOUSUF KHAN, Dec 5 2026, PC CONTROL › SEND TO PC / GET FROM PC): phone ↔ PC.
//! set_clipboard: text / link from the phone → PC clipboard (Ctrl+V). fetch_file: a photo / file the phone put in the
//! private pc-transfer storage → Downloads\ROSE (never over an old file: a new name instead). recent_files: newest files
//! in Downloads / Desktop / Documents. upload_file: one of those files → a one-time upload link → the phone.
//! Only links to ROSE's own storage. Max 50 MB. Never deletes anything. Own file; called from helper.rs run_job.
use serde_json::{json, Value};
use std::io::Read;
use std::path::{Path, PathBuf};
use std::time::Duration;

type R = (&'static str, Value, String);
const STORE: &str = "https://ukgwipazzjstjkdfaozg.supabase.co/storage/v1/";
const MAX: u64 = 50 * 1024 * 1024;
fn ok(t: &str) -> R { ("done", json!({}), t.to_string()) }
fn no(t: &str) -> R { ("failed", json!({}), t.to_string()) }
fn s(p: &Value, k: &str) -> String { p.get(k).and_then(|x| x.as_str()).unwrap_or("").to_string() }

fn clean_name(n: &str) -> String {
    let base = Path::new(n).file_name().map(|x| x.to_string_lossy().to_string()).unwrap_or_default();
    let c: String = base.chars().map(|ch| if "<>:\"/\\|?*".contains(ch) || ch.is_control() { '_' } else { ch }).collect();
    let c = c.trim().trim_matches('.').to_string();
    if c.is_empty() { "ROSE file".into() } else { c.chars().take(120).collect() }
}

/// a name that is not used yet: "photo.jpg", "photo (2).jpg", …
fn free_path(dir: &Path, name: &str) -> PathBuf {
    let p = dir.join(name);
    if !p.exists() { return p; }
    let stem = Path::new(name).file_stem().map(|x| x.to_string_lossy().to_string()).unwrap_or_else(|| name.to_string());
    let ext = Path::new(name).extension().map(|x| format!(".{}", x.to_string_lossy())).unwrap_or_default();
    for i in 2..1000 {
        let q = dir.join(format!("{} ({}){}", stem, i, ext));
        if !q.exists() { return q; }
    }
    dir.join(format!("{} {}{}", stem, std::process::id(), ext))
}

#[cfg(windows)]
fn set_clip(text: &str) -> Result<(), String> {
    #[link(name = "user32")]
    extern "system" {
        fn OpenClipboard(h: isize) -> i32;
        fn EmptyClipboard() -> i32;
        fn SetClipboardData(f: u32, h: isize) -> isize;
        fn CloseClipboard() -> i32;
    }
    #[link(name = "kernel32")]
    extern "system" {
        fn GlobalAlloc(f: u32, n: usize) -> isize;
        fn GlobalLock(h: isize) -> *mut u16;
        fn GlobalUnlock(h: isize) -> i32;
    }
    let w: Vec<u16> = text.encode_utf16().chain(std::iter::once(0)).collect();
    unsafe {
        let mut tries = 0;
        while OpenClipboard(0) == 0 {
            tries += 1;
            if tries > 10 { return Err("clipboard busy".into()); }
            std::thread::sleep(Duration::from_millis(60));
        }
        EmptyClipboard();
        let h = GlobalAlloc(0x0002, w.len() * 2);
        if h == 0 { CloseClipboard(); return Err("no memory".into()); }
        let p = GlobalLock(h);
        std::ptr::copy_nonoverlapping(w.as_ptr(), p, w.len());
        GlobalUnlock(h);
        let r = SetClipboardData(13, h);
        CloseClipboard();
        if r == 0 { Err("clipboard refused".into()) } else { Ok(()) }
    }
}
#[cfg(not(windows))]
fn set_clip(_t: &str) -> Result<(), String> { Err("শুধু Windows-এ চলে।".into()) }

// Dec 6 2026 (owner OK): ROSE reads what is copied on the PC (Ctrl+C) — text only
#[cfg(windows)]
fn get_clip() -> Result<String, String> {
    #[link(name = "user32")]
    extern "system" {
        fn OpenClipboard(h: isize) -> i32;
        fn GetClipboardData(f: u32) -> isize;
        fn CloseClipboard() -> i32;
    }
    #[link(name = "kernel32")]
    extern "system" {
        fn GlobalLock(h: isize) -> *const u16;
        fn GlobalUnlock(h: isize) -> i32;
    }
    unsafe {
        let mut tries = 0;
        while OpenClipboard(0) == 0 {
            tries += 1;
            if tries > 10 { return Err("clipboard busy".into()); }
            std::thread::sleep(Duration::from_millis(60));
        }
        let h = GetClipboardData(13);
        if h == 0 { CloseClipboard(); return Ok(String::new()); }
        let p = GlobalLock(h);
        let mut n = 0usize;
        while n < 200_000 && *p.add(n) != 0 { n += 1; }
        let s = String::from_utf16_lossy(std::slice::from_raw_parts(p, n));
        GlobalUnlock(h);
        CloseClipboard();
        Ok(s)
    }
}
#[cfg(not(windows))]
fn get_clip() -> Result<String, String> { Err("শুধু Windows-এ চলে।".into()) }

fn home() -> PathBuf { PathBuf::from(std::env::var("USERPROFILE").unwrap_or_default()) }

pub fn run(kind: &str, p: &Value, blocked: &dyn Fn(&str) -> bool) -> Option<R> {
    Some(match kind {
        "set_clipboard" => {
            let t = s(p, "text");
            if t.trim().is_empty() { return Some(no("পাঠানোর মতো লেখা পাইনি।")); }
            match set_clip(&t) {
                Ok(_) => ok("পিসিতে কপি করে রেখেছি, Ctrl+V চাপলেই বসবে।"),
                Err(e) => no(&format!("কপি করা গেল না: {}", e)),
            }
        }
        "get_clipboard" => {
            match get_clip() {
                Ok(t) if !t.trim().is_empty() => {
                    let short: String = t.chars().take(8000).collect();
                    ("done", json!({ "text": short }), format!("কপি করা লেখা পেয়েছি ({} অক্ষর)।", t.chars().count()))
                }
                Ok(_) => no("কপি করা কোনো লেখা নেই।"),
                Err(e) => no(&format!("কপি করা লেখা পড়া গেল না: {}", e)),
            }
        }
        "fetch_file" => {
            let url = s(p, "url");
            if !url.starts_with(STORE) { return Some(no("এই লিংক থেকে ROSE ফাইল নেয় না।")); }
            let name = clean_name(&s(p, "name"));
            let dir = crate::files::known("Downloads").join("ROSE");
            if let Err(e) = std::fs::create_dir_all(&dir) { return Some(no(&e.to_string())); }
            let resp = match ureq::get(&url).timeout(Duration::from_secs(300)).call() {
                Ok(r) => r,
                Err(e) => return Some(no(&format!("ফাইল আনা গেল না: {}", e.to_string().chars().take(120).collect::<String>()))),
            };
            let mut buf = Vec::new();
            if let Err(e) = resp.into_reader().take(MAX + 1).read_to_end(&mut buf) { return Some(no(&e.to_string())); }
            if buf.len() as u64 > MAX { return Some(no("ফাইল ৫০ MB-এর বেশি বড়।")); }
            let path = free_path(&dir, &name);
            match std::fs::write(&path, &buf) {
                Ok(_) => ("done", json!({ "path": path.to_string_lossy() }), format!("পিসির Downloads\\ROSE-এ রেখেছি: {}", path.file_name().map(|x| x.to_string_lossy().to_string()).unwrap_or_default())),
                Err(e) => no(&format!("সেভ করা গেল না: {}", e)),
            }
        }
        "recent_files" => {
            let mut all: Vec<(u64, String, String, u64)> = Vec::new();
            for sub in ["Downloads", "Desktop", "Documents"] {
                let d = crate::files::known(sub);
                let Ok(rd) = std::fs::read_dir(&d) else { continue };
                for e in rd.flatten() {
                    let Ok(m) = e.metadata() else { continue };
                    if !m.is_file() || m.len() > MAX { continue; }
                    let name = e.file_name().to_string_lossy().to_string();
                    if name.starts_with('.') || name.starts_with('~') || name.eq_ignore_ascii_case("desktop.ini") || blocked(&name) { continue; }
                    let t = m.modified().ok().and_then(|x| x.duration_since(std::time::UNIX_EPOCH).ok()).map(|x| x.as_secs()).unwrap_or(0);
                    all.push((t, name, e.path().to_string_lossy().to_string(), m.len()));
                }
            }
            all.sort_by(|a, b| b.0.cmp(&a.0));
            let list: Vec<Value> = all.into_iter().take(15).map(|(t, n, pth, sz)| json!({ "name": n, "path": pth, "size": sz, "at": t })).collect();
            let n = list.len();
            ("done", json!({ "files": list }), format!("{}টা নতুন ফাইল পেয়েছি।", n))
        }
        "upload_file" => {
            let path = PathBuf::from(s(p, "path"));
            let url = s(p, "url");
            if !url.starts_with(STORE) { return Some(no("এই লিংকে ROSE ফাইল পাঠায় না।")); }
            let h = home();
            if h.as_os_str().is_empty() || !path.starts_with(&h) || !path.is_file() { return Some(no("এই ফাইলটা পাইনি।")); }
            let fname = path.file_name().map(|x| x.to_string_lossy().to_string()).unwrap_or_default();
            if blocked(&fname) { return Some(no("নিরাপত্তার জন্য এই ফাইল ROSE পাঠায় না।")); }
            let bytes = match std::fs::read(&path) { Ok(b) => b, Err(e) => return Some(no(&e.to_string())) };
            if bytes.len() as u64 > MAX { return Some(no("ফাইল ৫০ MB-এর বেশি বড়।")); }
            match ureq::put(&url).set("Content-Type", "application/octet-stream").set("x-upsert", "false").timeout(Duration::from_secs(300)).send_bytes(&bytes) {
                Ok(_) => ok(&format!("{} ফোনে পাঠাচ্ছি।", fname)),
                Err(e) => no(&format!("পাঠানো গেল না: {}", e.to_string().chars().take(120).collect::<String>())),
            }
        }
        _ => return None,
    })
}
