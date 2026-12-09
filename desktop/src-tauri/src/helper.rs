// ROSE PC helper, built into rose-desktop.exe (LOCKED, owner MD YOUSUF KHAN, Dec 2 2026 21:13).
// Replaces the hidden PowerShell script, which antivirus apps (Avast "IDP.Generic") blocked.
// Same jobs and the same safety rules as desktop/helper/rose_helper.ps1:
//   never deletes files; bank / mobile-money / password apps, sites and windows are blocked or hidden;
//   shutdown / restart / close app / Alt+F4 and Send-Delete-Pay-Post-Submit-Confirm buttons need his YES (confirmed_at);
//   only a short list of keys; jobs older than 2 minutes are dropped by the server.
use serde_json::{json, Value};
use std::path::{Path, PathBuf};
use std::process::Command;
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::Duration;

const URL: &str = "https://ukgwipazzjstjkdfaozg.supabase.co";
const KEY: &str = "sb_publishable_CRMgURG899vqIqUIsADWgw_p90ZliES"; // public key (same as the website)
const BLOCKED: [&str; 8] = ["bkash", "nagad", "rocket", "upay", "bank", "paypal", "wallet", "password"];
const DANGER: [&str; 28] = [
    "send", "delete", "remove", "pay", "purchase", "buy now", "place order", "confirm", "submit", "post", "publish", "transfer",
    "uninstall", "format", "erase", "পাঠান", "মুছ", "ডিলিট", "পেমেন্ট", "কিনুন", "অর্ডার", "কনফার্ম", "পোস্ট", "সাবমিট", "ট্রান্সফার",
    "আনইনস্টল", "শেয়ার", "share",
];

static RUNNING: AtomicBool = AtomicBool::new(false);

fn blocked(s: &str) -> bool {
    let l = s.to_lowercase();
    BLOCKED.iter().any(|b| l.contains(b))
}
fn danger(s: &str) -> bool {
    let l = s.to_lowercase();
    DANGER.iter().any(|b| l.contains(b))
}

fn log(dir: &Path, m: &str) {
    use std::io::Write;
    if let Ok(mut f) = std::fs::OpenOptions::new().create(true).append(true).open(dir.join("helper.log")) {
        let t = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map(|d| d.as_secs()).unwrap_or(0);
        let _ = writeln!(f, "{} {}", t, m);
    }
}

fn rpc(name: &str, body: Value) -> Result<Value, String> {
    let r = ureq::post(&format!("{}/rest/v1/rpc/{}", URL, name))
        .set("apikey", KEY)
        .set("Content-Type", "application/json")
        .timeout(Duration::from_secs(20))
        .send_json(body);
    match r {
        Ok(resp) => resp.into_json::<Value>().map_err(|e| e.to_string()),
        Err(ureq::Error::Status(_, resp)) => Err(resp.into_string().unwrap_or_default()),
        Err(e) => Err(e.to_string()),
    }
}

fn cfg_path(dir: &Path) -> PathBuf {
    dir.join("config.json")
}
pub fn load_cfg(dir: &Path) -> Option<(String, String)> {
    let s = std::fs::read_to_string(cfg_path(dir)).ok()?;
    let v: Value = serde_json::from_str(s.trim_start_matches('\u{feff}')).ok()?;
    let d = v.get("device_id")?.as_str()?.to_string();
    let t = v.get("token")?.as_str()?.to_string();
    if d.is_empty() || t.is_empty() {
        return None;
    }
    Some((d, t))
}

fn os_name() -> String {
    format!("Windows {}", std::env::consts::ARCH)
}
fn pc_name() -> String {
    std::env::var("COMPUTERNAME").unwrap_or_else(|_| "My PC".into())
}

