// 🔒 ROSE Python helper bridge (owner MD YOUSUF KHAN, Dec 9 2026 22:39: "প্রত্যেকটা জায়গায় সিকিউরিটি থাকবে"). LOCKED.
// Jobs whose type starts with "py." go to the Python helper (desktop/pyhelper) that ships inside ROSE (folder rose-py).
// Security layers here (the helper adds its own gate, see pyhelper/rose_py/security.py):
//   1. SEAL: the build bakes the SHA-256 of rose-py/MANIFEST.sha256 into ROSE.exe. Before every start ROSE checks that
//      hash, then the hash of EVERY file the manifest lists, and that no extra file was added. Anything changed or
//      planted → the helper is NOT started (a virus can't ride in it).
//   2. NO PORT: ROSE talks to it only over its own private stdin/stdout pipes. Nothing listens on the network.
//   3. TOKEN: a fresh random token each start; every request carries it.
//   4. CLEAN START: python.exe -I (isolated: no PYTHONPATH, no user site folder), a near-empty environment, no window,
//      below-normal priority; it dies when ROSE closes the pipe.
//   5. The same blocked words as the Rust helper are refused here too, before anything is sent.
use serde_json::{json, Value};
use sha2::{Digest, Sha256};
use std::collections::{HashMap, HashSet};
use std::io::{BufRead, BufReader, Write};
use std::path::{Path, PathBuf};
use std::process::{Child, ChildStdin, Command, Stdio};
use std::sync::mpsc::{channel, Receiver};
use std::sync::Mutex;
use std::time::Duration;

const SEAL: Option<&str> = option_env!("ROSE_PY_MANIFEST_SHA256");

struct Py {
    child: Child,
    stdin: ChildStdin,
    rx: Receiver<String>,
    token: String,
    next: u64,
}

static PY: Mutex<Option<Py>> = Mutex::new(None);
static BROKEN: Mutex<Option<String>> = Mutex::new(None);

fn dir() -> Option<PathBuf> {
    std::env::current_exe().ok()?.parent().map(|p| p.join("rose-py"))
}

fn sha(path: &Path) -> Result<String, String> {
    let mut f = std::fs::File::open(path).map_err(|e| e.to_string())?;
    let mut h = Sha256::new();
    std::io::copy(&mut f, &mut h).map_err(|e| e.to_string())?;
    Ok(format!("{:x}", h.finalize()))
}

fn walk(base: &Path, d: &Path, out: &mut Vec<String>) {
    if let Ok(rd) = std::fs::read_dir(d) {
        for e in rd.flatten() {
            let p = e.path();
            if p.is_dir() {
                walk(base, &p, out);
            } else if let Ok(rel) = p.strip_prefix(base) {
                out.push(rel.to_string_lossy().replace('\\', "/"));
            }
        }
    }
}

/// layer 1: every file exactly as built, nothing added
fn sealed(d: &Path) -> Result<(), String> {
    let want = SEAL.ok_or("this ROSE build has no Python helper")?;
    let man = d.join("MANIFEST.sha256");
    if sha(&man)? != want {
        return Err("manifest changed".into());
    }
    let text = std::fs::read_to_string(&man).map_err(|e| e.to_string())?;
    let mut listed: HashMap<String, String> = HashMap::new();
    for line in text.lines() {
        if let Some((h, f)) = line.split_once("  ") {
            listed.insert(f.trim().to_string(), h.trim().to_lowercase());
        }
    }
    let mut found = Vec::new();
    walk(d, d, &mut found);
    let found: HashSet<String> = found.into_iter().filter(|f| f != "MANIFEST.sha256" && !f.contains("__pycache__")).collect();
    for f in &found {
        if !listed.contains_key(f) {
            return Err(format!("extra file: {}", f));
        }
    }
    for (f, h) in &listed {
        if sha(&d.join(f))? != *h {
            return Err(format!("changed file: {}", f));
        }
    }
    Ok(())
}

fn token() -> String {
    use std::collections::hash_map::RandomState;
    use std::hash::{BuildHasher, Hasher};
    let mut s = String::new();
    for i in 0..4u64 {
        let mut h = RandomState::new().build_hasher(); // seeded by the OS's random source
        h.write_u64(i ^ std::process::id() as u64);
        h.write_u128(std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map(|d| d.as_nanos()).unwrap_or(0));
        s.push_str(&format!("{:016x}", h.finish()));
    }
    s
}

