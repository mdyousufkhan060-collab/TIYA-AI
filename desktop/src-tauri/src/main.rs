// ROSE for Windows (MY ROSE BD). LOCKED (owner MD YOUSUF KHAN OK, Dec 2 2026 19:22 on pc-app-demo):
// one app from the Microsoft Store = the ROSE site + the built-in PC helper. No zip, no black window, no code to type.
// The helper is desktop/helper/rose_helper.ps1 (same safety rules: YES before shutdown / send / delete,
// bank and password windows hidden, never deletes files). It runs hidden and starts again by itself if it stops.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::path::PathBuf;
use std::process::{Child, Command};
use std::sync::Mutex;
use std::time::Duration;
use tauri::menu::{Menu, MenuItem};
use tauri::tray::{MouseButton, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Manager, WebviewUrl, WebviewWindowBuilder, WindowEvent};

const HELPER: &str = include_str!("../../helper/rose_helper.ps1");

struct Helper(Mutex<Option<Child>>);

fn data_dir(app: &AppHandle) -> PathBuf {
    let d = app.path().app_local_data_dir().unwrap_or_else(|_| std::env::temp_dir().join("ROSE"));
    let _ = std::fs::create_dir_all(&d);
    d
}

fn paired(app: &AppHandle) -> bool {
    std::fs::read_to_string(data_dir(app).join("config.json"))
        .ok()
        .and_then(|s| serde_json::from_str::<serde_json::Value>(s.trim_start_matches('\u{feff}')).ok())
        .and_then(|v| v.get("token").and_then(|t| t.as_str()).map(|t| !t.is_empty()))
        .unwrap_or(false)
}

fn spawn(app: &AppHandle, code: Option<&str>) -> Result<(), String> {
    let dir = data_dir(app);
    let script = dir.join("rose_helper.ps1");
    // UTF-8 with BOM so Windows PowerShell reads the Bangla text right
    let mut bytes = vec![0xEF, 0xBB, 0xBF];
    bytes.extend_from_slice(HELPER.trim_start_matches('\u{feff}').as_bytes());
    std::fs::write(&script, bytes).map_err(|e| e.to_string())?;
    let state = app.state::<Helper>();
    let mut slot = state.0.lock().unwrap();
    if let Some(mut old) = slot.take() {
        let _ = old.kill();
    }
    let mut cmd = Command::new("powershell.exe");
    cmd.args(["-NoProfile", "-ExecutionPolicy", "Bypass", "-WindowStyle", "Hidden", "-File"])
        .arg(&script)
        .arg("-ConfigDir")
        .arg(&dir)
        .arg("-Quiet");
    if let Some(c) = code {
        cmd.arg("-Code").arg(c);
    }
    // helper.log next to config.json, so a problem can be seen later
    if let Ok(log) = std::fs::OpenOptions::new().create(true).append(true).open(dir.join("helper.log")) {
        if let Ok(log2) = log.try_clone() {
            cmd.stdout(log).stderr(log2);
        }
    }
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(0x0800_0000); // CREATE_NO_WINDOW
    }
    *slot = Some(cmd.spawn().map_err(|e| e.to_string())?);
    Ok(())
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
    spawn(&app, Some(&code))?;
    // wait up to 20 s for the helper to save its pairing
    for _ in 0..40 {
        std::thread::sleep(Duration::from_millis(500));
        if paired(&app) {
            return Ok(true);
        }
    }
    Err("pairing timed out".into())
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

fn show(app: &AppHandle) {
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.show();
        let _ = w.unminimize();
        let _ = w.set_focus();
    }
}

fn main() {
    tauri::Builder::default()
        .manage(Helper(Mutex::new(None)))
        .invoke_handler(tauri::generate_handler![helper_status, helper_pair, open_external])
        .setup(|app| {
            let h = app.handle().clone();
            WebviewWindowBuilder::new(app, "main", WebviewUrl::External("https://www.myrosebd.com/app".parse().unwrap()))
                .title("ROSE")
                .inner_size(1280.0, 800.0)
                .min_inner_size(900.0, 600.0)
                .center()
                .initialization_script(LINKS_JS)
                .build()?;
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
                "quit" => {
                    if let Some(mut c) = app.state::<Helper>().0.lock().unwrap().take() {
                        let _ = c.kill();
                    }
                    app.exit(0);
                }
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
            // keep the helper running while ROSE is open
            if paired(&h) {
                let _ = spawn(&h, None);
            }
            let hh = h.clone();
            std::thread::spawn(move || loop {
                std::thread::sleep(Duration::from_secs(30));
                if !paired(&hh) {
                    continue;
                }
                let dead = {
                    let st = hh.state::<Helper>();
                    let mut g = st.0.lock().unwrap();
                    match g.as_mut() {
                        Some(c) => c.try_wait().map(|x| x.is_some()).unwrap_or(true),
                        None => true,
                    }
                };
                if dead {
                    let _ = spawn(&hh, None);
                }
            });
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
