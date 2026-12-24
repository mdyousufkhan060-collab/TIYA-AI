// ROSE for Windows (MY ROSE BD). LOCKED (owner MD YOUSUF KHAN OK, Dec 2 2026 19:22 on pc-app-demo):
// one app from the Microsoft Store = the ROSE site + the built-in PC helper. No zip, no black window, no code to type.
// The helper is built in (src/helper.rs, Dec 2 2026 21:13 — no PowerShell script any more; same safety rules: YES before shutdown / send / delete,
// bank and password windows hidden, never deletes files). It runs hidden and starts again by itself if it stops.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::path::PathBuf;
use std::process::Command;
use tauri::menu::{Menu, MenuItem};
use tauri::tray::{MouseButton, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Emitter, Manager, WebviewUrl, WebviewWindowBuilder, WindowEvent};

mod files;
mod vision;
mod helper;
mod awake;
mod system;
mod transfer;
mod findfile;
mod pyhelper;
mod cursor; // Dec 13 2026: ROSE's pink mouse (1.8.5)
mod loadguard; // Dec 15 2026: reload by itself if the window stays black (1.8.6)
mod hand; // Dec 23 2026: HAND ON — finger moves the mouse, pinch clicks
mod screens; // Dec 23 2026: two monitors — ROSE on the other screen
mod shot; // Dec 24 2026: screenshot saved + copied (1.8.8)

fn data_dir(app: &AppHandle) -> PathBuf {
    let d = app.path().app_local_data_dir().unwrap_or_else(|_| std::env::temp_dir().join("ROSE"));
    let _ = std::fs::create_dir_all(&d);
    // Dec 2 2026 21:13: the old PowerShell helper is gone (antivirus blocked it); remove its file if it is still here
    let _ = std::fs::remove_file(d.join("rose_helper.ps1"));
    d
}

fn paired(app: &AppHandle) -> bool {
    helper::load_cfg(&data_dir(app)).is_some()
}

#[tauri::command]
fn helper_status(app: AppHandle) -> serde_json::Value {
    serde_json::json!({ "paired": paired(&app), "desktop": true })
}

#[tauri::command]
async fn helper_pair(app: AppHandle, code: String) -> Result<bool, String> {
    let code: String = code.chars().filter(|c| c.is_ascii_alphanumeric()).take(12).collect();
    if code.is_empty() {
        return Err("no code".into());
    }
    let dir = data_dir(&app);
    tauri::async_runtime::spawn_blocking(move || helper::pair(&dir, &code)).await.map_err(|e| e.to_string())??;
    Ok(true)
}

// Dec 2 2026 20:11 (owner): GET KEY and other outside links open in the normal browser (Chrome / Edge)
#[tauri::command]
fn open_external(url: String) -> Result<(), String> {
    if !(url.starts_with("https://") || url.starts_with("http://")) || url.len() > 2000 {
        return Err("bad link".into());
    }
    let mut cmd = Command::new("rundll32.exe");
    cmd.arg("url.dll,FileProtocolHandler").arg(&url);
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(0x0800_0000);
    }
    cmd.spawn().map(|_| ()).map_err(|e| e.to_string())
}

const LINKS_JS: &str = r#"(function(){
  var go=function(u){try{window.__TAURI__.core.invoke('open_external',{url:String(u)})}catch(e){}};
  var own=function(h){try{var x=new URL(h,location.href);return /(^|\.)myrosebd\.com$/.test(x.hostname)||/supabase\.co$/.test(x.hostname)||/accounts\.google\.com$/.test(x.hostname)}catch(e){return true}};
  var wo=window.open;
  window.open=function(u,n,f){ if(u&&/^https?:/.test(new URL(u,location.href).href)&&!own(u)){go(new URL(u,location.href).href);return null} return wo.apply(window,arguments)};
  document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.href;if(!/^https?:/.test(h))return;if(!own(h)||a.target==='_blank'&&!own(h)){e.preventDefault();go(h)}},true);
})();"#;

// ---- SMART CARE on the PC (owner OK Dec 2 2026 21:47): the window in front, show ROSE, and the 30 s shutdown ----
#[tauri::command]
fn fg_window() -> String {
    #[cfg(windows)]
    {
        #[link(name = "user32")]
        extern "system" {
            fn GetForegroundWindow() -> isize;
            fn GetWindowTextW(h: isize, s: *mut u16, n: i32) -> i32;
        }
        let mut buf = [0u16; 512];
        let n = unsafe { GetWindowTextW(GetForegroundWindow(), buf.as_mut_ptr(), 512) };
        return String::from_utf16_lossy(&buf[..n.max(0) as usize]);
    }
    #[cfg(not(windows))]
    String::new()
}

/// the PC job (pc_task) steps aside: ROSE minimises so the app she works in stays in front; care_show brings her back
#[tauri::command]
fn win_min(app: AppHandle) {
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.minimize();
    }
}

