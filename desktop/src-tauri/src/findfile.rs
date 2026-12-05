//! LOCKED (owner MD YOUSUF KHAN, Dec 5 2026, items 8 + 9): "অমুক ফাইলটা খোলো / প্রিন্ট করো" — finds a file by
//! part of its name in his own folders (Desktop, Documents, Downloads, Pictures, Videos, Music; 4 levels deep) and
//! opens it; print only after his YES. install_app: "অমুক অ্যাপ ইনস্টল করো" with winget, only after his YES (the
//! app's licence is accepted with that YES; Windows may still ask on the PC). Never deletes. Own file; helper.rs.
use serde_json::{json, Value};
use std::path::{Path, PathBuf};
use std::process::Command;

type R = (&'static str, Value, String);
fn no(t: &str) -> R { ("failed", json!({}), t.to_string()) }
fn s(p: &Value, k: &str) -> String { p.get(k).and_then(|x| x.as_str()).unwrap_or("").to_string() }
const BAD: [&str; 9] = ["exe", "bat", "cmd", "ps1", "vbs", "js", "msi", "reg", "scr"];

fn hidden(cmd: &mut Command) -> &mut Command {
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(0x0800_0000);
    }
    cmd
}

fn walk(dir: &Path, want: &str, depth: u32, out: &mut Vec<(u64, PathBuf)>) {
    if depth > 4 || out.len() > 200 { return; }
    let Ok(rd) = std::fs::read_dir(dir) else { return };
    for e in rd.flatten() {
        let n = e.file_name().to_string_lossy().to_string();
        if n.starts_with('.') || n.starts_with('$') || n.eq_ignore_ascii_case("node_modules") || n.eq_ignore_ascii_case("AppData") { continue; }
        let p = e.path();
        if p.is_dir() { walk(&p, want, depth + 1, out); continue; }
        if n.to_lowercase().contains(want) {
            let t = e.metadata().ok().and_then(|m| m.modified().ok()).and_then(|x| x.duration_since(std::time::UNIX_EPOCH).ok()).map(|x| x.as_secs()).unwrap_or(0);
            out.push((t, p));
        }
    }
}

fn find(name: &str, blocked: &dyn Fn(&str) -> bool) -> Vec<PathBuf> {
    let want = name.trim().to_lowercase();
    if want.chars().count() < 2 { return vec![]; }
    let mut hits = Vec::new();
    for sub in ["Desktop", "Documents", "Downloads", "Pictures", "Videos", "Music"] {
        walk(&crate::files::known(sub), &want, 0, &mut hits);
    }
    hits.sort_by(|a, b| b.0.cmp(&a.0));
    hits.into_iter().map(|x| x.1).filter(|p| {
        let n = p.file_name().map(|x| x.to_string_lossy().to_lowercase()).unwrap_or_default();
        let ext = n.rsplit('.').next().unwrap_or("").to_string();
        !BAD.contains(&ext.as_str()) && !blocked(&n)
    }).take(5).collect()
}

pub fn run(kind: &str, p: &Value, yes: bool, blocked: &dyn Fn(&str) -> bool) -> Option<R> {
    Some(match kind {
        "open_file" | "print_file" => {
            let name = s(p, "name");
            let hits = find(&name, blocked);
            let Some(f) = hits.first().cloned() else { return Some(no(&format!("\"{}\" নামে কোনো ফাইল পাইনি।", name))) };
            let shown = f.file_name().map(|x| x.to_string_lossy().to_string()).unwrap_or_default();
            if kind == "print_file" {
                if !yes { return Some(("failed", json!({ "needs_yes": true }), format!("{} প্রিন্টারে পাঠাব? হ্যাঁ বললে পাঠাব।", shown))); }
                let script = format!("Start-Process -FilePath '{}' -Verb Print", f.to_string_lossy().replace('\'', "''"));
                return Some(match hidden(Command::new("powershell").args(["-NoProfile", "-NonInteractive", "-Command", &script])).status() {
                    Ok(st) if st.success() => ("done", json!({}), format!("{} প্রিন্টারে পাঠিয়েছি।", shown)),
                    _ => no("প্রিন্ট করা গেল না (প্রিন্টার চালু আছে কি না দেখুন)।"),
                });
            }
            let _ = hidden(Command::new("cmd").args(["/C", "start", ""]).arg(&f)).spawn();
            let others: Vec<String> = hits.iter().skip(1).map(|h| h.file_name().map(|x| x.to_string_lossy().to_string()).unwrap_or_default()).collect();
            ("done", json!({ "file": f.to_string_lossy(), "others": others }), if others.is_empty() { format!("{} খুলেছি।", shown) } else { format!("{} খুলেছি। একই নামে আরও আছে: {}", shown, others.join(", ")) })
        }
        "install_app" => {
            let name = s(p, "name");
            let safe: String = name.chars().filter(|c| c.is_alphanumeric() || " .-+_".contains(*c)).collect();
            if safe.trim().len() < 2 { return Some(no("কোন অ্যাপ ইনস্টল করব, নাম পাইনি।")); }
            if blocked(&safe) { return Some(no("নিরাপত্তার জন্য এই অ্যাপ ROSE ইনস্টল করে না।")); }
            if !yes { return Some(("failed", json!({ "needs_yes": true }), format!("পিসিতে {} ইনস্টল করব? হ্যাঁ বললে অ্যাপটার শর্ত মেনে ইনস্টল শুরু করব।", safe.trim()))); }
            let q = safe.trim().to_string();
            std::thread::spawn(move || {
                let _ = hidden(Command::new("winget").args(["install", &q, "--silent", "--accept-source-agreements", "--accept-package-agreements"])).status();
            });
            ("done", json!({}), format!("{} ইনস্টল শুরু করেছি, কয়েক মিনিট লাগতে পারে।", safe.trim()))
        }
        _ => return None,
    })
}
