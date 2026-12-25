// MY ROSE BD Editing — the Fonts tab (Dec 24 2026 23:42, owner's screen recording): search · saved · sections in one row, four fonts in a
// row, every name drawn in its own letters, ↓ until the font is on the device, My fonts with + Add. White and black.
// The names are small drawings (fonts/names/*.json, one file per section), so a section opens at once; the real font file is
// fetched only when it is picked. Own file; textpanel.js calls fontTab().
import { BN_FONTS, isBnFont, linkFonts } from './fonts.js';
import { FONT_CATS } from './fontlist.js';
import { MY_FONTS, addMyFont, dropMyFont, loadMyFonts } from './myfonts.js';

const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const FAV = 'mrbd-fav-font', BM = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 4h12v16l-6-4-6 4z"/></svg>', SR = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>';
const favs = () => { try { return JSON.parse(localStorage.getItem(FAV) || '[]'); } catch (e) { return []; } };
const CATS = [['saved', BM], ['Bangla', 'Bangla'], ...FONT_CATS.map(([n]) => [n, n === 'New Year' ? 'New Year 🎆' : n]), ['My fonts', 'My fonts']];
const slug = n => (n === 'Bangla' ? 'bangla' : n.toLowerCase().replace(/ /g, '-'));
const ALL = [...new Set(FONT_CATS.flatMap(c => c[1]))], HOME = {}; for (const [n, l] of FONT_CATS) for (const f of l) (HOME[f] = HOME[f] || []).push(n);
const LABEL = Object.fromEntries(BN_FONTS.map(f => [f[0], f[1]]));
const art = {}, wait = {};
const loadArt = n => wait[n] || (wait[n] = fetch(`/edit/fonts/names/${slug(n)}.json?v=1`).then(r => (r.ok ? r.json() : {})).then(j => { Object.assign(art, j); }).catch(() => { delete wait[n]; }));
const here = f => { try { return document.fonts.check(`700 20px "${f}"`, isBnFont(f) ? 'আ' : 'A'); } catch (e) { return false; } };
let cat = '', live = 0;