/// Pair with a code made by the site (Allow), save config.json, start the loop.
pub fn pair(dir: &Path, code: &str) -> Result<(), String> {
    let r = rpc("rose_helper_pair", json!({ "p_code": code, "p_os": os_name(), "p_name": pc_name() }))?;
    let d = r.get("device_id").and_then(|x| x.as_str()).unwrap_or("").to_string();
    let t = r.get("token").and_then(|x| x.as_str()).unwrap_or("").to_string();
    if d.is_empty() || t.is_empty() {
        return Err("pair failed".into());
    }
    std::fs::write(cfg_path(dir), json!({ "device_id": d, "token": t }).to_string()).map_err(|e| e.to_string())?;
    log(dir, "paired");
    start(dir.to_path_buf());
    Ok(())
}

/// Start the job loop once (a second call does nothing).
pub fn start(dir: PathBuf) {
    if RUNNING.swap(true, Ordering::SeqCst) {
        return;
    }
    std::thread::spawn(move || {
        let mut screen = Screen::new();
        let mut fails = 0u64;
        // Dec 7 2026 (owner: "অনেকটা সময় লাগে"): while ROSE is working (a job in the last 90 s) she asks for the next
        // step every 0.3 s instead of every 2 s — each step was waiting up to 2 s for nothing
        let mut last_job = std::time::Instant::now() - Duration::from_secs(600);
        loop {
            let Some((dev, tok)) = load_cfg(&dir) else {
                std::thread::sleep(Duration::from_secs(3));
                continue;
            };
            match rpc("rose_helper_poll", json!({ "p_device": dev, "p_token": tok })) {
                Ok(Value::Array(jobs)) => {
                    fails = 0;
                    if !jobs.is_empty() {
                        last_job = std::time::Instant::now();
                    }
                    for j in jobs {
                        let id = j.get("id").and_then(|x| x.as_str()).unwrap_or("").to_string();
                        if id.is_empty() {
                            continue;
                        }
                        let (st, res, text) = run_job(&mut screen, &j);
                        log(&dir, &format!("{} -> {}", j.get("type").and_then(|x| x.as_str()).unwrap_or(""), st));
                        let _ = rpc(
                            "rose_helper_done",
                            json!({ "p_device": dev, "p_token": tok, "p_cmd": id, "p_status": st, "p_result": res, "p_text": text }),
                        );
                    }
                }
                Ok(_) => {}
                Err(e) => {
                    fails += 1;
                    if e.contains("Not paired") {
                        let _ = std::fs::remove_file(cfg_path(&dir));
                        log(&dir, "not paired any more");
                    } else if fails == 1 || fails % 20 == 0 {
                        log(&dir, &format!("poll error: {}", e.chars().take(200).collect::<String>()));
                    }
                    std::thread::sleep(Duration::from_secs((2 * fails).min(30)));
                    continue;
                }
            }
            if last_job.elapsed() < Duration::from_secs(90) {
                std::thread::sleep(Duration::from_millis(300));
            } else {
                std::thread::sleep(Duration::from_secs(2));
            }
        }
    });
}

// ---------------- jobs ----------------

fn s(v: &Value, k: &str) -> String {
    v.get(k).and_then(|x| x.as_str()).unwrap_or("").trim().to_string()
}

fn hidden(cmd: &mut Command) -> &mut Command {
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(0x0800_0000);
    }
    cmd
}

/// open an app / link / folder the normal Windows way (like double-clicking it)
fn shell_open(target: &str) -> Result<(), String> {
    hidden(Command::new("cmd").args(["/C", "start", ""]).arg(target)).spawn().map(|_| ()).map_err(|e| e.to_string())
}

