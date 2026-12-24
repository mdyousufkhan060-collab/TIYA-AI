// MY ROSE BD Editing — Stickers panel (owner, Dec 24 2026): 15,000+ free stickers, laid out like CapCut.
// Search bar always on top (English and Bangla words), ☆ saved, style row (3D · Flat · Twitter · OpenMoji), CapCut-like
// sections. Moving stickers = Google's animated emoji. All sets are free to use in apps (credits at the bottom):
// Microsoft Fluent Emoji (MIT) · Twemoji (CC BY 4.0) · OpenMoji (CC BY-SA 4.0) · Google Noto Animated Emoji (CC BY 4.0).
// Pictures come from the jsDelivr CDN (pinned versions); the list with names is /edit/data/stickers.json.
import { S, change } from './store.js';
import * as player from './player.js';
import { openPanel, toast } from './tools.js';
import { setStickerRefresh, warmSticker } from './stickerimg.js';
import { PRO_LIST, PRO_SECTIONS, PRO_COLORS, paintPro, proInfo } from './prosticker.js'; // Dec 24 2026: PRO motion stickers

const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const CDN = {
  '3d': s => `https://cdn.jsdelivr.net/npm/@lobehub/fluent-emoji-3d@1.1.0/assets/${s}.webp`,
  flat: s => `https://cdn.jsdelivr.net/npm/@lobehub/fluent-emoji-flat@1.1.0/assets/${s}.svg`,
  tw: s => `https://cdn.jsdelivr.net/npm/@twemoji/svg@15.0.0/${s}.svg`,
  om: s => `https://cdn.jsdelivr.net/npm/openmoji@15.1.0/color/svg/${s}.svg`,
  an: s => `https://cdn.jsdelivr.net/gh/rbozan/animated-emojis-rs@7a50142a77e52a25b4f7073fa0ea12331a90c770/static/noto_animated_emoji/lottie/${s}/lottie.json`,
};
const STYLES = [['3d', '3D'], ['flat', 'Flat'], ['tw', 'Twitter'], ['om', 'OpenMoji']];
let DATA = null, loading = null;
function load() {
  if (DATA) return Promise.resolve(DATA);
  if (!loading) loading = fetch('/edit/data/stickers.json').then(r => r.json()).then(d => {
    const si = n => d.sets.indexOf(n);
    d.rows = d.rows.map(([k, n, t, g, sk, st]) => ({ k, n, t, g, sk, st, s: (n + ' ' + t).toLowerCase() }));
    d.si = si; DATA = d; return d;
  });
  return loading;
}
const stem = (r, set) => { const v = r.st[DATA.si(set)]; if (!v) return null; if (v === 1) return set === 'om' ? r.k.toUpperCase() : r.k; return v; };
const urlFor = (r, set) => { const s = stem(r, set); return s ? CDN[set](s) : null; };
// best picture for a row in the chosen style (falls back so a grid is never empty)
function pic(r, style) {
  for (const s of [style, '3d', 'flat', 'tw', 'om']) { const u = urlFor(r, s); if (u) return [u, s]; }
  return [null, null];
}
// Bangla words people type → English words in the sticker names
const BN = { 'হাসি': 'smile laugh grin', 'হাসা': 'laugh', 'কান্না': 'cry tear', 'ভালোবাসা': 'love heart', 'ভালবাসা': 'love heart', 'হার্ট': 'heart', 'লাভ': 'love heart', 'আগুন': 'fire', 'ফায়ার': 'fire', 'ফুল': 'flower rose', 'গোলাপ': 'rose', 'তারা': 'star', 'চাঁদ': 'moon crescent', 'সূর্য': 'sun', 'বৃষ্টি': 'rain umbrella', 'মেঘ': 'cloud', 'খাবার': 'food', 'ভাত': 'rice', 'চা': 'tea', 'কফি': 'coffee', 'কেক': 'cake birthday', 'জন্মদিন': 'birthday cake party', 'পার্টি': 'party', 'উপহার': 'gift', 'গিফট': 'gift', 'টাকা': 'money dollar', 'অফার': 'sale label new free', 'সেল': 'sale label', 'নতুন': 'new', 'ফ্রি': 'free', 'দোকান': 'shopping store', 'শপিং': 'shopping bag cart', 'ব্যাগ': 'bag', 'ডেলিভারি': 'truck package delivery', 'মসজিদ': 'mosque', 'ঈদ': 'crescent moon star mosque gift', 'নামাজ': 'mosque folded hands prayer', 'দোয়া': 'folded hands prayer', 'ইসলাম': 'mosque crescent kaaba', 'কাবা': 'kaaba', 'রমজান': 'crescent moon star', 'বিড়াল': 'cat', 'কুকুর': 'dog', 'পাখি': 'bird', 'মাছ': 'fish', 'গাড়ি': 'car', 'বাইক': 'motorcycle bicycle', 'বই': 'book', 'ফোন': 'phone mobile', 'ক্যামেরা': 'camera', 'মিউজিক': 'music note', 'গান': 'music note microphone', 'খেলা': 'ball sport', 'ফুটবল': 'soccer football', 'ক্রিকেট': 'cricket', 'রাগ': 'angry', 'অবাক': 'surprised astonished', 'চিন্তা': 'thinking', 'ঘুম': 'sleep zzz', 'চুমু': 'kiss', 'ঠিক': 'check ok', 'হ্যাঁ': 'check thumbs up', 'না': 'cross no', 'তীর': 'arrow', 'বাংলাদেশ': 'bangladesh', 'পতাকা': 'flag', 'ঘর': 'house home', 'স্কুল': 'school', 'অফিস': 'office briefcase', 'ধন্যবাদ': 'folded hands thanks', 'শুভেচ্ছা': 'party popper confetti', 'বিয়ে': 'wedding ring', 'আংটি': 'ring', 'মুকুট': 'crown', 'রকেট': 'rocket', '১০০': '100', 'ভিডিও': 'video camera movie', 'লাইক': 'thumbs up heart', 'স্টার': 'star', 'চোখ': 'eyes', 'হাত': 'hand', 'তালি': 'clap' };
const T = { trending: ['2764', '1f525', '1f602', '1f60d', '1f970', '1f929', '1f389', '1f38a', '2728', '1f4af', '1f44d', '1f44f', '1f64f', '1f60e', '1f923', '1f62d', '1f973', '1f381', '1f451', '1f680', '1f4b0', '2705', '1f440', '1f308', '2b50', '1f31f', '1f496', '1f498', '1f49d', '1f339', '1f338', '1f4a5', '1f4a8', '1f60a', '1f618', '1f917', '1f914', '1f644', '1f631', '1f621', '1f973', '1f60b', '1f4aa', '270c', '1f91d', '1f44b', '1f3b5', '1f3a4', '1f4f8', '1f3ac', '1f4e3', '1f514', '1f6cd', '1f6d2', '1f381', '1f4e6', '1f69a', '1f195', '1f193', '1f4b5', '1f4b3', '1f3f7', '1f54c', '262a', '1f319', '1f4ff', '1f3c6', '1f947', '26bd', '1f3cf', '1f1e7-1f1e9'],
  islamic: ['1f54c', '1f54b', '262a', '1f319', '1f31b', '1f31c', '2b50', '1f31f', '1f4ff', '1f64f', '1f932', '1f9d5', '1f4d6', '1f4dc', '1f56f', '1f3ee', '1f381', '1f54a', '1f334', '1f42a', '1f411', '1f402', '1f410', '1f1e7-1f1e9', '1f1f8-1f1e6'],
  shop: ['1f6cd', '1f6d2', '1f4b0', '1f4b5', '1f4b4', '1f4b6', '1f4b7', '1f4b8', '1f4b3', '1f9fe', '1f3f7', '1f381', '1f4e6', '1f69a', '1f69b', '1f6f5', '1f4ee', '1f4e8', '1f195', '1f193', '1f192', '1f51c', '1f51d', '1f4af', '1f525', '1f4e3', '1f4e2', '1f514', '2b50', '2705', '2714', '1f4f1', '1f4c8', '1f48e', '1f451', '1f457', '1f455', '1f456', '1f45f', '1f460', '1f45c', '1f45b', '1f484', '1f48d', '231a', '1f4bb', '1f3e0', '1f3ea', '1f3ec', '1f4de', '1f4ac', '1f91d', '1f44d', '1f389', '1f6a8', '23f0', '1f550'] };
