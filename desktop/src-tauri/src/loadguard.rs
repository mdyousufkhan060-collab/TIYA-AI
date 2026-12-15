// 🔒 Dec 15 2026 (owner MD YOUSUF KHAN OK, "হ্যাঁ ঠিক আছে এটা করে রাখো"): LOAD GUARD (Windows 1.8.6).
// After a fresh Store install the ROSE window sometimes stayed black (myrosebd.com/app never finished loading)
// until F5 was pressed. Now ROSE reloads itself — nobody has to press F5.
//  1) Rust side: if the main page has not finished loading in 15 s, load it again (up to 4 times, 15 s apart).
//  2) Page side (JS): if the page loaded but the app stayed empty (#root has nothing) for 12 s, reload once more
//     (at most 3 times per session, counted in sessionStorage so it can never loop).
// Own file; main.rs only adds `.on_page_load(loadguard::on_load)`, the init script and `loadguard::start(app)`.

use std::sync::atomic::{AtomicBool, Ordering};
use std::time::Duration;
use tauri::webview::{PageLoadEvent, PageLoadPayload};
use tauri::{AppHandle, Manager, WebviewWindow, Wry};

static LOADED: AtomicBool = AtomicBool::new(false);
const APP_URL: &str = "https://www.myrosebd.com/app";

pub const EMPTY_JS: &str = r#"(function(){
  if (!/(^|\.)myrosebd\.com$/.test(location.hostname)) return;
  setTimeout(function(){
    try{
      var r=document.getElementById('root');
      if (r && r.children.length) return;
      var n=+(sessionStorage.getItem('rose_reload')||0);
      if (n>=3) return;
      sessionStorage.setItem('rose_reload', String(n+1));
      location.reload();
    }catch(e){}
  }, 12000);
})();"#;

/// called by the main window's on_page_load
pub fn on_load(_w: WebviewWindow<Wry>, p: PageLoadPayload<'_>) {
    if p.event() == PageLoadEvent::Finished {
        let host = p.url().host_str().unwrap_or("");
        if host == "myrosebd.com" || host.ends_with(".myrosebd.com") {
            LOADED.store(true, Ordering::SeqCst);
        }
    }
}

/// watch the first load; reload the main window if it never finishes
pub fn start(app: &AppHandle) {
    let app = app.clone();
    std::thread::spawn(move || {
        for _ in 0..4 {
            std::thread::sleep(Duration::from_secs(15));
            if LOADED.load(Ordering::SeqCst) {
                return;
            }
            if let Some(w) = app.get_webview_window("main") {
                if let Ok(u) = APP_URL.parse() {
                    let _ = w.navigate(u);
                }
            }
        }
    });
}
