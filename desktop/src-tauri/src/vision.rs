//! LOCKED (owner MD YOUSUF KHAN OK, Dec 3 2026 12:48 PM): ROSE LOOKS AT THE SCREEN — a small picture of the PC screen
//! ("peek") and a click on a place in that picture ("click_xy"). Used when an app gives no button names (like
//! Microsoft UFO2's picture + name mix) and later for the phone to see the PC. Bank / password / wallet windows are
//! never pictured (same block list as the rest of the helper). Own file; called from helper.rs run_job.
use serde_json::{json, Value};

type Out = (&'static str, Value, String);

const B64: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
fn b64(d: &[u8]) -> String {
    let mut o = String::with_capacity(d.len() * 4 / 3 + 4);
    for c in d.chunks(3) {
        let n = (c[0] as u32) << 16 | (*c.get(1).unwrap_or(&0) as u32) << 8 | *c.get(2).unwrap_or(&0) as u32;
        o.push(B64[(n >> 18 & 63) as usize] as char);
        o.push(B64[(n >> 12 & 63) as usize] as char);
        o.push(if c.len() > 1 { B64[(n >> 6 & 63) as usize] as char } else { '=' });
        o.push(if c.len() > 2 { B64[(n & 63) as usize] as char } else { '=' });
    }
    o
}

#[cfg(windows)]
#[link(name = "user32")]
extern "system" {
    fn SetCursorPos(x: i32, y: i32) -> i32;
    fn GetCursorPos(p: *mut [i32; 2]) -> i32;
    fn mouse_event(flags: u32, dx: u32, dy: u32, data: u32, extra: usize);
    fn GetForegroundWindow() -> isize;
    fn GetWindowRect(h: isize, r: *mut [i32; 4]) -> i32;
    fn GetWindowTextW(h: isize, s: *mut u16, n: i32) -> i32;
}

/// Dec 7 2026 (owner: "ROSE should take the mouse and I should SEE where she presses"): the pointer glides to the
/// place in about a quarter second (like a hand moving it), then ROSE presses there
#[cfg(windows)]
pub fn glide(x: i32, y: i32) {
    if x <= 0 && y <= 0 {
        return;
    }
    crate::cursor::rose_moving(); // Dec 13 2026: ROSE's own move is never taken as his hand (cursor.rs)
    unsafe {
        let mut p = [0i32; 2];
        if GetCursorPos(&mut p) == 0 {
            SetCursorPos(x, y);
            return;
        }
        let (x0, y0) = (p[0], p[1]);
        let steps = 18;
        for i in 1..=steps {
            // ease-out: fast start, gentle stop
            let t = i as f32 / steps as f32;
            let e = 1.0 - (1.0 - t) * (1.0 - t);
            SetCursorPos(x0 + ((x - x0) as f32 * e) as i32, y0 + ((y - y0) as f32 * e) as i32);
            std::thread::sleep(std::time::Duration::from_millis(14));
        }
        SetCursorPos(x, y);
        crate::cursor::rose_moving();
        std::thread::sleep(std::time::Duration::from_millis(120));
    }
}
#[cfg(not(windows))]
pub fn glide(_x: i32, _y: i32) {}

/// Dec 7 2026 (owner: "scroll করেছি বলে, পাতা নড়ে না"): pages that scroll inside a box ignore Page Down — the mouse
/// wheel over the middle of the front window moves them (the pointer glides there first)
#[cfg(windows)]
pub fn wheel_fg(up: bool) {
    unsafe {
        let h = GetForegroundWindow();
        let mut r = [0i32; 4];
        if h != 0 && GetWindowRect(h, &mut r) != 0 && r[2] > r[0] && r[3] > r[1] {
            glide((r[0] + r[2]) / 2, (r[1] + r[3]) / 2 + 40);
            for _ in 0..5 {
                mouse_event(0x0800, 0, 0, if up { 120 } else { (-120i32) as u32 }, 0);
                std::thread::sleep(std::time::Duration::from_millis(40));
            }
        }
    }
}
#[cfg(not(windows))]
pub fn wheel_fg(_up: bool) {}

#[cfg(windows)]
pub fn front_title() -> String { fg_title() } // shot.rs
#[cfg(not(windows))]
pub fn front_title() -> String { String::new() }
#[cfg(windows)]
fn fg_title() -> String {
    let mut b = [0u16; 512];
    let n = unsafe { GetWindowTextW(GetForegroundWindow(), b.as_mut_ptr(), 512) };
    String::from_utf16_lossy(&b[..n.max(0) as usize])
}

#[cfg(windows)]
fn peek(w: u32, crop: Option<(i64, i64, i64, i64)>) -> Result<Value, String> {
    let mons = xcap::Monitor::all().map_err(|e| e.to_string())?;
    let m = mons.iter().find(|m| m.is_primary().unwrap_or(false)).or(mons.first()).ok_or("no screen")?;
    let (sx, sy) = (m.x().unwrap_or(0), m.y().unwrap_or(0));
    let shot = m.capture_image().map_err(|e| e.to_string())?;
    let (sw, sh) = (shot.width(), shot.height());
    let raw = shot.into_raw();
    let mut img = image::RgbaImage::from_raw(sw, sh, raw).ok_or("picture")?;
    // Dec 6 2026 (owner: "ROSE should work on the PC the way Claude does"): ZOOM — a part of the screen, bigger, to read
    // small text. The answer's sx / sy / sw / sh then describe that part, so click_xy still lands on the right spot.
    let (mut sx, mut sy, mut sw, mut sh) = (sx, sy, sw, sh);
    if let Some((rx, ry, rw, rh)) = crop {
        let (cx, cy) = ((rx - sx as i64).max(0) as u32, (ry - sy as i64).max(0) as u32);
        let cw = (rw.max(40) as u32).min(sw.saturating_sub(cx));
        let ch = (rh.max(40) as u32).min(sh.saturating_sub(cy));
        if cw > 0 && ch > 0 {
            img = image::imageops::crop_imm(&img, cx, cy, cw, ch).to_image();
            sx += cx as i32; sy += cy as i32; sw = cw; sh = ch;
        }
    }
    let w = w.clamp(320, 1600).min(sw.max(320));
    let h = ((sh as u64 * w as u64) / sw as u64) as u32;
    let small = image::imageops::resize(&img, w, h, image::imageops::FilterType::Triangle);
    let rgb = image::DynamicImage::ImageRgba8(small).to_rgb8();
    let mut jpg: Vec<u8> = Vec::new();
    image::codecs::jpeg::JpegEncoder::new_with_quality(&mut jpg, 62).encode_image(&rgb).map_err(|e| e.to_string())?;
    Ok(json!({ "img": b64(&jpg), "w": w, "h": h, "sw": sw, "sh": sh, "sx": sx, "sy": sy, "title": fg_title() }))
}

pub fn run(kind: &str, p: &Value, blocked: &dyn Fn(&str) -> bool) -> Option<Out> {
    #[cfg(not(windows))]
    {
        let _ = (p, blocked, b64(b""));
        return match kind {
            "peek" | "click_xy" | "right_xy" | "hover_xy" | "drag_xy" => Some(("failed", json!({}), "শুধু Windows-এ চলে।".into())),
            _ => None,
        };
    }
    #[cfg(windows)]
    Some(match kind {
        "peek" => {
            if blocked(&fg_title()) {
                return Some(("failed", json!({}), "নিরাপত্তার জন্য এই জানালার ছবি ROSE নেয় না।".into()));
            }
            let w = p.get("w").and_then(|x| x.as_u64()).unwrap_or(1024) as u32;
            let g = |k: &str| p.get(k).and_then(|v| v.as_i64());
            let crop = match (g("rx"), g("ry"), g("rw"), g("rh")) { (Some(a), Some(b), Some(c), Some(e)) => Some((a, b, c, e)), _ => None };
            match peek(w, crop) {
                Ok(v) => ("done", v, "পিসির স্ক্রিন দেখেছি।".into()),
                Err(e) => ("failed", json!({}), format!("স্ক্রিন দেখা গেল না: {}", e)),
            }
        }
        "click_xy" => {
            if blocked(&fg_title()) {
                return Some(("failed", json!({}), "নিরাপত্তার জন্য এখানে ROSE চাপে না।".into()));
            }
            let x = p.get("x").and_then(|v| v.as_i64()).unwrap_or(-1);
            let y = p.get("y").and_then(|v| v.as_i64()).unwrap_or(-1);
            if x < 0 || y < 0 {
                return Some(("failed", json!({}), "কোথায় চাপব বুঝিনি।".into()));
            }
            let double = p.get("double").and_then(|v| v.as_bool()).unwrap_or(false);
            glide(x as i32, y as i32);
            unsafe {
                for _ in 0..(if double { 2 } else { 1 }) {
                    mouse_event(0x0002, 0, 0, 0, 0);
                    mouse_event(0x0004, 0, 0, 0, 0);
                    std::thread::sleep(std::time::Duration::from_millis(60));
                }
            }
            std::thread::sleep(std::time::Duration::from_millis(300));
            ("done", json!({}), format!("চাপ দিয়েছি ({}, {})", x, y))
        }
        // Dec 6 2026 (owner OK, pc_bar_before_after): right-click, hover and drag on a place in the picture
        "right_xy" | "hover_xy" => {
            if blocked(&fg_title()) {
                return Some(("failed", json!({}), "নিরাপত্তার জন্য এখানে ROSE চাপে না।".into()));
            }
            let x = p.get("x").and_then(|v| v.as_i64()).unwrap_or(-1);
            let y = p.get("y").and_then(|v| v.as_i64()).unwrap_or(-1);
            if x < 0 || y < 0 {
                return Some(("failed", json!({}), "কোথায় বুঝিনি।".into()));
            }
            glide(x as i32, y as i32);
            unsafe {
                if kind == "right_xy" {
                    mouse_event(0x0008, 0, 0, 0, 0);
                    mouse_event(0x0010, 0, 0, 0, 0);
                }
            }
            std::thread::sleep(std::time::Duration::from_millis(400));
            ("done", json!({}), if kind == "right_xy" { format!("রাইট-ক্লিক দিয়েছি ({}, {})", x, y) } else { format!("মাউস রেখেছি ({}, {})", x, y) })
        }
        "drag_xy" => {
            if blocked(&fg_title()) {
                return Some(("failed", json!({}), "নিরাপত্তার জন্য এখানে ROSE টানে না।".into()));
            }
            let g = |k: &str| p.get(k).and_then(|v| v.as_i64()).unwrap_or(-1);
            let (x1, y1, x2, y2) = (g("x"), g("y"), g("x2"), g("y2"));
            if x1 < 0 || y1 < 0 || x2 < 0 || y2 < 0 {
                return Some(("failed", json!({}), "কোথা থেকে কোথায় টানব বুঝিনি।".into()));
            }
            unsafe {
                // Dec 7 2026 (owner test: a file dragged in File Explorer did not move): hold, start with a small
                // move past the drag threshold, move slowly with real mouse moves, rest on the target, then let go
                glide(x1 as i32, y1 as i32);
                std::thread::sleep(std::time::Duration::from_millis(150));
                mouse_event(0x0002, 0, 0, 0, 0);
                std::thread::sleep(std::time::Duration::from_millis(200));
                for d in 1..=6 {
                    mouse_event(0x0001, 2, 2, 0, 0);
                    crate::cursor::rose_moving();
                    let _ = d;
                    std::thread::sleep(std::time::Duration::from_millis(30));
                }
                let (sx, sy) = (x1 + 12, y1 + 12);
                for i in 1..=30 {
                    let xi = sx + (x2 - sx) * i / 30;
                    let yi = sy + (y2 - sy) * i / 30;
                    SetCursorPos(xi as i32, yi as i32);
                    crate::cursor::rose_moving();
                    mouse_event(0x0001, 0, 0, 0, 0);
                    std::thread::sleep(std::time::Duration::from_millis(30));
                }
                std::thread::sleep(std::time::Duration::from_millis(500));
                mouse_event(0x0004, 0, 0, 0, 0);
            }
            std::thread::sleep(std::time::Duration::from_millis(300));
            ("done", json!({}), format!("টেনে সরিয়েছি ({}, {}) → ({}, {})", x1, y1, x2, y2))
        }
        _ => return None,
    })
}
