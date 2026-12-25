// 🔒 Dec 25 2026 17:09 (owner's recording: everything at the same place, nothing else): the Auto captions sheet. Own file.
// Generate from › Spoken language › Templates (one moving row) · Advanced options: Translated language, Identify filler words · Generate.
import { S, totalDur, on } from './store.js';
import * as player from './player.js';
import { openPanel, closePanel, toast, recordVoice, addAudioFile, pickFiles } from './tools.js';
import { cfg, keep, tplOf, modal, killWorker, place, capTemplates } from './autocaption.js';
import { CAP_TPL, tplFields } from './captpl.js';
import { LANGS, langName, langOf, FILLER } from './caplang.js';
import { hear, group, hasVideoSound, isVoice } from './capengine.js';
import { userKey, translateLines } from './aikey.js';
import { drawText } from './render.js';
import { linkFonts } from './fonts.js';
import { cutTimes } from './deskops.js';

const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const I = (d, w = 20) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const IC = { from: I('<path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5M12 9v6M9 12h6"/>'), lang: I('<path d="M3 5h10M8 3v2M11 5c-1 4-4 7-8 9M5 9c1.5 2.5 4 4 6.5 5M12 21l4.5-10L21 21M13.5 18h6"/>'), tpl: I('<path d="M3 5h18v14H3zM10 10.5a2.3 2.3 0 1 0 0 3M17 10.5a2.3 2.3 0 1 0 0 3"/>'), adv: I('<path d="M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4"/>'), tr: I('<path d="M3 18L7 6l4 12M4.5 14h5M14 6h7l-7 8h7M14 18h7"/>'), fil: I('<path d="M4 6h16M4 11h9M4 16h6M15 14l5 5M20 14l-5 5"/>'), r: I('<path d="M9 6l6 6-6 6"/>', 16), dn: I('<path d="M6 9l6 6 6-6"/>', 16), x: I('<path d="M6 6l12 12M18 6L6 18"/>'), vid: I('<path d="M3 5h18v14H3zM10 9l5 3-5 3z"/>'), mic: I('<path d="M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4"/>'), down: I('<circle cx="12" cy="12" r="9"/><path d="M8 10.5l4 4 4-4"/>'), key: I('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>') };
const src = { video: true, voice: false }; let adv = false, raf = 0;

/** a sheet over the sheet; build(body, close) */
function over(title, build, o = {}) {
  const w = el('div', 'cs-ov' + (o.tall ? ' tall' : ''), `<div class="cs-bx" role="dialog" aria-label="${title}"><div class="cs-hd"><b>${title}</b><button aria-label="Close">${o.tall ? IC.down : IC.x}</button></div><div class="cs-bd"></div></div>`), close = () => { w.remove(); removeEventListener('keydown', k, true); if (o.closed) o.closed(); }, k = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  w.onclick = e => { if (e.target === w) close(); }; w.querySelector('.cs-hd button').onclick = close; addEventListener('keydown', k, true); document.body.appendChild(w); build(w.querySelector('.cs-bd'), close); return close;
}
const radio = on => `<i class="cs-ra${on ? ' on' : ''}"></i>`;
function pickLang(title, cur, first, set) {
  over(title, (b, close) => { for (const [c, own, en] of [['', first, ''], ...LANGS]) { const q = el('button', 'cs-l' + (c === cur ? ' a' : ''), `<span><b${/[\u0590-\u08ff]/.test(own) ? ' dir="rtl"' : ''}>${own}</b>${en ? `<small>${en}</small>` : ''}</span>${radio(c === cur)}`); q.onclick = () => { set(c); b.querySelectorAll('.cs-ra').forEach(x => x.classList.remove('on')); q.querySelector('.cs-ra').classList.add('on'); setTimeout(close, 160); }; b.appendChild(q); } const a = b.querySelector('.a'); if (a) a.scrollIntoView({ block: 'center' }); }, { tall: true });
}
// 🔒 Dec 25 2026 17:47 (owner): Voiceover can always be chosen. No voice yet → record it or take a sound file, then this sheet comes back with Voiceover on
function addVoice() {
  over('Voiceover', (b, close) => {
    const go = (ic, n, d, f) => { const q = el('button', 'cs-l one', `${ic}<span><b>${n}</b><small>${d}</small></span>${IC.r}`); q.onclick = () => { close(); const old = new Set(S.P.audios.map(a => a.id)), P = S.P.id; player.pause(); player.seek(0); const off = on(() => { if (!S.P || S.P.id !== P) return off(); if (!S.P.audios.some(a => !old.has(a.id))) return; off(); src.video = false; src.voice = true; setTimeout(captionSheet, 60); }); f(); }; b.appendChild(q); };
    go(IC.mic, 'Record voice', 'Speak now, the words come after it', recordVoice);
    go(IC.vid, 'Sound file', 'From your phone or computer', async () => { const [f] = await pickFiles('audioPick', false); if (f) await addAudioFile(f, f.name); });
  });
}
function pickFrom(done) {
  const has = { video: hasVideoSound(S.P), voice: S.P.audios.some(isVoice) };
  over('Generate from', (b, close) => { const draw = () => { b.innerHTML = ''; for (const [k, ic, n] of [['video', IC.vid, 'Video'], ['voice', IC.mic, 'Voiceover']]) { const q = el('button', 'cs-l one' + (has[k] || k === 'voice' ? '' : ' off'), `${ic}<span><b>${n}</b>${k === 'voice' && !has[k] ? '<small>Record or add your voice</small>' : ''}</span>${radio(src[k] && has[k]).replace('cs-ra', 'cs-ra ck')}`); q.onclick = () => { if (!has[k]) { if (k !== 'voice') return toast('The video has no sound'); close(); return addVoice(); } src[k] = !src[k]; if (!src.video && !src.voice) src[k] = true; draw(); done(); }; b.appendChild(q); } const g = el('button', 'cs-go', 'Done'); g.onclick = close; b.appendChild(g); }; draw(); });
}