#[tauri::command]
fn care_show(app: AppHandle) {
    show(&app);
}

/// only after the page counted 30 s on screen and he did not say "না" (his SMART CARE switch must be on)
#[tauri::command]
fn care_shutdown() -> Result<(), String> {
    let mut cmd = Command::new("shutdown");
    cmd.args(["/s", "/t", "15"]);
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(0x0800_0000);
    }
    cmd.spawn().map(|_| ()).map_err(|e| e.to_string())
}

#[cfg(windows)]
fn just_booted() -> bool {
    #[link(name = "kernel32")]
    extern "system" {
        fn GetTickCount64() -> u64;
    }
    unsafe { GetTickCount64() < 4 * 60 * 1000 }
}
#[cfg(not(windows))]
fn just_booted() -> bool {
    false
}

// ---- ROSE BUBBLE (owner OK, Dec 3 2026 9:32 AM): while a waz / song / video plays, ROSE steps aside into a small round
// bubble that stays on top of every window (drag it anywhere). Tap → TALK · STOP · NEXT · ROSE HOME · PC HOME. Locked.
#[tauri::command]
fn bubble_show(app: AppHandle) {
    // Dec 9 2026 1.7.3 (owner test): the bubble shows WITHOUT taking the keyboard — the page he (or ROSE) is working
    // in stays in front, so a song change / typing never lands in the bubble
    let prev = helper::win::fg();
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.minimize();
    }
    if let Some(b) = app.get_webview_window("bubble") {
        let _ = b.show();
        let _ = b.set_always_on_top(true);
    }
    helper::win::back_to(prev);
}

#[tauri::command]
fn bubble_action(app: AppHandle, kind: String) {
    match kind.as_str() {
        "stop" => helper::win::tap(0xB3, 1), // media play / pause
        "next" => helper::win::tap(0xB0, 1), // media next
        "desktop" => helper::win::win_d(),
        "home" => show(&app),
        "talk" => {
            show(&app);
            let _ = app.emit_to("main", "rose-bubble", "talk");
        }
        _ => {}
    }
}

// ---- PC WORK BAR (owner OK, Dec 13 2026, mockup pc-work-strip-mockup): while ROSE does a job on the PC, a thin bar at the
// top centre of the screen ("ROSE কাজ করছে · … · STOP", window "strip") and a thin pink line round the screen (window
// "frame", clicks pass through). Shown WITHOUT taking the keyboard (the app he / ROSE works in stays in front).
#[tauri::command]
fn work_bar(app: AppHandle, on: bool) {
    let prev = helper::win::fg();
    // Dec 13 2026 20:26 (owner OK, 1.8.5): no bar / STOP any more — only the "frame" window with ROSE's pink mouse
    cursor::follow(&app, on);
    for label in ["frame"] {
        if let Some(w) = app.get_webview_window(label) {
            if on {
                let _ = w.show();
                let _ = w.set_always_on_top(true);
                if label == "frame" {
                    let _ = w.set_ignore_cursor_events(true);
                }
            } else {
                let _ = w.hide();
            }
        }
    }
    if on {
        helper::win::back_to(prev);
    }
}

/// STOP on the bar: the bar goes away and ROSE (main window) is told to stop the PC job before its next step
#[tauri::command]
fn work_stop(app: AppHandle) {
    cursor::follow(&app, false);
    for label in ["frame", "strip"] {
        if let Some(w) = app.get_webview_window(label) {
            let _ = w.hide();
        }
    }
    let _ = app.emit_to("main", "rose-work-stop", "stop");
}

