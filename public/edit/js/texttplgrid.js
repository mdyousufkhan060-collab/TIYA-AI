// MY ROSE BD Editing — the Templates tab of the text panel (Dec 24 2026 23:42, owner's screen recording): sections in one row, four moving
// tiles in a row. A tap gives the whole look (words' font, colours, frame, movement); words he already typed stay.
import { TT_SECTIONS } from './texttpldata.js';
import { ttTemplate, ttCount, paintTile } from './textfxpanel.js';
import { ensureFonts, linkFonts } from './fonts.js';

const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const MOVES = ['pop', 'type', 'up', 'beat', 'flick', 'swing', 'zoom', 'side'], ANIM = { pop: 'pop', type: 'type', up: 'slideU', beat: 'pop', flick: 'fade', swing: 'spin', zoom: 'zoomin', side: 'slideL' };
export const DEFAULT_WORDS = ['', 'Enter text', 'Your text', '\u0986\u09AA\u09A8\u09BE\u09B0 \u09B2\u09C7\u0996\u09BE'];
const KEYS = ['font', 'weight', 'size', 'color', 'plate', 'wa', 'sub', 'stroke', 'strokeW', 'bg', 'glow', 'shadow', 'tp'];
let sec = 0;

export function templateTab(body, it, apply) {
  void linkFonts();
  const row = el('div', 'fl-cats fl-one'), grid = el('div', 'tg-grid'); body.append(row, grid);
  const io = new IntersectionObserver(es => { for (const e of es) { e.target.classList.toggle('run', e.isIntersecting); if (e.isIntersecting && !e.target._ok) { e.target._ok = true; const { cv, t } = e.target; ensureFonts([t]).then(() => { const pale = paintTile(cv, t); e.target.classList.add(pale); }); } } }, { rootMargin: '120px' });
  const draw = () => {
    grid.innerHTML = ''; row.querySelectorAll('button').forEach((b, i) => b.classList.toggle('a', i === sec));
    const none = el('button', 'tg-t', '<span class="fl-sys">Default</span>'); none.onclick = () => apply(x => { for (const k of KEYS) delete x[k]; Object.assign(x, { font: 'Hind Siliguri', weight: 700, size: 90, color: '#ffffff', stroke: '#000000', strokeW: 0.12, shadow: true, bg: '', tplId: '' }); }); grid.appendChild(none);
    for (let i = 0; i < ttCount(sec); i++) {
      const t = ttTemplate(sec, i), id = sec + ':' + i, mv = MOVES[(i * 3 + sec) % MOVES.length], x = el('button', 'tg-t' + (it.tplId === id ? ' a' : ''), `<canvas class="m-${mv}" style="animation-delay:-${((i * 0.37) % 2.4).toFixed(2)}s" width="200" height="200"></canvas>`);
      x.title = t.text.replace(/\n/g, ' · '); x.cv = x.firstChild; x.t = t; io.observe(x);
      x.onclick = () => {
        apply(y => {
          const mine = !DEFAULT_WORDS.includes(String(y.text || '').trim()) && y.text !== y.tplText;
          for (const k of KEYS) delete y[k];
          const c = JSON.parse(JSON.stringify(t)); delete c.x; delete c.y;
          if (mine) { delete c.text; delete c.sub; if (/[\u0980-\u09FF]/.test(y.text)) { c.font = 'Hind Siliguri'; if (c.tp) c.tp.f2 = 'Hind Siliguri'; } } else c.tplText = c.text;
          Object.assign(y, { color: '#ffffff', stroke: '', strokeW: 0, bg: '', glow: '', shadow: false }, c, { tplId: id, anim: { out: 'fade', combo: 'none', dur: 0.45, in: c.tp ? 'none' : ANIM[mv] } });
          delete y.wt;
        });
        grid.querySelectorAll('.tg-t').forEach(n => n.classList.remove('a')); x.classList.add('a');
      };
      grid.appendChild(x);
    }
  };
  TT_SECTIONS.forEach(([n], i) => { const b = el('button', '', n); b.onclick = () => { sec = i; draw(); b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }; row.appendChild(b); });
  draw(); setTimeout(() => { const a = row.querySelector('.a'); if (a) a.scrollIntoView({ inline: 'center', block: 'nearest' }); }, 0);
}
