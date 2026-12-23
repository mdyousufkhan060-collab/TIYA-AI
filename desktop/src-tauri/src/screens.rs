// Dec 23 2026 (owner MD YOUSUF KHAN OK, rose-pc-5-powers-mockup · power 5): TWO SCREENS. Own file.
// screen_count tells the page how many monitors are attached. rose_other_screen moves ROSE's main window to the
// monitor that is NOT the main one and fills it, so ROSE (face + THINKING) sits on one screen and the work happens
// on the main screen. With one monitor nothing moves. rose_main_screen brings ROSE back to the main monitor.
use tauri::{AppHandle, Manager};

#[tauri::command]
pub fn screen_count(app: AppHandle) -> usize {
    app.get_webview_window("main").and_then(|w| w.available_monitors().ok()).map(|m| m.len()).unwrap_or(1)
}

#[tauri::command]
pub fn rose_other_screen(app: AppHandle) -> bool {
    let Some(w) = app.get_webview_window("main") else { return false };
    let Ok(all) = w.available_monitors() else { return false };
    if all.len() < 2 {
        return false;
    }
    let primary = w.primary_monitor().ok().flatten();
    let other = all.into_iter().find(|m| match &primary {
        Some(p) => m.position() != p.position() || m.size() != p.size(),
        None => true,
    });
    let Some(m) = other else { return false };
    let _ = w.unmaximize();
    let _ = w.set_position(*m.position());
    let _ = w.set_size(*m.size());
    let _ = w.maximize();
    true
}

#[tauri::command]
pub fn rose_main_screen(app: AppHandle) -> bool {
    let Some(w) = app.get_webview_window("main") else { return false };
    let Some(p) = w.primary_monitor().ok().flatten() else { return false };
    let _ = w.unmaximize();
    let _ = w.set_position(*p.position());
    let _ = w.maximize();
    true
}