// ---------- the moving row of templates ----------
const LINE = 'THE QUICK\nBROWN FOX', LEN = 2.4;
function paint(cv, t, lt) { const c = cv.getContext('2d'), W = cv.width, H = cv.height, f = tplFields(t); c.clearRect(0, 0, W, H); const it = { id: 'cs', kind: 'text', text: f.tcase === 'upper' ? LINE : 'The quick\nbrown fox', x: 0.5, y: 0.5, rot: 0, opacity: 1, dur: LEN, wt: [0, 0.22, 0.45, 0.68], ...JSON.parse(JSON.stringify(f)) }; it.size = /capWord/.test((f.anim || {}).in || '') ? 380 : 250; try { drawText(c, it, W, H, lt, null); } catch { /* a font that is not there yet */ } }
function strip(b, onPick) {
  const r = el('div', 'cs-tp'), seen = new Set(), io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); }, { root: r, rootMargin: '0px 60px' });
  for (const t of CAP_TPL) { const q = el('button', t.n === cfg.tpl ? 'a' : '', t.n === 'Default' ? '<span>Default</span>' : '<canvas width="132" height="132"></canvas>'); q.title = t.n; q.setAttribute('aria-label', t.n); q._t = t; q.onclick = () => { cfg.tpl = t.n; keep(); r.querySelectorAll('.a').forEach(x => x.classList.remove('a')); q.classList.add('a'); onPick(); }; r.appendChild(q); if (t.n !== 'Default') io.observe(q); }
  b.appendChild(r); const a = r.querySelector('.a'); if (a) setTimeout(() => { r.scrollLeft = Math.max(0, a.offsetLeft - 60); });
  cancelAnimationFrame(raf); let last = 0; const still = matchMedia('(prefers-reduced-motion:reduce)').matches; linkFonts().then(() => { for (const t of CAP_TPL) document.fonts.load(`${t.s.weight || 800} 40px "${t.s.font}"`).catch(() => {}); });
  const loop = n => { if (!r.isConnected) return io.disconnect(); raf = requestAnimationFrame(loop); if (n - last < 80 || document.hidden || player.isPlaying()) return; last = n; for (const q of seen) paint(q.firstChild, q._t, still ? 1.6 : (n / 1000) % LEN); }; raf = requestAnimationFrame(loop);
}

export function captionSheet() {
  if (!S.P.clips.length && !S.P.audios.length && !S.P.overlays.length) return toast('Add a video first'); const V = S.P.audios.some(isVoice); if (!hasVideoSound(S.P) && V) { src.video = false; src.voice = true; } else if (!V) { src.video = true; src.voice = false; }
  openPanel('captions', 'Auto captions', b => {
    b.className = 'pb cs'; const ok = b.parentElement.querySelector('.ph2 .ok'); ok.innerHTML = IC.x; ok.setAttribute('aria-label', 'Close');
    const draw = () => {
      const y = b.scrollTop; b.innerHTML = ''; const row = (ic, n, v, f) => { const q = el('button', 'cs-r', `${ic}<b>${n}</b><span>${v}</span>${IC.r}`); q.onclick = f; return q; };
      const m = el('div', 'cs-m'); b.appendChild(m); m.appendChild(row(IC.from, 'Generate from', src.video && src.voice ? 'Video, Voiceover' : src.voice ? 'Voiceover' : 'Video', () => pickFrom(draw))); m.appendChild(row(IC.lang, 'Spoken language', cfg.code ? langOf(cfg.code)[1] : 'Auto detect', () => pickLang('Spoken language', cfg.code, 'Auto detect', c => { cfg.code = c; keep(); draw(); })));
      const t = el('div', 'cs-t'), h = el('button', 'cs-r', `${IC.tpl}<b>Templates</b><span></span>${IC.r}`); h.onclick = () => over('Templates', (x, close) => { x.classList.add('tp'); capTemplates(x, cfg.tpl, p => { cfg.tpl = p.n; keep(); draw(); setTimeout(close, 160); }); }, { tall: true }); t.appendChild(h); strip(t, () => {}); m.appendChild(t);
      const d = el('div', 'cs-a' + (adv ? ' on' : '')), g = el('button', 'cs-r', `${IC.adv}<b>Advanced options</b><span></span>${IC.dn}`); g.onclick = () => { adv = !adv; draw(); b.scrollTop = b.scrollHeight; }; d.appendChild(g);
      if (adv) { d.appendChild(row(IC.tr, 'Translated language', cfg.to ? langOf(cfg.to)[1] : 'None', () => pickLang('Translated language', cfg.to || '', 'None', c => { cfg.to = c; keep(); draw(); }))); const f = el('div', 'cs-r', `${IC.fil}<b>Identify filler words</b><span></span><button class="switch ${cfg.fil ? 'on' : ''}" role="switch" aria-checked="${!!cfg.fil}" aria-label="Identify filler words"><i></i></button>`); f.querySelector('button').onclick = () => { cfg.fil = !cfg.fil; keep(); draw(); }; d.appendChild(f); if (!userKey()) d.appendChild(row(IC.key, 'Best result: free Gemini key', 'Add', () => window.open('/app', '_blank', 'noopener'))); }
      m.appendChild(d); const go = el('button', 'cs-go', 'Generate<em>Free · no limit</em>'); go.onclick = run; b.appendChild(go); b.scrollTop = y;
    }; draw();
  });
}

