// MY ROSE BD Editing — Teleprompter (Dec 24 2026, owner: finish the grey buttons). All tools › Teleprompter.
// The words run over the camera picture near the lens; RECORD films him without the words in the video; STOP opens the video in the
// editor. The words are kept on this device. Camera and microphone are on only while this page is open. Own file.
const KEY = 'mrbd-prompter';
const css = `#pr{position:fixed;inset:0;z-index:80;background:#000;color:#fff;display:flex;flex-direction:column}
#pr video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#000}#pr video.me{transform:scaleX(-1)}
#pr .t{position:relative;z-index:2;display:flex;align-items:center;gap:8px;padding:10px 12px;background:linear-gradient(#000a,#0000)}#pr .t b{flex:1;text-align:center;font-size:15px;font-variant-numeric:tabular-nums}
#pr button{color:#fff;background:#0009;border:0;min-width:44px;height:44px;padding:0 12px;font:600 14px inherit;cursor:pointer}
#pr .w{position:relative;z-index:1;height:46%;overflow:hidden;margin:0 14px;background:#0007;-webkit-mask:linear-gradient(#0000,#000 14%,#000 80%,#0000);mask:linear-gradient(#0000,#000 14%,#000 80%,#0000)}
#pr .w p{margin:0;padding:12% 14px 0;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.5;font-weight:600;text-align:center;will-change:transform;touch-action:none}
#pr .b{position:absolute;z-index:2;left:0;right:0;bottom:0;padding:14px 16px calc(18px + env(safe-area-inset-bottom));background:linear-gradient(#0000,#000c 40%)}
#pr .s{display:flex;gap:16px;max-width:520px;margin:0 auto 12px}#pr .s label{flex:1;font-size:12.5px}#pr .s input{width:100%;accent-color:#e11d48}
#pr .r{display:flex;justify-content:center;align-items:center;gap:22px}#pr .rec{width:72px;height:72px;border-radius:50%;border:4px solid #fff;background:#e11d48;padding:0}#pr .rec.on{border-radius:0;background:#e11d48}
#pr .n{position:absolute;z-index:3;inset:0;display:grid;place-items:center;font-size:110px;font-weight:800;pointer-events:none}
#pr .e{position:absolute;z-index:4;inset:0;background:var(--bg,#fff);color:var(--ink,#111);display:flex;flex-direction:column;padding:14px;gap:12px}#pr .e textarea{flex:1;border:1px solid #8886;background:transparent;color:inherit;font:500 18px/1.6 inherit;padding:14px;resize:none}
#pr .e .h{display:flex;align-items:center;font-size:18px;font-weight:700}#pr .e .h b{flex:1}#pr .e .x{background:none;color:inherit}#pr .e .go{background:#e11d48;height:52px;font-size:16px}
@media(min-width:900px){#pr .w{width:760px;margin:0 auto}}`;
let live = null;
export const prompterOpen = () => !!live;
export const closePrompter = () => { if (live) live(true); };

