//! LOCKED (owner MD YOUSUF KHAN, Dec 5 2026, "সব কিছু এড করো"): PC system jobs from ROSE —
//! lock / sleep (his YES first), screen brightness, battery, Wi-Fi & Bluetooth page, window big / small / desktop,
//! close tab. Own file; called from helper.rs run_job. Nothing here deletes, sends or pays anything.
use serde_json::{json, Value};
use std::process::Command;

type R = (&'static str, Value, String);
fn ok(t: &str) -> R { ("done", json!({}), t.to_string()) }
fn no(t: &str) -> R { ("failed", json!({}), t.to_string()) }
fn s(p: &Value, k: &str) -> String { p.get(k).and_then(|x| x.as_str()).unwrap_or("").to_string() }

fn hidden(cmd: &mut Command) -> &mut Command {
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(0x0800_0000);
    }
    cmd
}

#[cfg(windows)]
mod w {
    #[repr(C)]
    pub struct Power { pub ac: u8, pub flag: u8, pub pct: u8, pub saver: u8, pub life: u32, pub full: u32 }
    #[link(name = "kernel32")]
    extern "system" { pub fn GetSystemPowerStatus(p: *mut Power) -> i32; }
    #[link(name = "user32")]
    extern "system" {
        pub fn LockWorkStation() -> i32;
        pub fn keybd_event(vk: u8, scan: u8, flags: u32, extra: usize);
    }
    /// Win + one key (e.g. Win+Up = make the window big)
    pub fn win_plus(vk: u8) {
        unsafe {
            keybd_event(0x5B, 0, 0, 0);
            keybd_event(vk, 0, 0, 0);
            keybd_event(vk, 0, 2, 0);
            keybd_event(0x5B, 0, 2, 0);
        }
    }
    pub fn ctrl_plus(vk: u8) {
        unsafe {
            keybd_event(0x11, 0, 0, 0);
            keybd_event(vk, 0, 0, 0);
            keybd_event(vk, 0, 2, 0);
            keybd_event(0x11, 0, 2, 0);
        }
    }
}

fn ps(script: &str) -> Result<String, String> {
    let o = hidden(Command::new("powershell").args(["-NoProfile", "-NonInteractive", "-Command", script])).output().map_err(|e| e.to_string())?;
    if o.status.success() { Ok(String::from_utf8_lossy(&o.stdout).trim().to_string()) } else { Err(String::from_utf8_lossy(&o.stderr).chars().take(160).collect()) }
}

fn brightness_now() -> Option<i64> {
    ps("(Get-CimInstance -Namespace root/WMI -ClassName WmiMonitorBrightness | Select-Object -First 1).CurrentBrightness").ok()?.parse().ok()
}

/// Some(result) when this file knows the job, None = not ours.
pub fn run(kind: &str, p: &Value, yes: bool) -> Option<R> {
    #[cfg(not(windows))]
    {
        let _ = (p, yes);
        return if ["lock_pc", "sleep_pc", "brightness", "battery", "radio_page", "window"].contains(&kind) { Some(no("শুধু Windows-এ চলে।")) } else { None };
    }
    #[cfg(windows)]
    {
        let need = |t: &str| -> R { ("failed", json!({ "needs_yes": true }), t.to_string()) };
        Some(match kind {
            "lock_pc" => {
                if !yes { return Some(need("পিসি লক করব? হ্যাঁ বললে করব।")); }
                if unsafe { w::LockWorkStation() } != 0 { ok("পিসি লক করেছি।") } else { no("লক করা গেল না।") }
            }
            "sleep_pc" => {
                if !yes { return Some(need("পিসি স্লিপে পাঠাব? তারপর ফোন থেকে আর চালানো যাবে না, যতক্ষণ না কেউ পিসি জাগায়।")); }
                let _ = hidden(Command::new("rundll32.exe").args(["powrprof.dll,SetSuspendState", "0,1,0"])).spawn();
                ok("পিসি স্লিপে পাঠাচ্ছি।")
            }
            "brightness" => {
                let act = s(p, "action");
                let Some(cur) = brightness_now() else { return Some(no("এই স্ক্রিনের আলো ROSE বদলাতে পারে না (বাইরের মনিটর হলে মনিটরের বাটনে)।")); };
                let want: i64 = match act.as_str() {
                    "up" => (cur + 20).min(100),
                    "down" => (cur - 20).max(5),
                    "max" => 100,
                    "min" => 5,
                    v => v.parse::<i64>().map(|n| n.clamp(5, 100)).unwrap_or(cur),
                };
                match ps(&format!("(Get-CimInstance -Namespace root/WMI -ClassName WmiMonitorBrightnessMethods | Select-Object -First 1) | Invoke-CimMethod -MethodName WmiSetBrightness -Arguments @{{Timeout=1;Brightness={}}} | Out-Null", want)) {
                    Ok(_) => ok(&format!("স্ক্রিনের আলো {}% করেছি।", want)),
                    Err(e) => no(&format!("আলো বদলানো গেল না: {}", e)),
                }
            }
            "battery" => {
                let mut pw = w::Power { ac: 255, flag: 0, pct: 255, saver: 0, life: 0, full: 0 };
                if unsafe { w::GetSystemPowerStatus(&mut pw) } == 0 || pw.pct == 255 { return Some(ok("এই পিসিতে ব্যাটারি নেই, সরাসরি বিদ্যুতে চলছে।")); }
                let plug = if pw.ac == 1 { "চার্জারে লাগানো আছে" } else { "চার্জারে নেই, ব্যাটারিতে চলছে" };
                ("done", json!({ "percent": pw.pct, "charger": pw.ac == 1 }), format!("চার্জ {}%, {}।", pw.pct, plug))
            }
            // Wi-Fi / Bluetooth on-off needs admin rights in Windows; ROSE opens the right page with one big switch
            "radio_page" => {
                let page = if s(p, "name") == "bluetooth" { "ms-settings:bluetooth" } else { "ms-settings:network-wifi" };
                let _ = hidden(Command::new("cmd").args(["/C", "start", "", page])).spawn();
                ok(if page.ends_with("bluetooth") { "Bluetooth-এর পাতা খুলেছি, উপরের সুইচে চালু/বন্ধ।" } else { "Wi-Fi-এর পাতা খুলেছি, উপরের সুইচে চালু/বন্ধ।" })
            }
            "window" => match s(p, "action").as_str() {
                "max" => { w::win_plus(0x26); ok("জানালা বড় করেছি।") }
                "min" => { w::win_plus(0x28); w::win_plus(0x28); ok("জানালা ছোট করেছি।") }
                "desktop" => { w::win_plus(0x44); ok("সব জানালা সরিয়ে ডেস্কটপ দেখাচ্ছি।") }
                "close_tab" => { w::ctrl_plus(0x57); ok("ট্যাবটা বন্ধ করেছি।") }
                "next_tab" => { w::ctrl_plus(0x09); ok("পরের ট্যাবে গেছি।") }
                _ => no("এই জানালার কাজ ROSE জানে না।"),
            },
            _ => return None,
        })
    }
}
