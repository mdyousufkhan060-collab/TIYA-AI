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
    fn mouse_event(flags: u32, dx: u32, dy: u32, data: u32, extra: usize);
    fn GetForegroundWindow() -> isize;
    fn GetWindowTextW(h: isize, s: *mut u16, n: i32) -> i32;
}

#[cfg(windows)]
fn fg_title() -> String {
    let mut b = [0u16; 512];
    let n = unsafe { GetWindowTextW(GetForegroundWindow(), b.as_mut_ptr(), 512) };
    String::from_utf16_lossy(&b[..n.max(0) as usize])
}

#[cfg(windows)]
fn peek(w: u32) -> Result<Value, String> {
    let mons = xcap::Monitor::all().map_err(|e| e.to_string())?;
    let m = mons.iter().find(|m| m.is_primary().unwrap_or(false)).or(mons.first()).ok_or("no screen")?;
    let (sx, sy) = (m.x().unwrap_or(0), m.y().unwrap_or(0));
    let shot = m.capture_image().map_err(|e| e.to_string())?;
    let (sw, sh) = (shot.width(), shot.height());
    let raw = shot.into_raw();
    let img = image::RgbaImage::from_raw(sw, sh, raw).ok_or("picture")?;
    let w = w.clamp(320, 1600).min(sw);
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
            "peek" | "click_xy" => Some(("failed", json!({}), "শুধু Windows-এ চলে।".into())),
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
            match peek(w) {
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
            unsafe {
                SetCursorPos(x as i32, y as i32);
                for _ in 0..(if double { 2 } else { 1 }) {
                    mouse_event(0x0002, 0, 0, 0, 0);
                    mouse_event(0x0004, 0, 0, 0, 0);
                    std::thread::sleep(std::time::Duration::from_millis(60));
                }
            }
            std::thread::sleep(std::time::Duration::from_millis(300));
            ("done", json!({}), format!("চাপ দিয়েছি ({}, {})", x, y))
        }
        _ => return None,
    })
}