fn app_target(name: &str) -> String {
    let n = name.to_lowercase();
    let m = [
        ("google chrome", "chrome"), ("chrome", "chrome"), ("ক্রোম", "chrome"), ("edge", "msedge"), ("word", "winword"), ("excel", "excel"),
        ("powerpoint", "powerpnt"), ("notepad", "notepad"), ("নোটপ্যাড", "notepad"), ("calculator", "calc"), ("calc", "calc"),
        ("ক্যালকুলেটর", "calc"), ("paint", "mspaint"), ("file explorer", "explorer"), ("explorer", "explorer"), ("settings", "ms-settings:"),
        ("সেটিংস", "ms-settings:"), ("vs code", "code"), ("vscode", "code"), ("whatsapp", "whatsapp:"), ("telegram", "telegram"),
        ("spotify", "spotify:"), ("camera", "microsoft.windows.camera:"), ("store", "ms-windows-store:"), ("youtube", "https://www.youtube.com"),
        ("ইউটিউব", "https://www.youtube.com"), ("facebook", "https://www.facebook.com"), ("ফেসবুক", "https://www.facebook.com"),
    ];
    for (k, v) in m {
        if n == k {
            return v.to_string();
        }
    }
    for (k, v) in m {
        if n.contains(k) {
            return v.to_string();
        }
    }
    name.to_string()
}

#[cfg(windows)]
pub(crate) mod win {
    #[link(name = "user32")]
    extern "system" {
        pub fn keybd_event(vk: u8, scan: u8, flags: u32, extra: usize);
    }
    #[link(name = "user32")]
    extern "system" {
        fn EnumWindows(cb: extern "system" fn(isize, isize) -> i32, l: isize) -> i32;
        fn IsWindowVisible(h: isize) -> i32;
        fn GetWindowTextW(h: isize, s: *mut u16, n: i32) -> i32;
        fn SetForegroundWindow(h: isize) -> i32;
        fn ShowWindow(h: isize, c: i32) -> i32;
        fn IsIconic(h: isize) -> i32;
        fn GetForegroundWindow() -> isize;
    }
    /// Dec 9 2026 (owner test: the bubble popped up and took the keyboard from Chrome in the middle of a song change):
    /// the window in front now, and putting it back in front (not ROSE's own window, not a minimized one)
    pub fn fg() -> isize { unsafe { GetForegroundWindow() } }
    pub fn back_to(h: isize) {
        if h == 0 { return; }
        unsafe {
            if IsIconic(h) != 0 { return; }
            let mut b = [0u16; 512];
            let n = GetWindowTextW(h, b.as_mut_ptr(), 512);
            let t = if n > 0 { String::from_utf16_lossy(&b[..n as usize]).to_lowercase() } else { String::new() };
            if t == "rose" || t.is_empty() { return; }
            keybd_event(0x12, 0, 0, 0);
            keybd_event(0x12, 0, 2, 0);
            SetForegroundWindow(h);
        }
    }
    static FOUND: std::sync::Mutex<Vec<(isize, String)>> = std::sync::Mutex::new(Vec::new());
    extern "system" fn each(h: isize, _l: isize) -> i32 {
        unsafe {
            if IsWindowVisible(h) == 0 { return 1; }
            let mut b = [0u16; 512];
            let n = GetWindowTextW(h, b.as_mut_ptr(), 512);
            if n > 0 { if let Ok(mut v) = FOUND.lock() { v.push((h, String::from_utf16_lossy(&b[..n as usize]))); } }
        }
        1
    }
    /// brings the first visible window whose title has `name` to the front (Alt tap lets Windows allow it)
    pub fn focus_title(name: &str, blocked: impl Fn(&str) -> bool) -> bool {
        if let Ok(mut v) = FOUND.lock() { v.clear(); }
        unsafe { EnumWindows(each, 0); }
        let n = name.to_lowercase();
        let list = FOUND.lock().map(|v| v.clone()).unwrap_or_default();
        for (h, t) in list {
            let tl = t.to_lowercase();
            // Dec 7 2026 (owner test: Chrome showing myrosebd.com — title "ROSE – … - Google Chrome" — was never brought
            // to the front, so every key went elsewhere): only ROSE's OWN window is skipped, not a browser page about ROSE
            let rose_app = tl.contains("rose") && !(tl.contains("chrome") || tl.contains("edge") || tl.contains("firefox") || tl.contains("opera"));
            if tl.contains(&n) && !rose_app && !blocked(&t) {
                unsafe {
                    if IsIconic(h) != 0 { ShowWindow(h, 9); }
                    keybd_event(0x12, 0, 0, 0);
                    keybd_event(0x12, 0, 2, 0);
                    SetForegroundWindow(h);
                }
                return true;
            }
        }
        false
    }
    /// Dec 3 2026 (owner): ROSE bubble › PC HOME = Win+D (show the desktop)
    pub fn win_d() {
        unsafe {
            keybd_event(0x5B, 0, 0, 0);
            keybd_event(0x44, 0, 0, 0);
            keybd_event(0x44, 0, 2, 0);
            keybd_event(0x5B, 0, 2, 0);
        }
    }
    pub fn tap(vk: u8, times: u32) {
        for _ in 0..times {
            unsafe {
                keybd_event(vk, 0, 0, 0);
                keybd_event(vk, 0, 2, 0);
            }
        }
    }
}
#[cfg(not(windows))]
pub(crate) mod win {
    pub fn win_d() {}
    pub fn tap(_vk: u8, _times: u32) {}
    pub fn focus_title(_n: &str, _b: impl Fn(&str) -> bool) -> bool { false }
    pub fn fg() -> isize { 0 }
    pub fn back_to(_h: isize) {}
}

