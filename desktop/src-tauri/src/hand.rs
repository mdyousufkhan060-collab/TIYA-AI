// Dec 23 2026 (owner MD YOUSUF KHAN OK, rose-pc-5-powers-mockup · power 1): HAND CONTROL. Own file.
// The page (src/lib/pcHand.ts) watches HIS hand with the camera — only after HE switches HAND ON, with a green
// "HAND ON · camera" chip always on screen — and sends where his finger points (0..1 of the screen) and a pinch.
// Here that becomes the real mouse: hand_move = pointer moves there, hand_click = one left click. Nothing else:
// no typing, no keys, no right-click, no drag. Rate-limited so a stuck page can't flood the mouse.
use std::sync::atomic::{AtomicU64, Ordering};
use std::time::{SystemTime, UNIX_EPOCH};

static LAST_CLICK: AtomicU64 = AtomicU64::new(0);

fn now_ms() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as u64).unwrap_or(0)
}

#[cfg(windows)]
#[link(name = "user32")]
extern "system" {
    fn SetCursorPos(x: i32, y: i32) -> i32;
    fn GetSystemMetrics(i: i32) -> i32;
    fn mouse_event(flags: u32, dx: u32, dy: u32, data: u32, extra: usize);
}

#[tauri::command]
pub fn hand_move(nx: f64, ny: f64) {
    if !nx.is_finite() || !ny.is_finite() {
        return;
    }
    let (nx, ny) = (nx.clamp(0.0, 1.0), ny.clamp(0.0, 1.0));
    #[cfg(windows)]
    unsafe {
        // primary screen only (SM_CXSCREEN / SM_CYSCREEN)
        let (w, h) = (GetSystemMetrics(0), GetSystemMetrics(1));
        if w > 0 && h > 0 {
            SetCursorPos((nx * (w - 1) as f64) as i32, (ny * (h - 1) as f64) as i32);
        }
    }
    #[cfg(not(windows))]
    let _ = (nx, ny);
}

#[tauri::command]
pub fn hand_click() {
    // at most one click every 400 ms
    let t = now_ms();
    let last = LAST_CLICK.load(Ordering::Relaxed);
    if t.saturating_sub(last) < 400 {
        return;
    }
    LAST_CLICK.store(t, Ordering::Relaxed);
    #[cfg(windows)]
    unsafe {
        mouse_event(0x0002, 0, 0, 0, 0); // left down
        std::thread::sleep(std::time::Duration::from_millis(30));
        mouse_event(0x0004, 0, 0, 0, 0); // left up
    }
}