const SECTIONS = [
  ['Trending', r => null, 'trending'], ['Animated', r => r.st[DATA.si('an')]], ['Love', r => /\blove|heart|kiss|couple|rose\b/.test(r.s)], ['Party', r => /party|celebrat|confetti|balloon|birthday|gift|firework|sparkler|tada|cake/.test(r.s)],
  ['Islamic', r => null, 'islamic'], ['Shop & Sale', r => null, 'shop'], ['Smileys', r => r.g === 0], ['People', r => r.g === 1 && !r.sk], ['Skin tones', r => r.g === 1 && r.sk], ['Animals & Nature', r => r.g === 3],
  ['Food & Drink', r => r.g === 4], ['Travel', r => r.g === 5], ['Activities', r => r.g === 6], ['Objects', r => r.g === 7], ['Symbols', r => r.g === 8], ['Arrows', r => /arrow/.test(r.s)], ['Flags', r => r.g === 9], ['Extras', r => r.g === 10 || r.g === 2],
];
const favs = () => { try { return JSON.parse(localStorage.getItem('mrbd-fav-stk') || '[]'); } catch (e) { return []; } };
const setFavs = a => { try { localStorage.setItem('mrbd-fav-stk', JSON.stringify(a)); } catch (e) {} };
let style = '3d', sec = 'Trending', mode = 'cat', q = '', kind = 'pro', psec = 'Social';
const CACHE = {};
function rowsFor(name) {
  if (CACHE[name]) return CACHE[name];
  const d = SECTIONS.find(x => x[0] === name);
  let rows;
  if (d[2]) { const byK = new Map(DATA.rows.map(r => [r.k, r])); rows = T[d[2]].map(k => byK.get(k)).filter(Boolean); rows = [...new Set(rows)]; }
  else rows = DATA.rows.filter(d[1]);
  return (CACHE[name] = rows);
}
function search(text) {
  let words = text.trim().toLowerCase().split(/\s+/).filter(Boolean);
  words = words.flatMap(w => BN[w] ? [BN[w]] : [w]);
  if (!words.length) return [];
  // every typed word must match (a Bangla word may match any of its English words)
  return DATA.rows.filter(r => words.every(w => w.split(' ').some(x => r.s.includes(x))));
}

