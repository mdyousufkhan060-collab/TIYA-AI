// MY ROSE BD Editing — caption word animations (owner, Dec 24 2026: auto captions like CapCut).
// The spoken word is found from the caption's word times (it.wt = start of each word as a share of the caption, 0..1;
// made by autocaption.js). If the words were edited, the time is shared equally. Highlight colour = it.hlColor.
// Same tuple shape as textanimpro.js PART: [key, name, src, mode, stagger, cursor, f(p, s, c)]  (c.it = the text item)

const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const back = p => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); };
// where this word is: u < 0 not yet spoken, 0..1 being spoken, > 1 already spoken
function wordU(c) {
  const it = c.it || {}, n = Math.max(1, c.n), dur = Math.max(0.2, it.dur || 2);
  const wt = Array.isArray(it.wt) && it.wt.length === n ? it.wt : null;
  const a = (wt ? wt[c.i] : c.i / n) * dur, b = (wt ? (c.i + 1 < n ? wt[c.i + 1] : 1) : (c.i + 1) / n) * dur;
  return (c.lt - a) / Math.max(0.05, b - a);
}
const HL = c => (c.it && c.it.hlColor) || '#facc15';
export const CAP_PART = [
  ['capHl', 'Karaoke highlight', 'Captions', 'W', 0, false, (p, s, c) => { const u = wordU(c); if (u >= 0 && u < 1) { s.col = HL(c); s.scale *= 1.06; } }],
  ['capHlBox', 'Highlight box', 'Captions', 'W', 0, false, (p, s, c) => { const u = wordU(c); if (u >= 0 && u < 1) { s.box = HL(c); s.col = '#ffffff'; s.scale *= 1.05; } }],
  ['capPop', 'Word pop', 'Captions', 'W', 0, false, (p, s, c) => { const u = wordU(c); if (u < 0) { s.alpha = 0; return; } const q = cl(u * 3); s.scale *= Math.max(0.01, 0.55 + 0.45 * back(q)); }],
  ['capPopHl', 'Pop + highlight', 'Captions', 'W', 0, false, (p, s, c) => { const u = wordU(c); if (u < 0) { s.alpha = 0; return; } const q = cl(u * 3); s.scale *= Math.max(0.01, 0.6 + 0.4 * back(q)); if (u < 1) s.col = HL(c); }],
  ['capWord', 'One word', 'Captions', 'W', 0, false, (p, s, c) => { const u = wordU(c); if (u < 0 || (u >= 1 && c.i < c.n - 1)) { s.alpha = 0; return; } s.dx -= c.ox; s.dy -= c.oy; s.scale *= Math.max(0.01, 0.7 + 0.3 * back(cl(u * 4))); }],
  ['capReveal', 'Karaoke reveal', 'Captions', 'W', 0, false, (p, s, c) => { const u = wordU(c); if (u < 0) s.alpha *= 0.35; else if (u < 1) s.col = HL(c); }],
  ['capBounce', 'Bounce word', 'Captions', 'W', 0, false, (p, s, c) => { const u = wordU(c); if (u >= 0 && u < 1) { s.dy -= Math.sin(cl(u * 2) * Math.PI) * 0.012; s.col = HL(c); s.scale *= 1.08; } }],
  ['capGlow', 'Glow word', 'Captions', 'W', 0, false, (p, s, c) => { const u = wordU(c); if (u >= 0 && u < 1) { s.glow = HL(c); s.col = '#ffffff'; s.scale *= 1.05; } else if (u < 0) s.alpha *= 0.6; }],
  ['capType', 'Typewriter words', 'Captions', 'W', 0, false, (p, s, c) => { if (wordU(c) < 0) s.alpha = 0; }],
];