export function openPrompter(done, toast) {
  if (live) return;
  if (!document.getElementById('pr-css')) { const s = document.createElement('style'); s.id = 'pr-css'; s.textContent = css; document.head.appendChild(s); }
  let set = { text: '', speed: 32, size: 30, face: 'user' }; try { set = { ...set, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { /* first time */ }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(set)); } catch (e) { /* full */ } };
  const el = document.createElement('div'); el.id = 'pr';
  el.innerHTML = `<video playsinline muted autoplay></video><div class="t"><button data-x aria-label="Close">✕</button><b>00:00</b><button data-f>FLIP</button><button data-e>EDIT TEXT</button></div>
    <div class="w"><p></p></div><div class="n"></div>
    <div class="b"><div class="s"><label>Speed<input data-s type="range" min="0" max="110" step="2"></label><label>Text size<input data-z type="range" min="18" max="64" step="1"></label></div><div class="r"><button data-r>RESTART</button><button class="rec" aria-label="Record"></button><button data-p>PLAY</button></div></div>
    <div class="e"><div class="h"><b>Teleprompter</b><button class="x" data-x aria-label="Close">✕</button></div><textarea placeholder="Write or paste what you will say" maxlength="20000"></textarea><button class="go">START CAMERA</button></div>`;
  document.body.appendChild(el);
  const q = s => el.querySelector(s), v = q('video'), p = q('.w p'), box = q('.w'), rec = q('.rec'), num = q('.n');
  let stream = null, mr = null, parts = [], y = 0, run = false, lastT = 0, raf = 0, t0 = 0, tick = 0, busy = false, gone = false, lock = null;
  q('textarea').value = set.text; q('[data-s]').value = set.speed; q('[data-z]').value = set.size;
  const paint = () => { p.style.fontSize = set.size + 'px'; p.style.transform = `translateY(${-y}px)`; };
  const play = on => { run = on; lastT = 0; q('[data-p]').textContent = on ? 'PAUSE' : 'PLAY'; };
  const step = t => { raf = requestAnimationFrame(step); if (!run) { lastT = 0; return; } if (lastT) { y = Math.min(p.scrollHeight, y + set.speed * Math.min(0.1, (t - lastT) / 1000)); paint(); if (y >= p.scrollHeight) play(false); } lastT = t; };
  raf = requestAnimationFrame(step);
  const off = () => { if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; v.srcObject = null; };
  async function camera() {
    off();
    try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: set.face, width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: 30 } }, audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch (e) { toast(/NotFound|Devices/i.test(e.name) ? 'Camera not found' : 'Allow the camera and microphone', 4000); return false; }
    if (gone) { off(); return false; }
    v.srcObject = stream; v.className = set.face === 'user' ? 'me' : ''; v.play().catch(() => {}); return true;
  }
  const stopRec = () => { if (mr && mr.state !== 'inactive') mr.stop(); };
  async function record() {
    if (busy) return; if (mr) return stopRec();
    if (!stream || !window.MediaRecorder) return toast('This browser cannot record');
    busy = true; y = 0; paint(); play(false);
    for (let i = 3; i > 0; i--) { num.textContent = i; await new Promise(r => setTimeout(r, 800)); if (gone) return; }
    num.textContent = ''; busy = false;
    const mime = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/webm;codecs=h264,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)) || '';
    parts = [];
    try { mr = new MediaRecorder(stream, { ...(mime ? { mimeType: mime } : {}), videoBitsPerSecond: 8e6 }); } catch (e) { mr = null; return toast('Could not start recording'); }
    mr.ondataavailable = e => { if (e.data.size) parts.push(e.data); };
    mr.onstop = () => { const type = (mr.mimeType || 'video/webm').split(';')[0], blob = new Blob(parts, { type }), keepIt = !gone; mr = null; clearInterval(tick); if (!keepIt) return; if (!blob.size) return toast('Nothing was recorded'); close(); done(new File([blob], 'Teleprompter.' + (type.includes('mp4') ? 'mp4' : 'webm'), { type })); };
    mr.start(500); rec.classList.add('on'); t0 = Date.now(); play(true);
    tick = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); q('.t b').textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }, 250);
    for (const b of ['[data-f]', '[data-e]']) q(b).style.visibility = 'hidden';
  }
  function close(user) {
    if (gone) return; gone = true; live = null; clearInterval(tick); cancelAnimationFrame(raf); if (user) stopRec(); off(); try { lock && lock.release(); } catch (e) { /* off */ } el.remove();
  }
  live = close;
  el.querySelectorAll('[data-x]').forEach(b => { b.onclick = () => { if (mr && !b._sure) { b._sure = true; setTimeout(() => { b._sure = false; }, 2500); return toast('Tap ✕ again to discard the recording'); } if (history.state && history.state.prompter) history.back(); else close(true); }; });
  q('.go').onclick = async () => { set.text = q('textarea').value.trim(); if (!set.text) return toast('Add your script first'); keep(); p.textContent = set.text; y = 0; paint(); if (stream || await camera()) q('.e').style.display = 'none'; try { lock = navigator.wakeLock && await navigator.wakeLock.request('screen'); } catch (e) { /* not there */ } };
  q('[data-e]').onclick = () => { play(false); q('.e').style.display = ''; };
  q('[data-f]').onclick = () => { set.face = set.face === 'user' ? 'environment' : 'user'; keep(); void camera(); };
  q('[data-s]').oninput = e => { set.speed = +e.target.value; keep(); }; q('[data-z]').oninput = e => { set.size = +e.target.value; keep(); paint(); };
  q('[data-r]').onclick = () => { y = 0; paint(); }; q('[data-p]').onclick = () => play(!run); rec.onclick = () => void record();
  // the finger moves the words
  let py = null; box.onpointerdown = e => { py = e.clientY; box.setPointerCapture(e.pointerId); }; box.onpointermove = e => { if (py === null) return; y = Math.max(0, Math.min(p.scrollHeight, y - (e.clientY - py))); py = e.clientY; paint(); }; box.onpointerup = box.onpointercancel = () => { py = null; };
}