let busy = false;
async function run() {
  if (busy) return; busy = true; player.pause(); let stopped = false, lock = null; const P = S.P, m = modal(() => { stopped = true; killWorker(); }); try { lock = await navigator.wakeLock.request('screen'); } catch { /* not on this device */ }
  try {
    const r = await hear(S.P, { lang: cfg.code, src, fillers: !!cfg.fil, say: (p, n) => m.set(p * (cfg.to ? 0.9 : 1), n), stopped: () => stopped }); if (stopped) return; if (S.P !== P && S.P.id !== P.id) { m.close(); return; }
    let words = r.words, total = r.total, n0 = S.undo.length; const fil = words.filter(w => FILLER.test(w.w)); if (!cfg.fil) words = words.filter(w => !FILLER.test(w.w));
    else if (fil.length) { m.close(); if (await askFillers(fil)) { const before = totalDur(S.P); cutTimes(fil.map(w => [w.s, w.e])); const gone = before - totalDur(S.P); let sum = 0; const all = fil.reduce((a, w) => a + w.e - w.s, 0) || 1, k = gone / all, out = []; for (const w of words) { if (fil.includes(w)) sum += (w.e - w.s) * k; else out.push({ ...w, s: w.s - sum, e: w.e - sum }); } words = out; total = totalDur(S.P); } }
    const caps = group(words, total, cfg.n || 4); if (!caps.length) { m.close(); return toast('No speech found in the video'); }
    let trans = null; if (cfg.to && cfg.to !== r.lang) { m.set(0.93, 'Translating'); trans = await translate(caps.map(c => c.t), cfg.to, r.lang).catch(e => { console.warn('translate', e.message); return null; }); if (stopped) return; }
    m.set(1, 'Done'); place(caps); if (trans) place(caps.map((c, i) => ({ ...c, t: trans[i], wt: null })), { add: true, put: { y: 0.89, size: 54 } }); S.undo.splice(n0 + 1); m.close(); closePanel();
    toast(cfg.to && cfg.to !== r.lang && !trans ? `${caps.length} captions added. Translation needs your free Gemini key` : `${caps.length} captions added. Move or resize one, all of them follow`, 4500);
  } catch (e) { m.close(); if (stopped || /cancelled/.test(e.message)) return toast('Cancelled'); toast(e.nosound ? 'No speech or sound found in the video' : e.plain ? e.message : 'Did not work: ' + String(e.message || e).slice(0, 120), 6000); } finally { busy = false; if (lock) lock.release().catch(() => {}); }
}
const askFillers = L => new Promise(ok => { let v = false; over(`${L.length} filler word${L.length > 1 ? 's' : ''} found`, (b, close) => { b.innerHTML = '<p class="cs-n"></p>'; b.firstChild.textContent = [...new Set(L.map(w => w.w))].slice(0, 12).join(' · '); const d = el('button', 'cs-go', 'Delete from the video'), k = el('button', 'cs-go no', 'Keep'); d.onclick = () => { v = true; close(); }; k.onclick = close; b.append(d, k); }, { closed: () => ok(v) }); });
/** the user's own Gemini key, else the browser's own translator (Chrome on a computer) */
async function translate(L, to, from) {
  if (userKey()) return translateLines(L, langName(to)); if (typeof self.Translator === 'undefined' || !from) throw new Error('no key'); const t = await self.Translator.create({ sourceLanguage: from, targetLanguage: to }), out = []; for (const x of L) out.push(await t.translate(x)); return out;
}