fn spawn() -> Result<Py, String> {
    let d = dir().ok_or("no folder")?;
    sealed(&d)?;
    let tok = token();
    let mut cmd = Command::new(d.join("python.exe"));
    cmd.args(["-I", "-B", "rose.py"]).current_dir(&d).env_clear();
    for k in ["SystemRoot", "SYSTEMROOT", "windir", "LOCALAPPDATA", "APPDATA", "USERPROFILE", "TEMP", "TMP", "USERNAME", "COMPUTERNAME", "PROGRAMFILES", "ProgramFiles"] {
        if let Ok(v) = std::env::var(k) {
            cmd.env(k, v);
        }
    }
    if let Ok(r) = std::env::var("SystemRoot") {
        cmd.env("PATH", format!("{}\\System32;{}", r, d.display()));
    }
    cmd.env("ROSE_PY_TOKEN", &tok).env("PYTHONIOENCODING", "utf-8");
    // Dec 10 2026: the helper's own error text goes to a small log beside helper.log (it died on YouTube with no reason shown)
    let err = std::env::var("LOCALAPPDATA").ok().map(|l| std::path::Path::new(&l).join("com.myrosebd.rose").join("pyhelper-err.log"))
        .and_then(|f| std::fs::OpenOptions::new().create(true).append(true).open(f).ok());
    cmd.stdin(Stdio::piped()).stdout(Stdio::piped()).stderr(match err { Some(f) => Stdio::from(f), None => Stdio::null() });
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(0x0800_0000 | 0x0000_4000); // no window, below-normal priority
    }
    let mut child = cmd.spawn().map_err(|e| e.to_string())?;
    let stdin = child.stdin.take().ok_or("no stdin")?;
    let stdout = child.stdout.take().ok_or("no stdout")?;
    let (tx, rx) = channel();
    std::thread::spawn(move || {
        for line in BufReader::new(stdout).lines().map_while(Result::ok) {
            if tx.send(line).is_err() {
                break;
            }
        }
    });
    Ok(Py { child, stdin, rx, token: tok, next: 1 })
}

fn ask(kind: &str, payload: &Value, yes: bool) -> Result<Value, String> {
    let mut g = PY.lock().map_err(|_| "busy")?;
    let alive = g.as_mut().map(|p| matches!(p.child.try_wait(), Ok(None))).unwrap_or(false);
    if !alive {
        if let Ok(b) = BROKEN.lock() {
            if let Some(why) = b.as_ref() {
                return Err(why.clone());
            }
        }
        match spawn() {
            Ok(p) => *g = Some(p),
            Err(e) => {
                if e.contains("changed") || e.contains("extra") {
                    if let Ok(mut b) = BROKEN.lock() {
                        *b = Some(format!("নিরাপত্তা: Python helper-এর ফাইল বদলানো পাওয়া গেছে ({}), তাই চালু করিনি। ROSE আবার ইনস্টল করুন।", e));
                    }
                }
                return Err(e);
            }
        }
    }
    let p = g.as_mut().ok_or("no helper")?;
    let id = p.next;
    p.next += 1;
    let line = json!({ "id": id, "token": p.token, "kind": kind, "payload": payload, "yes": yes }).to_string();
    p.stdin.write_all(line.as_bytes()).and_then(|_| p.stdin.write_all(b"\n")).and_then(|_| p.stdin.flush()).map_err(|e| e.to_string())?;
    let end = std::time::Instant::now() + Duration::from_secs(60);
    loop {
        let left = end.saturating_duration_since(std::time::Instant::now());
        if left.is_zero() {
            return Err("সময় শেষ".into());
        }
        match p.rx.recv_timeout(left) {
            Ok(l) => {
                let v: Value = serde_json::from_str(&l).unwrap_or(json!({}));
                if v.get("id").and_then(|x| x.as_u64()) == Some(id) {
                    return Ok(v);
                }
            }
            Err(_) => return Err("সময় শেষ".into()),
        }
    }
}

/// a "py.*" job → Some(result); any other job → None (the Rust helper does it)
pub fn run(kind: &str, p: &Value, yes: bool, blocked: &dyn Fn(&str) -> bool) -> Option<(&'static str, Value, String)> {
    if !kind.starts_with("py.") {
        return None;
    }
    if blocked(&p.to_string()) {
        return Some(("failed", json!({ "refused": true }), "ব্যাংক, মোবাইল ব্যাংকিং বা পাসওয়ার্ডের কিছুতে ROSE হাত দেয় না।".into()));
    }
    Some(match ask(kind, p, yes) {
        Ok(v) => {
            let st = if v.get("status").and_then(|x| x.as_str()) == Some("done") { "done" } else { "failed" };
            let res = v.get("result").cloned().unwrap_or(json!({}));
            let text = v.get("text").and_then(|x| x.as_str()).unwrap_or("").to_string();
            (st, res, text)
        }
        Err(e) => ("failed", json!({ "py_off": true }), format!("Python helper চালু নেই: {}", e)),
    })
}

/// ROSE closes: the helper's pipe closes and it exits by itself; this makes sure
#[allow(dead_code)]
pub fn stop() {
    if let Ok(mut g) = PY.lock() {
        if let Some(mut p) = g.take() {
            drop(p.stdin);
            std::thread::sleep(Duration::from_millis(300));
            let _ = p.child.kill();
        }
    }
}