fn show(app: &AppHandle) {
    if let Some(b) = app.get_webview_window("bubble") {
        let _ = b.hide();
    }
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.show();
        let _ = w.unminimize();
        // Dec 7 2026 (owner: "বেকা আসো" while Chrome played a song → ROSE stayed behind): Windows refuses focus to a
        // background app; on top for a moment + focus brings it in front for sure. LOCKED.
        let _ = w.set_always_on_top(true);
        let _ = w.set_focus();
        let _ = w.set_always_on_top(false);
    }
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| show(app)))
        .invoke_handler(tauri::generate_handler![helper_status, helper_pair, open_external, fg_window, care_show, care_shutdown, win_min, bubble_show, bubble_action, work_bar, work_stop, hand::hand_move, hand::hand_click, screens::screen_count, screens::rose_other_screen, screens::rose_main_screen])
        .setup(|app| {
            let h = app.handle().clone();
            // Dec 3 2026 (owner OK): Ctrl+Shift+Space anywhere on the PC = the video pauses and ROSE listens
            // (same as the bubble's "কথা বলো"). Ctrl+Space is left alone: Bangla keyboards use it.
            {
                use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut, ShortcutState};
                let talk = Shortcut::new(Some(Modifiers::CONTROL | Modifiers::SHIFT), Code::Space);
                let _ = app.handle().plugin(
                    tauri_plugin_global_shortcut::Builder::new()
                        .with_handler(|app, _s, ev| {
                            if ev.state() == ShortcutState::Pressed {
                                show(app);
                                let _ = app.emit_to("main", "rose-bubble", "talk");
                            }
                        })
                        .build(),
                );
                let _ = app.global_shortcut().register(talk);
            }
            WebviewWindowBuilder::new(app, "main", WebviewUrl::External("https://www.myrosebd.com/app".parse().unwrap()))
                .title("ROSE")
                .inner_size(1280.0, 800.0)
                .min_inner_size(900.0, 600.0)
                .center()
                .initialization_script(LINKS_JS)
                .initialization_script(loadguard::EMPTY_JS)
                .on_page_load(loadguard::on_load)
                .build()?;
            loadguard::start(&h);
            // the ROSE bubble window: hidden until a waz / song / video plays (bubble_show)
            let (bw, bh) = (230.0, 300.0);
            let mut bx = 0.0;
            let mut by = 0.0;
            if let Ok(Some(m)) = h.primary_monitor() {
                let sf = m.scale_factor();
                let sz = m.size();
                bx = sz.width as f64 / sf - bw - 16.0;
                by = sz.height as f64 / sf - bh - 60.0;
            }
            let _ = WebviewWindowBuilder::new(app, "bubble", WebviewUrl::External("https://www.myrosebd.com/pc-bubble.html".parse().unwrap()))
                .title("ROSE")
                .inner_size(bw, bh)
                .position(bx, by)
                .decorations(false)
                .transparent(true)
                .shadow(false)
                .always_on_top(true)
                .skip_taskbar(true)
                .resizable(false)
                .focused(false)
                .visible(false)
                .build();
            // Dec 13 2026: PC WORK BAR windows, hidden until ROSE starts a PC job (work_bar)
            let (mut sw, mut sh) = (1366.0, 768.0);
            if let Ok(Some(m)) = h.primary_monitor() {
                let sf = m.scale_factor();
                sw = m.size().width as f64 / sf;
                sh = m.size().height as f64 / sf;
            }
            let (stw, sth) = (640.0_f64.min(sw - 20.0), 46.0);
            let _ = WebviewWindowBuilder::new(app, "frame", WebviewUrl::External("https://www.myrosebd.com/pc-frame.html".parse().unwrap()))
                .title("ROSE")
                .inner_size(sw, sh)
                .position(0.0, 0.0)
                .decorations(false)
                .transparent(true)
                .shadow(false)
                .always_on_top(true)
                .skip_taskbar(true)
                .resizable(false)
                .focused(false)
                .visible(false)
                .build()
                .map(|w| { let _ = w.set_ignore_cursor_events(true); w });
            let _ = WebviewWindowBuilder::new(app, "strip", WebviewUrl::External("https://www.myrosebd.com/pc-strip.html".parse().unwrap()))
                .title("ROSE")
                .inner_size(stw, sth)
                .position((sw - stw) / 2.0, 0.0)
                .decorations(false)
                .transparent(true)
                .shadow(false)
                .always_on_top(true)
                .skip_taskbar(true)
                .resizable(false)
                .focused(false)
                .visible(false)
                .build();
            // tray: Open ROSE / Quit
            let open = MenuItem::with_id(app, "open", "Open ROSE", true, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&open, &quit])?;
            let mut tray = TrayIconBuilder::with_id("rose").tooltip("ROSE is ready").menu(&menu).show_menu_on_left_click(false);
            if let Some(icon) = app.default_window_icon() {
                tray = tray.icon(icon.clone());
            }
            tray.on_menu_event(|app, e| match e.id().as_ref() {
                "open" => show(app),
                "quit" => app.exit(0),
                _ => {}
            })
            .on_tray_icon_event(|t, e| {
                if let TrayIconEvent::Click { button: MouseButton::Left, .. } = e {
                    show(t.app_handle());
                }
            })
            .build(app)?;
            // started with Windows: stay quietly near the clock
            if just_booted() {
                if let Some(w) = app.get_webview_window("main") {
                    let _ = w.hide();
                }
            }
            // the built-in helper runs while ROSE is open (it waits quietly until Allow pairs it)
            helper::start(data_dir(&h));
            // Dec 5 2026 (owner "1"): on charger the PC stays awake while ROSE runs (awake.rs)
            awake::start();
            Ok(())
        })
        .on_window_event(|w, e| {
            // the X button hides ROSE to the tray; Quit in the tray menu really closes it
            if let WindowEvent::CloseRequested { api, .. } = e {
                api.prevent_close();
                let _ = w.hide();
            }
        })
        .run(tauri::generate_context!())
        .expect("ROSE failed to start");
}