fn run_job(screen: &mut Screen, j: &Value) -> (&'static str, Value, String) {
    let kind = s(j, "type").to_lowercase();
    let p = j.get("payload").cloned().unwrap_or(json!({}));
    let yes = j.get("confirmed_at").map(|x| !x.is_null()).unwrap_or(false);
    let ok = |t: &str| ("done", json!({}), t.to_string());
    let no = |t: &str| ("failed", json!({}), t.to_string());
    let need_yes = |t: String| ("failed", json!({ "needs_yes": true }), t);
    if ["shutdown", "restart", "close_app"].contains(&kind.as_str()) && !yes {
        return need_yes("এই কাজের জন্য আপনার 'হ্যাঁ' দরকার।".into());
    }
    // 🔒 Dec 9 2026 (owner): "py.*" jobs → the sealed Python helper (pyhelper.rs + desktop/pyhelper)
    if let Some(r) = crate::pyhelper::run(&kind, &p, yes, &|t: &str| blocked(t)) {
        return r;
    }
    // Dec 3 2026 (owner OK): folders & files (files.rs) — find / list / make folder / save a file / open
    if let Some(r) = crate::files::run(&kind, &p, yes) {
        return r;
    }
    // Dec 5 2026 (owner, items 8 + 9): open / print a file by name, install an app (findfile.rs)
    if let Some(r) = crate::findfile::run(&kind, &p, yes, &|t: &str| blocked(t)) {
        return r;
    }
    // Dec 5 2026 (owner): phone <-> PC text / photo / file (transfer.rs)
    if let Some(r) = crate::transfer::run(&kind, &p, &|t: &str| blocked(t)) {
        return r;
    }
    // Dec 5 2026 (owner): lock / sleep / brightness / battery / Wi-Fi & Bluetooth page / window (system.rs)
    if let Some(r) = crate::system::run(&kind, &p, yes) {
        return r;
    }
    // Dec 3 12:48 (owner OK): a picture of the screen and a click by place (vision.rs)
    if let Some(r) = crate::vision::run(&kind, &p, &|t: &str| blocked(t)) {
        return r;
    }
    match kind.as_str() {
        "open_app" => {
            let name = s(&p, "name");
            if name.is_empty() {
                return no("কোন অ্যাপ খুলব, নাম পাইনি।");
            }
            if blocked(&name) {
                return no("নিরাপত্তার জন্য ব্যাংক/টাকার অ্যাপ ROSE খোলে না।");
            }
            match shell_open(&app_target(&name)) {
                Ok(_) => ok(&format!("{} খুলেছি।", name)),
                Err(e) => no(&format!("{} খোলা গেল না: {}", name, e)),
            }
        }
        "close_app" => {
            let name = s(&p, "name");
            let mut exe = app_target(&name).trim_end_matches(':').to_string();
            if exe.starts_with("http") || exe.is_empty() {
                return no("এটা বন্ধ করতে পারলাম না।");
            }
            if !exe.to_lowercase().ends_with(".exe") {
                exe.push_str(".exe");
            }
            let _ = hidden(Command::new("taskkill").args(["/IM", &exe])).status();
            ok(&format!("{} বন্ধ করেছি।", name))
        }
        "open_folder" => {
            let k = s(&p, "name").to_lowercase();
            let sub = match k.as_str() {
                "downloads" | "ডাউনলোড" => "Downloads",
                "documents" | "ডকুমেন্টস" => "Documents",
                "desktop" | "ডেস্কটপ" => "Desktop",
                "pictures" | "ছবি" => "Pictures",
                "music" | "গান" => "Music",
                "videos" | "ভিডিও" => "Videos",
                _ => "",
            };
            let home = std::env::var("USERPROFILE").unwrap_or_default();
            // Dec 3 12:01: Desktop / Documents inside OneDrive too (files.rs known)
            let f = if sub.is_empty() { PathBuf::from(&home).join(&k) } else { crate::files::known(sub) };
            if !f.exists() {
                return no("এই ফোল্ডার পাইনি।");
            }
            let _ = hidden(Command::new("explorer.exe").arg(&f)).spawn();
            ok(&format!("{} ফোল্ডার খুলেছি।", if sub.is_empty() { k.as_str() } else { sub }))
        }
        "open_url" => {
            let u = s(&p, "url");
            if !(u.starts_with("https://") || u.starts_with("http://")) {
                return no("লিংকটা ঠিক নয়।");
            }
            if blocked(&u) {
                return no("নিরাপত্তার জন্য ব্যাংক/টাকার সাইট ROSE খোলে না।");
            }
            match shell_open(&u) {
                Ok(_) => ok("লিংক খুলেছি।"),
                Err(e) => no(&e),
            }
        }
        "volume" => match s(&p, "action").to_lowercase().as_str() {
            "up" => {
                win::tap(0xAF, 5);
                ok("আওয়াজ বাড়িয়েছি।")
            }
            "down" => {
                win::tap(0xAE, 5);
                ok("আওয়াজ কমিয়েছি।")
            }
            _ => {
                win::tap(0xAD, 1);
                ok("মিউট/আনমিউট করেছি।")
            }
        },
        "media" => match s(&p, "action").to_lowercase().as_str() {
            "next" => {
                win::tap(0xB0, 1);
                ok("পরের গান দিয়েছি।")
            }
            "prev" => {
                win::tap(0xB1, 1);
                ok("আগের গান দিয়েছি।")
            }
            "stop" => {
                win::tap(0xB2, 1);
                ok("বন্ধ করেছি।")
            }
            _ => {
                win::tap(0xB3, 1);
                ok("চালু/বন্ধ করেছি।")
            }
        },
        "type_text" => match screen.type_text(None, &s(&p, "text"), false) {
            Ok(_) => ok("লিখে দিয়েছি।"),
            Err(e) => no(&e),
        },
        "type_into" => {
            let i = p.get("i").and_then(|x| x.as_i64()).unwrap_or(-1);
            let enter = p.get("enter").and_then(|x| x.as_bool()).unwrap_or(false);
            match screen.type_text(if i >= 0 { Some(i as usize) } else { None }, &s(&p, "text"), enter) {
                Ok(_) => ok("লিখে দিয়েছি।"),
                Err(e) => no(&e),
            }
        }
        "screenshot" => match screenshot() {
            Ok(path) => ("done", json!({ "path": path }), "স্ক্রিনশট সেভ হয়েছে: Pictures\\ROSE".to_string()),
            Err(e) => no(&e),
        },
        "read_screen" => {
            std::thread::sleep(Duration::from_millis(300));
            match screen.read() {
                Ok(v) => {
                    let t = format!("জানালা: {}", v.get("title").and_then(|x| x.as_str()).unwrap_or(""));
                    ("done", v, t)
                }
                Err(e) => no(&e),
            }
        }
        "click" => {
            let i = p.get("i").and_then(|x| x.as_i64()).unwrap_or(-1);
            let dbl = p.get("double").and_then(|x| x.as_bool()).unwrap_or(false);
            match screen.click(i, dbl, yes) {
                Ok(t) => ok(&t),
                Err((t, ask)) => {
                    if ask {
                        need_yes(t)
                    } else {
                        no(&t)
                    }
                }
            }
        }
        "key" => {
            let k = s(&p, "keys");
            let map = [
                ("{ENTER}", "{enter}"), ("{TAB}", "{tab}"), ("{ESC}", "{esc}"), ("{BACKSPACE}", "{back}"), ("{UP}", "{up}"), ("{DOWN}", "{down}"),
                ("{LEFT}", "{left}"), ("{RIGHT}", "{right}"), ("{PGUP}", "{page_up}"), ("{PGDN}", "{page_down}"), ("{HOME}", "{home}"),
                ("{END}", "{end}"), ("^a", "{ctrl}a"), ("^c", "{ctrl}c"), ("^v", "{ctrl}v"), ("^f", "{ctrl}f"), ("^t", "{ctrl}t"), ("^w", "{ctrl}w"),
                ("^l", "{ctrl}l"), ("^s", "{ctrl}s"), ("^z", "{ctrl}z"), ("^n", "{ctrl}n"), ("^o", "{ctrl}o"), ("^h", "{ctrl}h"), ("{DELETE}", "{delete}"), ("%{TAB}", "{alt}{tab}"), ("%{F4}", "{alt}{F4}"), ("{F5}", "{F5}"),
                // Dec 7 2026 (owner): YouTube next video (Shift+N) and its search box (/), right there on the page
                ("+n", "{shift}n"), ("/", "/"), ("{F}", "f"), ("{K}", "k"),
            ];
            let Some((_, real)) = map.iter().find(|(a, _)| *a == k) else {
                return no("এই কী ROSE চাপে না।");
            };
            if k == "%{F4}" && !yes {
                return need_yes("জানালা বন্ধের আগে আপনার 'হ্যাঁ' দরকার।".into());
            }
            match uiautomation::inputs::Keyboard::new().send_keys(real) {
                Ok(_) => {
                    std::thread::sleep(Duration::from_millis(400));
                    ok("কী চেপেছি।")
                }
                Err(e) => no(&e.to_string()),
            }
        }
        "scroll" => {
            let up = s(&p, "dir") == "up";
            crate::vision::wheel_fg(up);
            ok("স্ক্রল করেছি।")
        }
        "focus_app" => {
            let name = s(&p, "name");
            if blocked(&name) {
                return no("নিরাপত্তার জন্য এটা ROSE খোলে না।");
            }
            if win::focus_title(&name, blocked) || screen.focus(&name) {
                std::thread::sleep(Duration::from_millis(400));
                ok(&format!("{} সামনে এনেছি।", name))
            } else {
                no(&format!("{} খোলা পাইনি।", name))
            }
        }
        "shutdown" => {
            let _ = hidden(Command::new("shutdown").args(["/s", "/t", "30"])).spawn();
            ok("৩০ সেকেন্ড পর কম্পিউটার বন্ধ হবে।")
        }
        "restart" => {
            let _ = hidden(Command::new("shutdown").args(["/r", "/t", "30"])).spawn();
            ok("৩০ সেকেন্ড পর রিস্টার্ট হবে।")
        }
        "cancel_shutdown" => {
            let _ = hidden(Command::new("shutdown").arg("/a")).spawn();
            ok("বন্ধ হওয়া বাতিল করেছি।")
        }
        "system_info" => ("done", json!({ "pc": pc_name(), "os": os_name() }), format!("PC: {}", pc_name())),
        _ => no(&format!("'{}' কাজটা ROSE এখনো জানে না।", kind)),
    }
}

