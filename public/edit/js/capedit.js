// 🔒 Dec 25 2026 17:32 (owner: the words can be edited again, and long captions become small ones, as he is used to). Own file.
// Edit captions: words in one caption 1…6 (all captions are cut again at the real word times), fix words, Enter = cut here, ↑ = join with the one above, delete.
import { S, change, uid, select, emit, scheduleSave, totalDur } from './store.js';
import * as player from './player.js';
import { openPanel, toast } from './tools.js';
import { cfg, keep } from './autocaption.js';
import { group } from './capengine.js';

const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const I = d => `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const UP = I('<path d="M12 19V5M6 11l6-6 6 6"/>'), BIN = I('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>');
const split = t => String(t).split(/\s+/).filter(Boolean);
const times = x => { const w = split(x.text); if (Array.isArray(x.wt) && x.wt.length === w.length) return x.wt; const sum = w.reduce((a, q) => a + q.length + 1, 0); let c = 0; return w.map(q => { const v = c / sum; c += q.length + 1; return +v.toFixed(4); }); };
/** a caption → its words with their times */
const wordsOf = x => { const w = split(x.text), t = times(x); return w.map((q, i) => ({ w: q, s: x.start + x.dur * t[i], e: x.start + x.dur * (i + 1 < w.length ? t[i + 1] : 1), x })); };
const copy = (x, o) => { const q = JSON.parse(JSON.stringify(x)); delete q.kf; return { ...q, id: uid(), ...o }; };
const inOrder = L => [...L].sort((a, z) => a.start - z.start);

/** cut all captions again, at most n words in each */
export function resize(n, L) {
  const total = totalDur(S.P), out = [];
  for (const g of new Set(L.map(x => x.capG))) { const own = inOrder(L.filter(x => x.capG === g)); for (const c of group(own.flatMap(wordsOf), total, n)) { const base = own.filter(x => x.start <= c.s + 0.02).pop() || own[0]; out.push(copy(base, { text: c.t, wt: c.wt, start: +c.s.toFixed(3), dur: +Math.max(0.2, c.e - c.s).toFixed(3) })); } }
  change(P => { const gone = new Set(L); P.texts = P.texts.filter(x => !gone.has(x)).concat(out); }, 'project'); if (out[0]) select('text', inOrder(out)[0].id); player.refresh(); return out;
}
/** cut one caption after its first k words */
function cutAt(x, k) {
  const w = split(x.text), t = times(x), c = t[k]; if (k < 1 || k >= w.length || !(c > 0 && c < 1)) return false;
  change(P => { const b = copy(x, { text: w.slice(k).join(' '), wt: t.slice(k).map(v => +((v - c) / (1 - c)).toFixed(4)), start: +(x.start + x.dur * c).toFixed(3), dur: +(x.dur * (1 - c)).toFixed(3) }); x.text = w.slice(0, k).join(' '); x.wt = t.slice(0, k).map(v => +(v / c).toFixed(4)); x.dur = +(x.dur * c).toFixed(3); P.texts.splice(P.texts.indexOf(x) + 1, 0, b); }, 'project'); return true;
}
function join(a, b) {
  const t1 = times(a), t2 = times(b), end = b.start + b.dur, d = Math.max(0.1, end - a.start);
  change(P => { a.text = `${a.text} ${b.text}`.trim(); a.wt = [...t1.map(v => v * a.dur / d), ...t2.map(v => (b.start - a.start + v * b.dur) / d)].map(v => +Math.min(1, Math.max(0, v)).toFixed(4)); a.dur = +d.toFixed(3); P.texts = P.texts.filter(x => x !== b); }, 'project');
}

export function editCaptions(it) {
  let g = it && it.capG;
  openPanel('capedit', 'Edit captions', b => {
    b.classList.add('tp', 'ce'); const mine = () => inOrder(S.P.texts.filter(x => x.caption && (!g || x.capG === g)));
    const draw = (focus, at) => {
      const y = b.scrollTop; b.innerHTML = ''; const all = mine();
      const n = el('div', 'ce-n', '<b>Words in one caption</b><div></div>'); for (const k of [1, 2, 3, 4, 5, 6]) { const q = el('button', k === (cfg.n || 4) ? 'a' : '', k); q.onclick = () => { cfg.n = k; keep(); const r = resize(k, mine()); if (b.isConnected) draw(); else editCaptions(g ? r[0] : null); toast(r.length + ' captions'); }; n.lastChild.appendChild(q); } b.appendChild(n);
      all.forEach((x, i) => {
        const r = el('div', 'cap-line'), tm = el('button', 'cap-tm', `${Math.floor(x.start / 60)}:${String(Math.floor(x.start % 60)).padStart(2, '0')}`), ta = el('textarea'); ta.rows = 1; ta.value = x.text; ta.setAttribute('aria-label', 'Caption ' + (i + 1));
        const up = el('button', 'i', UP), del = el('button', 'i', BIN); up.title = 'Join with the caption above'; del.title = 'Delete'; up.setAttribute('aria-label', up.title); del.setAttribute('aria-label', del.title); const prev = all.slice(0, i).reverse().find(q => q.capG === x.capG); if (!prev) up.style.visibility = 'hidden';
        tm.onclick = () => { const y0 = b.scrollTop; select('text', x.id); player.seek(x.start + 0.05); if (!b.isConnected) { editCaptions(g ? x : null); const n = document.querySelector('.pb.ce'); if (n) n.scrollTop = y0; } }; // choosing something closes the panel on a phone: opened again at the same place
        ta.onfocus = () => { b.querySelectorAll('.cap-line.a').forEach(q => q.classList.remove('a')); r.classList.add('a'); player.seek(x.start + 0.05); };
        ta.oninput = () => { const v = ta.value.replace(/\s*\n\s*/g, ' '); if (v !== ta.value) ta.value = v; if (x.wt && split(v).length !== x.wt.length) delete x.wt; x.text = v; player.refresh(); };
        ta.onchange = () => { scheduleSave(); emit('edit'); };
        ta.onkeydown = e => {
          if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); const k = split(ta.value.slice(0, ta.selectionStart)).length; if (cutAt(x, k)) { player.refresh(); draw(i + 1, 0); } else toast('Put the cursor between two words'); }
          else if (e.key === 'Backspace' && prev && !ta.selectionStart && !ta.selectionEnd) { e.preventDefault(); const p = prev.text.length + 1; join(prev, x); player.refresh(); draw(all.indexOf(prev), p); }
        };
        up.onclick = () => { join(prev, x); player.refresh(); draw(); };
        del.onclick = () => { change(P => { P.texts = P.texts.filter(t => t !== x); }, 'project'); player.refresh(); draw(); };
        r.append(tm, ta, up, del); b.appendChild(r); if (focus === i) setTimeout(() => { ta.focus(); ta.setSelectionRange(at, at); });
      }); b.scrollTop = y;
    }; draw();
  });
}
