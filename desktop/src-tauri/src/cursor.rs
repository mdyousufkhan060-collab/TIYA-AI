// Dec 13 2026 (owner MD YOUSUF KHAN OK 20:26): ROSE'S PINK MOUSE (ROSE for Windows 1.8.5). Own file.
// While ROSE works on the PC, the see-through full-screen window "frame" (public/pc-frame.html) draws a small pink
// pointer exactly where the mouse is — no STOP button, no marks, no bar. If HE moves his own mouse during the job,
// ROSE is told to pause and listen ("rose-owner-move" to the main window). ROSE's own moves (vision::glide) and
// single jumps (UI clicks) never count as his.
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::time::{Duration, SystemTime, UNIX_EPOCH};
use tauri::{AppHandle, Emitter};

static RUN: AtomicBool = AtomicBool::new(false);
static ROSE_MOVED_AT: AtomicU64 = AtomicU64::new(0);

fn now_ms() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as u64).unwrap_or(0)
}

/// called by vision::glide while ROSE herself moves the mouse
pub fn rose_moving() {
    ROSE_MOVED_AT.store(now_ms(), Ordering::Relaxed);
}

#[cfg(windows)]
fn pos() -> Option<(i32, i32)> {
    #[link(name = "user32")]
    extern "system" {
        fn GetCursorPos(p: *mut [i32; 2]) -> i32;
    }
    let mut p = [0i32; 2];
    if unsafe { GetCursorPos(&mut p) } == 0 { None } else { Some((p[0], p[1])) }
}
#[cfg(not(windows))]
fn pos() -> Option<(i32, i32)> {
    None
}

/// start (on = true) or stop following the mouse
pub fn follow(app: &AppHandle, on: bool) {
    if !on {
        RUN.store(false, Ordering::Relaxed);
        return;
    }
    if RUN.swap(true, Ordering::Relaxed) {
        return; // already running
    }
    let app = app.clone();
    std::thread::spawn(move || {
        let mut last = (i32::MIN, i32::MIN);
        let mut moving = 0u32; // samples in a row with the mouse moving
        let mut told_at = 0u64;
        let started = now_ms();
        while RUN.load(Ordering::Relaxed) {
            if let Some(p) = pos() {
                if p != last {
                    let _ = app.emit_to("frame", "rose-cursor", [p.0, p.1]);
                    let small = last.0 != i32::MIN && (p.0 - last.0).abs() + (p.1 - last.1).abs() < 400;
                    moving = if small { moving + 1 } else { 0 };
                    last = p;
                } else {
                    moving = 0;
                }
                // his hand: steady movement for ~0.2 s, ROSE not moving the mouse in the last 1.5 s, job running > 1 s
                let t = now_ms();
                if moving >= 5
                    && t.saturating_sub(ROSE_MOVED_AT.load(Ordering::Relaxed)) > 1500
                    && t.saturating_sub(started) > 1000
                    && t.saturating_sub(told_at) > 3000
                {
                    told_at = t;
                    moving = 0;
                    let _ = app.emit_to("main", "rose-owner-move", "move");
                }
            }
            std::thread::sleep(Duration::from_millis(35));
        }
    });
}