fn screenshot() -> Result<String, String> {
    let mons = xcap::Monitor::all().map_err(|e| e.to_string())?;
    let m = mons.iter().find(|m| m.is_primary().unwrap_or(false)).or(mons.first()).ok_or("no screen")?;
    let img = m.capture_image().map_err(|e| e.to_string())?;
    let home = std::env::var("USERPROFILE").unwrap_or_default();
    let dir = PathBuf::from(home).join("Pictures").join("ROSE");
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    let t = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map(|d| d.as_secs()).unwrap_or(0);
    let path = dir.join(format!("screenshot {}.png", t));
    img.save(&path).map_err(|e| e.to_string())?;
    Ok(path.to_string_lossy().to_string())
}

// ---------------- the open window (UI Automation) ----------------

struct El {
    x: i32,
    y: i32,
    name: String,
    el: uiautomation::UIElement,
}

struct Screen {
    ua: Option<uiautomation::UIAutomation>,
    els: Vec<El>,
}

impl Screen {
    fn new() -> Self {
        Screen { ua: uiautomation::UIAutomation::new().ok(), els: Vec::new() }
    }

    fn read(&mut self) -> Result<Value, String> {
        let ua = self.ua.as_ref().ok_or("UI Automation not available")?;
        #[cfg(windows)]
        let fg = {
            #[link(name = "user32")]
            extern "system" {
                fn GetForegroundWindow() -> isize;
            }
            unsafe { GetForegroundWindow() }
        };
        #[cfg(not(windows))]
        let fg: isize = 0;
        let root = ua.element_from_handle(uiautomation::types::Handle::from(fg)).map_err(|e| e.to_string())?;
        let title = root.get_name().unwrap_or_default();
        self.els.clear();
        if blocked(&title) {
            return Ok(json!({ "title": "(hidden for safety)", "blocked": true, "elements": [] }));
        }
        let cond = ua.create_true_condition().map_err(|e| e.to_string())?;
        let all = root.find_all(uiautomation::types::TreeScope::Descendants, &cond).map_err(|e| e.to_string())?;
        let mut out = Vec::new();
        for e in all {
            if self.els.len() >= 160 {
                break;
            }
            if e.is_offscreen().unwrap_or(true) {
                continue;
            }
            let Ok(r) = e.get_bounding_rectangle() else { continue };
            if r.get_width() < 4 || r.get_height() < 4 {
                continue;
            }
            let t = e.get_control_type().map(|c| format!("{:?}", c)).unwrap_or_default();
            let mut name: String = e.get_name().unwrap_or_default().chars().take(80).collect();
            let val: String = e
                .get_pattern::<uiautomation::patterns::UIValuePattern>()
                .and_then(|v| v.get_value())
                .map(|v| v.chars().take(60).collect())
                .unwrap_or_default();
            let skip_types = ["Pane", "Group", "Custom", "Separator", "Thumb", "ScrollBar", "Image", "TitleBar"];
            if skip_types.contains(&t.as_str()) && name.is_empty() {
                continue;
            }
            if name.is_empty() && val.is_empty() && !["Edit", "Document", "ComboBox"].contains(&t.as_str()) {
                continue;
            }
            if blocked(&name) {
                name = "(hidden)".into();
            }
            let i = self.els.len();
            // Dec 7 2026 (owner OK): the box of each element (screen pixels) so ROSE can draw numbered marks on the picture
            // (Set-of-Marks, Microsoft) and pick a NUMBER instead of guessing a spot
            out.push(json!({ "i": i, "type": t, "name": name, "value": val, "r": [r.get_left(), r.get_top(), r.get_width(), r.get_height()] }));
            self.els.push(El { x: r.get_left() + r.get_width() / 2, y: r.get_top() + r.get_height() / 2, name, el: e });
        }
        Ok(json!({ "title": title, "elements": out }))
    }