/** pick(font) puts the font on the text and returns a promise that ends when the font has arrived */
export function fontTab(body, it, pick, toast) {
  if (!cat) cat = 'Trending';
  if (isBnFont(it.font) && /[\u0980-\u09FF]/.test(it.text || '')) cat = 'Bangla';
  const top = el('div', 'fl-top'), sb = el('button', 'fl-s', SR), row = el('div', 'fl-cats'), q = el('input', 'fl-q'), grid = el('div', 'fl-grid'), file = el('input');
  sb.setAttribute('aria-label', 'Search'); q.placeholder = 'Search fonts'; q.hidden = true; file.type = 'file'; file.accept = '.ttf,.otf,.woff,.woff2'; file.hidden = true;
  top.append(sb, q, row); body.append(top, grid, file);
  const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); e.target._in(); } }, { rootMargin: '300px' });
  const mark = () => grid.querySelectorAll('.fl-f').forEach(x => x.classList.toggle('a', x._f === (it.font || 'Hind Siliguri')));
  const tile = f => {
    const x = el('button', 'fl-f', `<span class="fl-n"></span><i class="fl-d">↓</i>`); x._f = f; x.title = f; x.setAttribute('aria-label', LABEL[f] || f);
    const n = x.firstChild, my = MY_FONTS.includes(f);
    x._in = () => {
      const d = art[f];
      if (d) n.innerHTML = d[0] === '*' ? `<svg viewBox="0 0 540 180"><path d="${d.slice(1)}"/></svg>` : `<svg viewBox="0 0 108 36"><path d="${d}"/></svg>`;
      else { n.textContent = LABEL[f] || f.replace(/^My /, ''); n.style.fontFamily = `"${f}"`; }
      x.classList.toggle('new', !my && !here(f));
    };
    // tap = use it · long press = save / unsave (My fonts: remove)
    let tm = 0, held = false;
    const hold = () => { held = true; if (my) { void dropMyFont(f).then(draw); return toast('Font removed'); } const a = favs(), i = a.indexOf(f); if (i >= 0) a.splice(i, 1); else a.unshift(f); try { localStorage.setItem(FAV, JSON.stringify(a.slice(0, 200))); } catch (e) { /* full */ } toast(i >= 0 ? 'Removed from Saved' : 'Added to Saved'); x.classList.toggle('sv', i < 0); if (cat === 'saved') draw(); };
    x.onpointerdown = () => { held = false; tm = setTimeout(hold, 550); }; x.onpointerup = x.onpointerleave = x.onpointercancel = () => clearTimeout(tm); x.oncontextmenu = e => e.preventDefault();
    x.onclick = async () => {
      if (held) return; x.classList.add('ld');
      const ok = await pick(f).then(() => true, () => false); x.classList.remove('ld'); x.classList.toggle('new', !ok);
      if (!ok) return toast('Font did not download. Check the internet and tap again'); mark();
      if (!isBnFont(f) && !my && /[\u0980-\u09FF]/.test(it.text || '')) toast('This is an English font. For Bangla text choose one from "Bangla".', 3500);
    };
    if (favs().includes(f)) x.classList.add('sv');
    grid.appendChild(x); io.observe(x);
  };
  const draw = async () => {
    const me = ++live, s = q.value.trim().toLowerCase(); grid.innerHTML = '';
    row.querySelectorAll('button').forEach(b => b.classList.toggle('a', b._k === cat && !s));
    let list = [], need = [];
    if (s) { list = [...BN_FONTS.filter(f => (f[0] + ' ' + f[1]).toLowerCase().includes(s)).map(f => f[0]), ...ALL.filter(f => f.toLowerCase().includes(s))].slice(0, 120); need = ['Bangla', ...new Set(list.filter(f => HOME[f]).map(f => HOME[f][0]))]; }
    else if (cat === 'saved') { list = favs(); need = [...new Set(list.map(f => (isBnFont(f) ? 'Bangla' : HOME[f] && HOME[f][0])).filter(Boolean))]; }
    else if (cat === 'Bangla') { list = BN_FONTS.map(f => f[0]); need = [cat]; }
    else if (cat === 'My fonts') { await loadMyFonts(); list = [...MY_FONTS]; }
    else { list = FONT_CATS.find(c => c[0] === cat)[1]; need = [cat]; }
    if (need.length && need.some(n => !wait[n])) { grid.appendChild(el('div', 'fl-w', '<i></i><i></i>')); }
    await Promise.all([linkFonts(), ...need.map(loadArt)]); if (me !== live || !grid.isConnected) return;
    grid.innerHTML = '';
    if (cat === 'My fonts' && !s) { const a = el('button', 'fl-f fl-add', '＋ Add'); a.onclick = () => file.click(); grid.appendChild(a); }
    else if (!s && cat !== 'saved') { const a = el('button', 'fl-f', '<span class="fl-n fl-sys">DEFAULT</span>'); a._f = 'Hind Siliguri'; a.onclick = () => pick('Hind Siliguri').then(mark); grid.appendChild(a); }
    list.forEach(tile); mark();
    if (!list.length) grid.appendChild(el('p', 'tp-note fl-e', s ? 'No font with this name.' : cat === 'saved' ? 'Press and hold a font you like to keep it here.' : 'Add your own .ttf or .otf font. The file stays on this device.'));
  };
  for (const [k, n] of CATS) { const b = el('button', '', n); b._k = k; if (k === 'saved') b.setAttribute('aria-label', 'Saved'); b.onclick = () => { cat = k; q.value = ''; b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); void draw(); }; row.appendChild(b); }
  sb.onclick = () => { q.hidden = !q.hidden; row.hidden = !q.hidden; if (q.hidden) { q.value = ''; void draw(); } else q.focus(); };
  q.oninput = () => void draw();
  file.onchange = async () => { const f = file.files[0]; file.value = ''; if (!f) return; try { const n = await addMyFont(f); await pick(n); await draw(); toast('Font added'); } catch (e) { toast(String(e.message || e), 4000); } };
  void draw(); setTimeout(() => { const a = row.querySelector('.a'); if (a) a.scrollIntoView({ inline: 'center', block: 'nearest' }); }, 0);
}
