//! LOCKED (owner MD YOUSUF KHAN OK, Dec 3 2026 11:40 AM): FOLDERS & FILES on the PC — "আমার অমুক ফোল্ডারে গিয়ে একটা
//! ফাইল বানাও, এটা সেখানে সেভ করো". Like Microsoft UFO2 / Windows-Use (open source): file work goes through the
//! system itself (fast, exact), not by clicking File Explorer.
//! Safety: only his own folders (his user folder and other data drives); never Windows / Program Files / AppData;
//! NOTHING is ever deleted; an existing file is replaced only after his YES; no program / script files are written.
//! Own file; called from helper.rs run_job.
use serde_json::{json, Value};
use std::path::{Path, PathBuf};

type Out = (&'static str, Value, String);

fn s(v: &Value, k: &str) -> String {
    v.get(k).and_then(|x| x.as_str()).unwrap_or("").trim().to_string()
}

fn home() -> PathBuf {
    PathBuf::from(std::env::var("USERPROFILE").unwrap_or_else(|_| std::env::var("HOME").unwrap_or_default()))
}

const DENY: [&str; 9] = ["windows", "program files", "program files (x86)", "programdata", "appdata", "$recycle.bin", "system volume information", ".ssh", "recovery"];
const BAD_EXT: [&str; 14] = ["exe", "bat", "cmd", "ps1", "vbs", "js", "jse", "wsf", "reg", "lnk", "dll", "msi", "scr", "com"];

/// his folder? (inside his user folder, or on a data drive), never a system place
fn allowed(p: &Path) -> bool {
    let low = p.to_string_lossy().to_lowercase().replace('/', "\\");
    if low.split('\\').any(|c| DENY.contains(&c)) {
        return false;
    }
    let h = home().to_string_lossy().to_lowercase().replace('/', "\\");
    if !h.is_empty() && low.starts_with(&h) {
        return true;
    }
    let sys = std::env::var("SystemDrive").unwrap_or_else(|_| "c:".into()).to_lowercase();
    low.len() > 2 && low.as_bytes()[1] == b':' && !low.starts_with(&sys)
}

/// Dec 3 12:01 (owner test log: "ডেস্কটপ পাইনি"): on his PC Desktop / Documents / Pictures live inside OneDrive
pub fn known(sub: &str) -> PathBuf {
    let h = home();
    let plain = h.join(sub);
    if plain.exists() {
        return plain;
    }
    if let Ok(rd) = std::fs::read_dir(&h) {
        for e in rd.flatten() {
            let n = e.file_name().to_string_lossy().to_string();
            if n.to_lowercase().starts_with("onedrive") && e.path().join(sub).exists() {
                return e.path().join(sub);
            }
        }
    }
    plain
}

fn roots() -> Vec<PathBuf> {
    let h = home();
    let mut v: Vec<PathBuf> = ["Desktop", "Documents", "Downloads", "Pictures", "Music", "Videos"].iter().map(|d| known(d)).collect();
    if let Ok(rd) = std::fs::read_dir(&h) {
        for e in rd.flatten() {
            if e.file_name().to_string_lossy().to_lowercase().starts_with("onedrive") {
                v.push(e.path());
            }
        }
    }
    v.push(h.clone());
    for d in b'D'..=b'H' {
        let r = PathBuf::from(format!("{}:\\", d as char));
        if r.exists() {
            v.push(r);
        }
    }
    v
}

fn norm(t: &str) -> String {
    t.to_lowercase().chars().filter(|c| c.is_alphanumeric()).collect()
}

/// folders whose name matches (depth ≤ 4, at most 8)
fn find(name: &str) -> Vec<PathBuf> {
    let want = norm(name);
    let mut out: Vec<PathBuf> = Vec::new();
    if want.is_empty() {
        return out;
    }
    let mut stack: Vec<(PathBuf, u8)> = roots().into_iter().map(|r| (r, 0)).collect();
    let mut seen = 0u32;
    while let Some((dir, depth)) = stack.pop() {
        seen += 1;
        if seen > 20000 || out.len() >= 8 {
            break;
        }
        let Ok(rd) = std::fs::read_dir(&dir) else { continue };
        for e in rd.flatten() {
            let p = e.path();
            if !p.is_dir() {
                continue;
            }
            let n = e.file_name().to_string_lossy().to_string();
            if n.starts_with('.') || n.starts_with('$') || n.eq_ignore_ascii_case("node_modules") || !allowed(&p) {
                continue;
            }
            let nn = norm(&n);
            if nn == want || (want.len() >= 3 && nn.contains(&want)) {
                if !out.contains(&p) {
                    out.push(p.clone());
                }
            }
            if depth < 4 {
                stack.push((p, depth + 1));
            }
        }
    }
    // exact names first
    out.sort_by_key(|p| if norm(&p.file_name().map(|x| x.to_string_lossy().to_string()).unwrap_or_default()) == want { 0 } else { 1 });
    out
}

/// a folder from a full path, a known name (desktop, downloads…) or a search by name
fn folder(p: &Value) -> Result<PathBuf, Out> {
    let raw = s(p, "folder");
    let raw = if raw.is_empty() { s(p, "path") } else { raw };
    if raw.is_empty() {
        return Ok(known("Documents"));
    }
    let known_name = match raw.to_lowercase().as_str() {
        "desktop" | "ডেস্কটপ" => Some("Desktop"),
        "documents" | "ডকুমেন্টস" | "ডকুমেন্ট" => Some("Documents"),
        "downloads" | "ডাউনলোড" => Some("Downloads"),
        "pictures" | "ছবি" => Some("Pictures"),
        "music" => Some("Music"),
        "videos" => Some("Videos"),
        _ => None,
    };
    if let Some(k) = known_name {
        return Ok(known(k));
    }
    let given = PathBuf::from(&raw);
    if given.is_absolute() {
        return if allowed(&given) { Ok(given) } else { Err(("failed", json!({}), "নিরাপত্তার জন্য এই জায়গায় ROSE কাজ করে না।".into())) };
    }
    let hits = find(&raw);
    match hits.len() {
        0 => Err(("failed", json!({ "not_found": true }), format!("\"{}\" নামে কোনো ফোল্ডার পাইনি।", raw))),
        1 => Ok(hits[0].clone()),
        _ => {
            let exact: Vec<&PathBuf> = hits.iter().filter(|h| norm(&h.file_name().map(|x| x.to_string_lossy().to_string()).unwrap_or_default()) == norm(&raw)).collect();
            if exact.len() == 1 {
                return Ok(exact[0].clone());
            }
            let list: Vec<String> = hits.iter().map(|h| h.to_string_lossy().to_string()).collect();
            Err(("failed", json!({ "needs_choice": true, "options": list }), format!("\"{}\" নামে কয়েকটা ফোল্ডার আছে — কোনটা?", raw)))
        }
    }
}

fn clean_name(n: &str) -> String {
    n.chars().filter(|c| !"<>:\"/\\|?*".contains(*c)).collect::<String>().trim().trim_matches('.').to_string()
}

/// None = not a file job
pub fn run(kind: &str, p: &Value, yes: bool) -> Option<Out> {
    let ok = |t: String, v: Value| -> Out { ("done", v, t) };
    let no = |t: &str| -> Out { ("failed", json!({}), t.to_string()) };
    Some(match kind {
        "find_folder" => {
            let hits = find(&s(p, "name"));
            if hits.is_empty() {
                no("এই নামে কোনো ফোল্ডার পাইনি।")
            } else {
                let list: Vec<String> = hits.iter().map(|h| h.to_string_lossy().to_string()).collect();
                ok(format!("পেয়েছি: {}", list.join(" | ")), json!({ "folders": list }))
            }
        }
        "list_folder" => match folder(p) {
            Err(e) => e,
            Ok(f) => {
                let mut names: Vec<String> = std::fs::read_dir(&f).map(|r| r.flatten().map(|e| {
                    let n = e.file_name().to_string_lossy().to_string();
                    if e.path().is_dir() { format!("{}\\", n) } else { n }
                }).filter(|n| !n.starts_with('.') && !n.starts_with('$')).collect()).unwrap_or_default();
                names.sort();
                names.truncate(150);
                ok(format!("{} — {}টা জিনিস", f.to_string_lossy(), names.len()), json!({ "folder": f.to_string_lossy(), "items": names }))
            }
        },
        "make_folder" => match folder(&json!({ "folder": s(p, "parent") })) {
            Err(e) => e,
            Ok(parent) => {
                let name = clean_name(&s(p, "name"));
                if name.is_empty() {
                    return Some(no("নতুন ফোল্ডারের নাম পাইনি।"));
                }
                let f = parent.join(&name);
                if !allowed(&f) {
                    return Some(no("নিরাপত্তার জন্য এখানে ফোল্ডার বানাই না।"));
                }
                if f.exists() {
                    return Some(ok(format!("{} আগেই আছে।", f.to_string_lossy()), json!({ "folder": f.to_string_lossy() })));
                }
                match std::fs::create_dir_all(&f) {
                    Ok(_) => ok(format!("ফোল্ডার বানিয়েছি: {}", f.to_string_lossy()), json!({ "folder": f.to_string_lossy() })),
                    Err(e) => no(&format!("ফোল্ডার বানানো গেল না: {}", e)),
                }
            }
        },
        "write_file" => match folder(p) {
            Err(e) => e,
            Ok(dir) => {
                let mut name = clean_name(&s(p, "name"));
                if name.is_empty() {
                    name = "ROSE note.txt".into();
                }
                if !name.contains('.') {
                    name.push_str(".txt");
                }
                let ext = name.rsplit('.').next().unwrap_or("").to_lowercase();
                if BAD_EXT.contains(&ext.as_str()) {
                    return Some(no("নিরাপত্তার জন্য ROSE প্রোগ্রাম / স্ক্রিপ্ট ফাইল বানায় না।"));
                }
                let text = p.get("text").and_then(|x| x.as_str()).unwrap_or("").to_string();
                if text.len() > 2_000_000 {
                    return Some(no("লেখাটা খুব বড়।"));
                }
                let append = p.get("append").and_then(|x| x.as_bool()).unwrap_or(false);
                if !dir.exists() {
                    if let Err(e) = std::fs::create_dir_all(&dir) {
                        return Some(no(&format!("ফোল্ডার পাওয়া গেল না: {}", e)));
                    }
                }
                let f = dir.join(&name);
                if !allowed(&f) {
                    return Some(no("নিরাপত্তার জন্য এখানে ফাইল লিখি না।"));
                }
                if f.exists() && !append && !yes {
                    return Some(("failed", json!({ "needs_yes": true }), format!("{} আগেই আছে — নতুন লেখা দিয়ে বদলে দেব? হ্যাঁ বললে বদলাব।", name)));
                }
                let r = if append {
                    use std::io::Write;
                    std::fs::OpenOptions::new().create(true).append(true).open(&f).and_then(|mut h| h.write_all(format!("\n{}", text).as_bytes()))
                } else {
                    std::fs::write(&f, text.as_bytes())
                };
                match r {
                    Ok(_) => ok(format!("সেভ করেছি: {}", f.to_string_lossy()), json!({ "file": f.to_string_lossy() })),
                    Err(e) => no(&format!("সেভ করা গেল না: {}", e)),
                }
            }
        },
        // Dec 7 2026 (owner test: dragging a file in File Explorer did not move it): move a file into another folder
        // without the mouse. Never overwrites; never deletes.
        "move_file" => match folder(p) {
            Err(e) => e,
            Ok(src_dir) => {
                let name = clean_name(&s(p, "name"));
                if name.is_empty() {
                    return Some(no("কোন ফাইল সরাব বুঝিনি।"));
                }
                let src = src_dir.join(&name);
                if !src.exists() {
                    return Some(no(&format!("\"{}\" ফাইলটা {}-এ পাইনি।", name, src_dir.to_string_lossy())));
                }
                let dest_dir = match folder(&json!({ "folder": s(p, "to") })) {
                    Err(e) => return Some(e),
                    Ok(d) => d,
                };
                let dest = dest_dir.join(&name);
                if !allowed(&src) || !allowed(&dest) {
                    return Some(no("নিরাপত্তার জন্য এখানে ফাইল সরাই না।"));
                }
                if dest.exists() {
                    return Some(no(&format!("{}-এ এই নামে একটা ফাইল আগেই আছে, তাই সরাইনি।", dest_dir.to_string_lossy())));
                }
                match std::fs::rename(&src, &dest) {
                    Ok(_) => ok(format!("সরিয়েছি: {} → {}", name, dest_dir.to_string_lossy()), json!({ "file": dest.to_string_lossy() })),
                    Err(e) => no(&format!("সরানো গেল না: {}", e)),
                }
            }
        },
        "open_path" => match folder(p) {
            Err(e) => e,
            Ok(f) => {
                let file = clean_name(&s(p, "name"));
                let target = if file.is_empty() { f } else { f.join(file) };
                if !target.exists() {
                    return Some(no("এটা পাইনি।"));
                }
                let _ = std::process::Command::new("explorer.exe").arg(&target).spawn();
                ok(format!("খুলেছি: {}", target.to_string_lossy()), json!({}))
            }
        },
        _ => return None,
    })
}