    fn click(&mut self, i: i64, dbl: bool, yes: bool) -> Result<String, (String, bool)> {
        if i < 0 || i as usize >= self.els.len() {
            return Err(("আগে স্ক্রিন পড়তে হবে (read_screen)।".into(), false));
        }
        let el = &self.els[i as usize];
        if danger(&el.name) && !yes {
            return Err((format!("'{}' চাপার আগে আপনার 'হ্যাঁ' দরকার।", el.name), true));
        }
        if blocked(&el.name) || el.name == "(hidden)" {
            return Err(("নিরাপত্তার জন্য এটা ROSE চাপে না।".into(), false));
        }
        // Dec 7 2026 (owner): the pointer glides to the button first, so he sees where ROSE presses
        crate::vision::glide(el.x, el.y);
        let mut done = false;
        if !dbl {
            if let Ok(ip) = el.el.get_pattern::<uiautomation::patterns::UIInvokePattern>() {
                done = ip.invoke().is_ok();
            }
        }
        if !done {
            let m = uiautomation::inputs::Mouse::new();
            let pt = uiautomation::types::Point::new(el.x, el.y);
            let r = if dbl { m.double_click(pt) } else { m.click(pt) };
            r.map_err(|e| (e.to_string(), false))?;
        }
        std::thread::sleep(Duration::from_millis(600));
        Ok(format!("চাপ দিয়েছি: {}", el.name))
    }