function search1(text, hay) { let words = text.trim().toLowerCase().split(/\s+/).filter(Boolean); words = words.flatMap(w => BN[w] ? [BN[w] + ' ' + w] : [w]); return words.length && words.every(w => w.split(' ').some(x => hay.includes(x))); }
// ---------- PRO motion stickers (owner, Dec 24 2026): moving tiles, tap = add ----------
const LIVE = new Set(); let rafOn = false;
function tick(now) {
  rafOn = false;
  for (const cv of LIVE) {
    if (!cv.isConnected) { LIVE.delete(cv); continue; }
    const c = cv.getContext('2d'), d = cv.width; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, d, d);
    c.translate(d / 2, d / 2); paintPro(c, cv.dataset.id, ((now / 1000) % 6) + 0.6, { text: undefined, col: undefined }, d * 0.9);
  }
  if (LIVE.size) { rafOn = true; requestAnimationFrame(tick); }
}
const watch = new IntersectionObserver(es => { for (const e of es) { if (e.isIntersecting) LIVE.add(e.target); else LIVE.delete(e.target); } if (LIVE.size && !rafOn) { rafOn = true; requestAnimationFrame(tick); } });
function proTile(r, onAdd) {
  const bt = el('button', 'stk-t stk-pro', `<canvas width="176" height="176"></canvas><b>${r.n}</b>`);
  const cv = bt.querySelector('canvas'); cv.dataset.id = r.id; watch.observe(cv);
  bt.title = r.n; bt.onclick = () => onAdd(r); return bt;
}
function addPro(r, o) {
  const x = { id: Math.random().toString(36).slice(2, 10), kind: 'sticker', pro: r.id, text: r.text, pcol: '', start: S.t, dur: 4, x: 0.5, y: 0.45, size: 300, color: '#fff', rot: 0, opacity: 1, name: r.n, anim: { in: 'none', out: 'fade', dur: 0.3, combo: 'none' } };
  change(P => P.texts.push(x), 'project');
  if (o.onAdd) o.onAdd(x);
  player.refresh(); toast('✓ PRO স্টিকার যোগ হয়েছে · ' + r.n + (r.text ? ' · ✎ Edit চেপে লেখা বদলান' : ''));
}
/** ✎ Edit for a PRO sticker: its text and colour */
export function proEdit(it) {
  const r = proInfo(it.pro); if (!r) return;
  openPanel('pedit', 'Edit sticker', b => {
    const wrap = el('div', 'fp stk');
    if (r.text) {
      wrap.appendChild(el('div', 'lab', '<b>Text</b>'));
      const ta = el('textarea', 'stk-ta'); ta.value = it.text ?? r.text; ta.rows = String(r.text).includes('\n') ? 2 : 1;
      ta.oninput = () => { it.text = ta.value; player.refresh(); };
      ta.onchange = () => change(() => {}, 'project');
      wrap.appendChild(ta);
    }
    wrap.appendChild(el('div', 'lab', '<b>Colour</b>'));
    const sw = el('div', 'stk-sw');
    const paint = () => { sw.innerHTML = ''; for (const c of ['', ...PRO_COLORS]) { const d = el('button', (it.pcol || '') === c ? 'a' : ''); d.style.background = c || r.col; if (!c) d.textContent = '↺'; d.title = c ? c : 'Original'; d.onclick = () => { change(() => { it.pcol = c; }, 'project'); player.refresh(); paint(); }; sw.appendChild(d); } };
    paint(); wrap.appendChild(sw);
    b.appendChild(wrap);
  });
}

