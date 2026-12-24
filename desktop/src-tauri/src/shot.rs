//! Dec 24 2026 (owner MD YOUSUF KHAN 23:13, ROSE for Windows 1.8.8): "স্ক্রিনশট নাও" → the picture is saved in Pictures\ROSE AND
//! copied, so Ctrl+V puts it in WhatsApp / Messenger / Word at once. Only when he asks. A bank or password window in front →
//! refused. Nothing is sent or uploaded from here. Own file; called from helper.rs run_job.
use serde_json::{json, Value};
use std::path::PathBuf;

type R = (&'static str, Value, String);
fn no(t: &str) -> R { ("failed", json!({}), t.to_string()) }

pub fn run(kind: &str, blocked: &dyn Fn(&str) -> bool) -> Option<R> {
    if kind != "screenshot" { return None; }
    if blocked(&crate::vision::front_title()) { return Some(no("সামনে ব্যাংক বা পাসওয়ার্ডের জানালা খোলা, এর ছবি ROSE নেয় না।")); }
    Some(match take() {
        Ok((path, copied)) => (
            "done",
            json!({ "path": path, "copied": copied }),
            if copied { "স্ক্রিনশট নিয়েছি (Pictures\\ROSE), কপিও করা আছে, Ctrl+V চাপলেই বসবে।".into() } else { "স্ক্রিনশট সেভ হয়েছে: Pictures\\ROSE".into() },
        ),
        Err(e) => no(&e),
    })
}

fn take() -> Result<(String, bool), String> {
    let mons = xcap::Monitor::all().map_err(|e| e.to_string())?;
    let m = mons.iter().find(|m| m.is_primary().unwrap_or(false)).or(mons.first()).ok_or("no screen")?;
    let img = m.capture_image().map_err(|e| e.to_string())?;
    let dir = PathBuf::from(std::env::var("USERPROFILE").unwrap_or_default()).join("Pictures").join("ROSE");
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    let t = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map(|d| d.as_secs()).unwrap_or(0);
    let path = dir.join(format!("screenshot {}.png", t));
    img.save(&path).map_err(|e| e.to_string())?;
    let (w, h) = (img.width(), img.height());
    let copied = copy(w, h, img.as_raw()).is_ok();
    Ok((path.to_string_lossy().to_string(), copied))
}

/// RGBA → a 32-bit picture on the clipboard (CF_DIB: header + rows from the bottom, BGRA)
fn dib(w: u32, h: u32, px: &[u8]) -> Vec<u8> {
    let row = w as usize * 4;
    let mut v = Vec::with_capacity(40 + px.len());
    v.extend_from_slice(&40u32.to_le_bytes());
    v.extend_from_slice(&(w as i32).to_le_bytes());
    v.extend_from_slice(&(h as i32).to_le_bytes());
    v.extend_from_slice(&1u16.to_le_bytes());
    v.extend_from_slice(&32u16.to_le_bytes());
    v.extend_from_slice(&0u32.to_le_bytes());
    v.extend_from_slice(&(px.len() as u32).to_le_bytes());
    v.extend_from_slice(&[0u8; 16]);
    for y in (0..h as usize).rev() {
        for p in px[y * row..(y + 1) * row].chunks_exact(4) { v.extend_from_slice(&[p[2], p[1], p[0], 255]); }
    }
    v
}

#[cfg(windows)]
fn copy(w: u32, h: u32, px: &[u8]) -> Result<(), String> {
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
        fn GlobalLock(h: isize) -> *mut u8;
        fn GlobalUnlock(h: isize) -> i32;
    }
    if px.len() != w as usize * h as usize * 4 { return Err("size".into()); }
    let d = dib(w, h, px);
    unsafe {
        let mut tries = 0;
        while OpenClipboard(0) == 0 {
            tries += 1;
            if tries > 10 { return Err("clipboard busy".into()); }
            std::thread::sleep(std::time::Duration::from_millis(60));
        }
        EmptyClipboard();
        let g = GlobalAlloc(0x0002, d.len());
        let p = if g == 0 { std::ptr::null_mut() } else { GlobalLock(g) };
        if p.is_null() { CloseClipboard(); return Err("no memory".into()); }
        std::ptr::copy_nonoverlapping(d.as_ptr(), p, d.len());
        GlobalUnlock(g);
        let r = SetClipboardData(8, g);
        CloseClipboard();
        if r == 0 { Err("clipboard refused".into()) } else { Ok(()) }
    }
}
#[cfg(not(windows))]
fn copy(w: u32, h: u32, px: &[u8]) -> Result<(), String> { let _ = dib(w, h, px); Err("Windows only".into()) }