    fn type_text(&mut self, i: Option<usize>, text: &str, enter: bool) -> Result<(), String> {
        if let Some(i) = i {
            if let Some(el) = self.els.get(i) {
                crate::vision::glide(el.x, el.y);
                if el.el.set_focus().is_err() {
                    let _ = uiautomation::inputs::Mouse::new().click(uiautomation::types::Point::new(el.x, el.y));
                }
                std::thread::sleep(Duration::from_millis(250));
            }
        }
        // Dec 7 2026 (owner: "the mouse stays in one place and the writing happens somewhere else"): with no box
        // named, the pointer glides to the box that has the focus (address bar, search box) before ROSE writes
        if i.is_none() {
            if let Some(ua) = self.ua.as_ref() {
                if let Ok(f) = ua.get_focused_element() {
                    if let Ok(r) = f.get_bounding_rectangle() {
                        let (x, y) = (r.get_left() + r.get_width() / 2, r.get_top() + r.get_height() / 2);
                        if r.get_width() > 4 && r.get_height() > 4 {
                            crate::vision::glide(x, y);
                        }
                    }
                }
            }
        }
        let kb = uiautomation::inputs::Keyboard::new();
        kb.send_text(text).map_err(|e| e.to_string())?;
        if enter {
            std::thread::sleep(Duration::from_millis(200));
            kb.send_keys("{enter}").map_err(|e| e.to_string())?;
        }
        Ok(())
    }

    fn focus(&mut self, name: &str) -> bool {
        let Some(ua) = self.ua.as_ref() else { return false };
        let n = name.to_lowercase();
        let Ok(root) = ua.get_root_element() else { return false };
        let Ok(cond) = ua.create_true_condition() else { return false };
        let Ok(wins) = root.find_all(uiautomation::types::TreeScope::Children, &cond) else { return false };
        for w in wins {
            let t = w.get_name().unwrap_or_default();
            if !t.is_empty() && t.to_lowercase().contains(&n) && !blocked(&t) {
                let _ = w.set_focus();
                std::thread::sleep(Duration::from_millis(400));
                return true;
            }
        }
        false
    }
}