export function stickerPanel(o = {}) {
  setStickerRefresh(() => player.refresh());
  openPanel('stickers', 'Stickers', b => {
    const wrap = el('div', 'fp stk');
    b.appendChild(wrap);
    const box = el('div', 'stk-search', '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>');
    const inp = el('input', ''); inp.placeholder = 'Search stickers · স্টিকার খুঁজুন (heart, ফুল, টাকা…)'; inp.value = q;
    const clr = el('button', 'stk-x', '✕');
    box.appendChild(inp); box.appendChild(clr); wrap.appendChild(box);
    const kinds = el('div', 'stk-kinds');
    const styles = el('div', 'stk-styles'), row = el('div', 'fp-row'), grid = el('div', 'stk-grid'), credit = el('div', 'stk-credit');
    wrap.appendChild(kinds); wrap.appendChild(styles); wrap.appendChild(row); wrap.appendChild(grid); wrap.appendChild(credit);
    credit.innerHTML = 'Stickers: Microsoft Fluent Emoji (MIT) · Twemoji by Twitter/X (CC BY 4.0) · OpenMoji (CC BY-SA 4.0) · Google Noto Animated Emoji (CC BY 4.0)';
    grid.innerHTML = '<div class="fp-empty">স্টিকার আসছে…</div>';
    let more = null, timer = 0;
    const drawKinds = () => {
      kinds.innerHTML = '';
      for (const [k, n] of [['pro', 'PRO Motion'], ['emoji', 'Emoji & icons']]) { const t = el('button', k === kind ? 'a' : '', n); t.onclick = () => { kind = k; q = ''; inp.value = ''; mode = 'cat'; drawKinds(); drawStyles(); drawRow(); drawGrid(); }; kinds.appendChild(t); }
    };
    const drawStyles = () => {
      styles.innerHTML = ''; styles.style.display = kind === 'pro' ? 'none' : '';
      for (const [k, n] of STYLES) { const t = el('button', k === style ? 'a' : '', n); t.onclick = () => { style = k; drawStyles(); drawGrid(); }; styles.appendChild(t); }
    };
    const drawRow = () => {
      row.innerHTML = '';
      if (kind === 'pro') {
        const cats = el('div', 'fp-cats');
        for (const n of PRO_SECTIONS) { const t = el('button', !q && n === psec ? 'a' : '', n); t.onclick = () => { psec = n; q = ''; inp.value = ''; drawRow(); drawGrid(); }; cats.appendChild(t); }
        row.appendChild(cats); return;
      }
      const f = el('button', 'fp-ib' + (mode === 'fav' ? ' a' : ''), `<svg viewBox="0 0 24 24" width="20" height="20" fill="${mode === 'fav' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/></svg>`);
      f.onclick = () => { mode = mode === 'fav' ? 'cat' : 'fav'; q = ''; inp.value = ''; drawRow(); drawGrid(); };
      row.appendChild(f);
      const cats = el('div', 'fp-cats');
      for (const [n] of SECTIONS) { const t = el('button', mode === 'cat' && n === sec ? 'a' : '', n); t.onclick = () => { mode = 'cat'; sec = n; q = ''; inp.value = ''; drawRow(); drawGrid(); }; cats.appendChild(t); }
      row.appendChild(cats);
      const a = cats.querySelector('.a'); if (a) setTimeout(() => a.scrollIntoView({ inline: 'center', block: 'nearest' }), 0);
    };
    const add = (r, url, set) => {
      const isAn = set === 'an';
      const thumb = isAn ? pic(r, style)[0] : url;
      const x = { id: Math.random().toString(36).slice(2, 10), kind: 'sticker', text: '', img: thumb, start: S.t, dur: 3, x: 0.5, y: 0.4, size: 260, color: '#fff', rot: 0, opacity: 1, name: r.n, anim: { in: 'pop', out: 'fade', dur: 0.4, combo: 'none' } };
      if (isAn) x.lottie = url;
      warmSticker(x);
      change(P => P.texts.push(x), 'project');
      if (o.onAdd) o.onAdd(x);
      player.refresh(); toast('✓ স্টিকার যোগ হয়েছে · ' + r.n);
    };
    const drawGrid = () => {
      if (kind === 'pro' || q) {
        const pro = q ? PRO_LIST.filter(r => search1(q, r.s)) : PRO_LIST.filter(r => r.sec === psec);
        if (kind === 'pro' || pro.length) {
          grid.innerHTML = ''; if (more) { more.disconnect(); more = null; }
          grid.appendChild(el('div', 'stk-count', `PRO Motion · ${pro.length.toLocaleString('bn-BD')}টা${q ? ` · "${q}"` : ''} · লেখা ও রং বদলানো যায়`));
          for (const r of pro) grid.appendChild(proTile(r, x => addPro(x, o)));
          if (kind === 'pro') { if (!pro.length) grid.appendChild(el('div', 'fp-empty', 'PRO-তে এই নামে নেই — Emoji & icons-এ খুঁজে দেখুন।')); return; }
        }
      }
      if (!DATA) return;
      if (!(q && PRO_LIST.some(r => search1(q, r.s)))) { grid.innerHTML = ''; }
      if (more) { more.disconnect(); more = null; }
      let rows, set = style;
      if (q) rows = search(q);
      else if (mode === 'fav') { const fv = favs(); const byK = new Map(DATA.rows.map(r => [r.k, r])); rows = fv.map(k => byK.get(k.split('|')[0])).filter(Boolean); }
      else rows = rowsFor(sec);
      const animated = !q && mode === 'cat' && sec === 'Animated';
      const count = el('div', 'stk-count', q ? `"${q}" — ${rows.length.toLocaleString('bn-BD')}টা স্টিকার` : `${rows.length.toLocaleString('bn-BD')}টা স্টিকার`);
      grid.appendChild(count);
      const fv = favs();
      let shown = 0;
      const page = () => {
        const end = Math.min(rows.length, shown + 60);
        for (; shown < end; shown++) {
          const r = rows[shown];
          let url, s;
          if (animated) { url = urlFor(r, 'an'); s = 'an'; } else [url, s] = pic(r, set);
          if (!url) continue;
          const th = animated ? pic(r, style)[0] : url;
          const bt = el('button', 'stk-t', `<img loading="lazy" decoding="async" alt="" src="${th}">${animated ? '<i class="stk-an">▶</i>' : ''}<span class="fp-star${fv.includes(r.k) ? ' on' : ''}">★</span>`);
          bt.title = r.n;
          bt.onclick = e => {
            if (e.target.classList.contains('fp-star')) { const a = favs(); const i = a.indexOf(r.k); if (i >= 0) a.splice(i, 1); else a.push(r.k); setFavs(a); e.target.classList.toggle('on', i < 0); toast(i >= 0 ? 'Saved থেকে সরানো হলো' : '☆ Saved-এ রাখা হলো'); return; }
            add(r, url, s);
          };
          grid.appendChild(bt);
        }
        if (shown < rows.length) {
          const sent = el('div', 'fp-more', `আরো ${(rows.length - shown).toLocaleString('bn-BD')}টা…`); grid.appendChild(sent);
          more = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { more.disconnect(); more = null; sent.remove(); page(); } }, { rootMargin: '300px' });
          more.observe(sent);
        }
      };
      page();
      if (!rows.length) grid.appendChild(el('div', 'fp-empty', q ? 'এই নামে স্টিকার নেই — অন্য শব্দ লিখে দেখুন (যেমন heart, star, ফুল)।' : mode === 'fav' ? 'পছন্দের স্টিকারের কোণার ★ চাপুন — এখানে জমা থাকবে।' : ''));
    };
    inp.oninput = () => { clearTimeout(timer); timer = setTimeout(() => { q = inp.value.trim(); drawGrid(); }, 180); };
    clr.onclick = () => { inp.value = ''; q = ''; drawGrid(); inp.focus(); };
    drawKinds(); drawStyles(); drawRow(); drawGrid();
    load().then(() => { const total = DATA.rows.reduce((n, r) => n + r.st.filter(Boolean).length, 0); credit.innerHTML = `${total.toLocaleString('bn-BD')}টা স্টিকার · ` + credit.innerHTML; drawGrid(); }).catch(() => { grid.innerHTML = '<div class="fp-empty">স্টিকার আনা গেল না — ইন্টারনেট দেখে আবার খুলুন।</div>'; });
  });
}
