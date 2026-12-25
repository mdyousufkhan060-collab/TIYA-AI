// MY ROSE BD Editing — Translate captions (Dec 24 2026, owner: finish the grey buttons). Clip › Translate.
// The captions already on the timeline are translated with the user's OWN free Gemini key (nothing is charged to MY ROSE BD):
// Replace = only the new language, Both = the old line with the new one under it. Times and looks stay. Undo brings it all back.
import { S, change } from './store.js';
import * as player from './player.js';
import { openPanel, closePanel, toast } from './tools.js';
import { autoCaptionPanel } from './autocaption.js';
import { userKey, translateLines } from './aikey.js';
import { wantFont } from './fonts.js';

const TO = [['Bangla', 'Bangla'], ['English', 'English'], ['Hindi', 'Hindi'], ['Arabic', 'Arabic'], ['Urdu', 'Urdu'], ['Spanish', 'Español'], ['Malay', 'Melayu'], ['Chinese', 'Chinese']];
let to = 'English', mode = 'replace';
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const caps = () => S.P.texts.filter(x => x.caption && String(x.text).trim()).sort((a, b) => a.start - b.start);

export function translatePanel() {
  openPanel('translate', 'Translate captions', b => {
    b.classList.add('tp');
    if (!caps().length) {
      b.appendChild(el('p', 'tp-note', 'Make captions first, then translate them here.'));
      const go = el('button', 'bigbtn', 'Auto captions'); go.onclick = () => autoCaptionPanel(); b.appendChild(go); return;
    }
    const row = (label, list, get, set) => { const r = el('div', 'tp-row'); r.appendChild(el('b', '', label)); const c = el('div', 'tp-ctl'); c.style.flexWrap = 'wrap'; const d = () => { c.innerHTML = ''; for (const [k, n] of list) { const x = el('button', 'tp-btn' + (get() === k ? ' a' : ''), n); x.onclick = () => { set(k); d(); }; c.appendChild(x); } }; d(); r.appendChild(c); b.appendChild(r); };
    row('Translate to', TO, () => to, k => { to = k; });
    row('Show', [['replace', 'Only the new language'], ['both', 'Both']], () => mode, k => { mode = k; });
    const go = el('button', 'bigbtn', 'Translate'); go.onclick = () => run(go); b.appendChild(go);
    b.appendChild(el('p', 'tp-note', userKey() ? 'Runs on your own Gemini key.' : 'This needs your own free Gemini key. Add it in ROSE › Settings › Connections, then come back.'));
  });
}
async function run(go) {
  if (!userKey()) return toast('Gemini key not found. Add it in ROSE › Settings › Connections.', 5000);
  const list = caps(), src = list.map(x => x.tr0 || x.text); // tr0 = the first words, so translating again never stacks
  go.disabled = true; go.textContent = 'Translating…';
  try {
    const out = await translateLines(src, to);
    const now = new Set(S.P.texts); if (list.some(x => !now.has(x))) return toast('The project changed, tap again');
    change(() => list.forEach((x, i) => { x.tr0 = src[i]; x.text = mode === 'both' ? src[i] + '\n' + out[i] : out[i]; delete x.wt; if (x.anim && /^p:cap/.test(x.anim.in || '')) x.anim = { ...x.anim, in: 'none' }; }));
    list.forEach(x => wantFont(x.font, x.weight)); player.refresh(); closePanel();
    toast(`${list.length.toLocaleString('en-US')} captions translated · Undo to go back`, 4500);
  } catch (e) {
    toast(e.status === 429 ? 'The free limit of your key is used up for now, try again soon' : 'Translation failed: ' + String(e.message || e).slice(0, 100), 6000);
  } finally { go.disabled = false; go.textContent = 'Translate'; }
}
