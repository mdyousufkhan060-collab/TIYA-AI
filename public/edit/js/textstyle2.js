// MY ROSE BD Editing — extra text settings for the new CapCut-style text panel (owner, Dec 24 2026):
// Case (TT · tt · Tt), line spacing, alignment (left · centre · right), underline and Curve (bent text).
// Bold is the weight, italic goes in the font string. All drawn by drawText, so preview = export.

export function caseText(t, c) {
  if (!c || !t) return t;
  if (c === 'upper') return t.toUpperCase();
  if (c === 'lower') return t.toLowerCase();
  if (c === 'title') return t.toLowerCase().replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toUpperCase());
  return t;
}
/** x offset of one line inside the block (block centre = 0) */
export const alignX = (it, w, bw) => (it.align === 'left' ? -bw / 2 + w / 2 : it.align === 'right' ? bw / 2 - w / 2 : 0);
/** underline under one drawn line */
export function underline(ctx, it, x, y, w, px) {
  ctx.save(); ctx.shadowColor = 'transparent'; ctx.fillStyle = it.color || '#fff';
  ctx.fillRect(x - w / 2, y + px * 0.42, w, Math.max(1, px * 0.06)); ctx.restore();
}
/** draw one line bent on a circle. curve -1..1 (+ = smile ∪, - = arch ∩). paint(ch, x, y) draws one grapheme at 0,0 */
export function drawCurved(ctx, text, cx, cy, px, curve, paint) {
  const seg = typeof Intl !== 'undefined' && Intl.Segmenter ? Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text), s => s.segment) : Array.from(text);
  const total = ctx.measureText(text).width; if (!total) return;
  const ang = Math.max(0.15, Math.abs(curve)) * Math.PI * 1.2 * Math.sign(curve || 1); // how much of the circle the line uses
  const R = total / Math.abs(ang), smile = curve > 0;
  const oy = smile ? cy - R : cy + R; // circle centre: above the line for a smile, below for an arch
  let acc = 0;
  for (const ch of seg) {
    const w = ctx.measureText(ch).width, mid = acc + w / 2; acc += w;
    const a = (mid / total - 0.5) * Math.abs(ang);
    ctx.save();
    ctx.translate(cx + Math.sin(a) * R, smile ? oy + Math.cos(a) * R : oy - Math.cos(a) * R);
    ctx.rotate(smile ? -a : a);
    paint(ch, 0, 0);
    ctx.restore();
  }
}
