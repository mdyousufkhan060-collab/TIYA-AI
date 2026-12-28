/**
 * 🔒 Dec 28 2026 (owner OK on ROSE-Draws-Design.jpg): the drawing itself, one plain SVG in the colour of the one who talks, light and dark.
 * Everything is our own drawing; pieces come up one after another (class rb-p, the time is in RoseBoard.tsx). The same SVG is saved as a picture.
 */
import React from 'react';
import type { Board, BoardItem } from '../../lib/roseBoard';
import { lookOn, lookText } from '../look/lookData';

const EMO = '"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif';
export const FONT = "'DM Sans','Noto Sans Bengali',system-ui,sans-serif";
const bn = (x: number | string) => String(x).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);
let ctx: CanvasRenderingContext2D | null = null;
const width = (t: string, size: number, w = 700) => { ctx = ctx || document.createElement('canvas').getContext('2d'); if (!ctx) return t.length * size * 0.55; ctx.font = `${w} ${size}px ${FONT}`; return ctx.measureText(t).width; };
/** words into lines that fit; the last one gets … when there is no more room */
export function lines(t: string, size: number, max: number, rows: number, w = 700): string[] {
  const out: string[] = []; let cur = '';
  for (const word of t.split(' ')) { const q = cur ? `${cur} ${word}` : word; if (cur && width(q, size, w) > max) { out.push(cur); cur = word; } else cur = q; }
  if (cur) out.push(cur);
  const cut = out.slice(0, rows);
  if (out.length > rows) cut[rows - 1] += ' …';
  return cut.map((l) => { let s = l; if (width(s, size, w) <= max) return s; const g = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? Array.from(new Intl.Segmenter('bn').segment(l), (x) => x.segment) : [...l]; while (g.length > 2 && width(`${s}`, size, w) > max) { g.pop(); s = `${g.join('')}…`; } return s; });
}
const mix = (c: string, bg: string, k: number) => { const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), a = p(c), b = p(bg); return `#${a.map((v, i) => Math.round(v * k + b[i] * (1 - k)).toString(16).padStart(2, '0')).join('')}`; };

export const BoardArt: React.FC<{ b: Board; W: number; H: number; light: boolean; color: string; still?: boolean }> = ({ b, W, H: H0, light, color, still }) => {
  const bg = light ? '#ffffff' : '#0b0b0d', ink = light ? '#141414' : '#F4F4F6', mute = light ? '#5a5d66' : '#a9acb6', line = light ? '#E7E3E5' : '#2a2a30', on = lookOn(color);
  const k = Math.min(1.5, Math.max(1, Math.min(W / 340, H0 / 270)));
  // a piece: comes up after the ones before it (only new pieces when a line is added)
  const P = (i: number, node: React.ReactNode, key: React.Key) => <g key={key} className={still || i < b.from ? undefined : 'rb-p'} data-i={Math.max(0, i - b.from)}>{node}</g>;
  const text = (t: string, x: number, y: number, size: number, max: number, rows: number, o: { fill?: string; w?: number; a?: 'middle' | 'start' } = {}) => lines(t, size, max, rows, o.w || 700).map((l, i) => <text key={i} x={x} y={y + i * size * 1.28} fontSize={size} fontWeight={o.w || 700} fill={o.fill || ink} textAnchor={o.a || 'middle'} fontFamily={FONT}>{l}</text>);
  const emo = (e: string, x: number, y: number, s: number) => <text x={x} y={y} fontSize={s} textAnchor="middle" fontFamily={EMO}>{e}</text>;
  const arrow = (x1: number, y1: number, x2: number, y2: number) => { const a = Math.atan2(y2 - y1, x2 - x1), q = (d: number) => `${x2 - 9 * k * Math.cos(a + d)} ${y2 - 9 * k * Math.sin(a + d)}`; return <path d={`M${x1} ${y1}L${x2} ${y2}M${q(0.5)}L${x2} ${y2}L${q(-0.5)}`} stroke={color} strokeWidth={2.4 * k} fill="none" strokeLinecap="round" strokeLinejoin="round" />; };
  const node = (it: BoardItem, x: number, y: number, max: number) => <>{it.icon ? emo(it.icon, x, y + 27 * k, 27 * k) : <circle cx={x} cy={y + 17 * k} r={6 * k} fill={color} />}{text(it.name, x, y + 45 * k, 13 * k, max, 2)}</>;
  let H = H0, body: React.ReactNode = null;

  if (b.kind === 'chart') {
    const top = 26 * k, foot = 38 * k, base = H - foot, max = Math.max(1, ...b.items.map((i) => i.value || 0)), step = W / b.items.length, bw = Math.min(54, step * 0.62);
    const best = b.items.findIndex((i) => i.value === max), fs = (s: number) => Math.max(9.5, Math.min(s * k, step * 0.3));
    body = <>
      {[0.5, 1].map((g) => <line key={g} x1={0} x2={W} y1={base - (base - top) * g} y2={base - (base - top) * g} stroke={line} />)}
      {b.items.map((it, i) => { const v = it.value || 0, h = v ? Math.max(3, (v / max) * (base - top)) : 0, x = step * i + (step - bw) / 2, r = Math.min(4, h / 2), lab = `${b.unit && b.unit !== '%' ? b.unit : ''}${bn(v.toLocaleString('en-IN'))}${b.unit === '%' ? '%' : ''}`;
        let s = fs(12); while (s > 8 && width(lab, s) > step - 2) s -= 0.5;
        return <React.Fragment key={i}>{P(i, <>{h > 0 && <path d={`M${x} ${base}V${base - h + r}q0 ${-r} ${r} ${-r}h${bw - 2 * r}q${r} 0 ${r} ${r}V${base}Z`} fill={i === best ? color : mix(color, bg, 0.5)} />}
          <text x={x + bw / 2} y={base - h - 7} textAnchor="middle" fontSize={s} fontWeight={700} fill={ink} fontFamily={FONT}>{lab}</text></>, i)}
          {text(it.name, x + bw / 2, base + 16 * k, fs(12), step - 2, 2, { fill: mute, w: 500 })}</React.Fragment>; })}
      <line x1={0} x2={W} y1={base} y2={base} stroke={mute} />
    </>;
  } else if (b.kind === 'picture' && b.centre) {
    H = Math.max(H0, 300 * k);
    const cx = W / 2, xs = (m: number) => Array.from({ length: m }, (_, i) => (W / m) * (i + 0.5)), nh = 62 * k, bh = 98 * k, bw2 = Math.min(W * 0.5, 160 * k);
    const cy = b.items.length && b.outs.length ? H / 2 : b.items.length ? H - bh / 2 - 6 : bh / 2 + 6, t = cy - bh / 2, u = cy + bh / 2, oy = H - nh;
    const ni = b.items.length;
    body = <>
      {xs(ni).map((x, i) => P(i, <>{node(b.items[i], x, 0, W / ni - 6)}{arrow(x + (cx - x) * 0.12, nh + 5 * k, cx + (x - cx) * 0.4, t - 5 * k)}</>, `i${i}`))}
      {P(ni, <><rect x={cx - bw2 / 2} y={t} width={bw2} height={bh} fill={mix(color, bg, light ? 0.12 : 0.2)} stroke={color} strokeWidth={2} />{b.centre.icon ? emo(b.centre.icon, cx, t + 52 * k, 44 * k) : null}{text(b.centre.name, cx, t + (b.centre.icon ? 74 : 46) * k, 14.5 * k, bw2 - 12, b.centre.icon ? 1 : 2, { w: 800 })}</>, 'c')}
      {xs(b.outs.length).map((x, i) => P(ni + 1 + i, <>{arrow(cx + (x - cx) * 0.4, u + 5 * k, x - (x - cx) * 0.12, oy - 6 * k)}{node(b.outs[i], x, oy, W / b.outs.length - 6)}</>, `o${i}`))}
    </>;
  } else if (b.kind === 'circle') {
    H = Math.max(H0, 300 * k);
    const m = b.items.length, cx = W / 2, cy = H / 2, rx = Math.min(W / 2 - 52 * k, H * 0.62), ry = H / 2 - 36 * k, at = (i: number) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / m; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; };
    body = <>{b.centre && text(b.centre.name, cx, cy + 5 * k, 15 * k, rx * 0.95, 2, { w: 800, fill: color })}
      {b.items.map((it, i) => { const [x, y] = at(i), [p, q] = at((i + 1) % m), d = Math.hypot(p - x, q - y) || 1, g = Math.min(0.36, (48 * k) / d); return P(i, <>{node(it, x, y - 31 * k, 104 * k)}{arrow(x + (p - x) * g, y + (q - y) * g, p - (p - x) * g, q - (q - y) * g)}</>, i); })}</>;
  } else {
    const sq = 26 * k, fit = Math.min(62 * k, H0 / Math.max(1, b.items.length)); let y0 = 0;
    const rows = b.items.map((it) => { const rw = it.right ? Math.min(W * 0.42, width(it.right, 15 * k, 800)) : 0, max = W - sq - 14 - (rw ? rw + 10 : it.icon ? 40 * k : 4), nl = lines(it.name, 15 * k, max, 2).length, need = (nl * 19.2 + (it.small ? 17 : 0) + 12) * k, h = Math.max(need, 44 * k, fit), y = y0; y0 += h; return { it, max, nl, need, h, y }; });
    H = Math.max(H0, y0 + 2);
    body = rows.map(({ it, max, nl, need, h, y }, i) => { const my = y + h / 2, ty = my - need / 2 + 20 * k;
      return P(i, <>{i > 0 && <line x1={0} x2={W} y1={y} y2={y} stroke={line} />}{it.right && it.icon ? emo(it.icon, sq / 2, my + 8 * k, 22 * k) : <><rect x={0} y={my - sq / 2} width={sq} height={sq} fill={it.done ? '#16a34a' : color} /><text x={sq / 2} y={my + 4.8 * k} fontSize={13 * k} fontWeight={800} textAnchor="middle" fill={it.done ? '#fff' : on} fontFamily={FONT}>{it.done ? '✓' : bn(i + 1)}</text></>}
        {text(it.name, sq + 12, ty, 15 * k, max, 2, { a: 'start' })}{it.small && text(it.small, sq + 12, ty + (nl * 19.2 - 1.5) * k, 12.5 * k, max, 1, { a: 'start', fill: mute, w: 500 })}{it.right ? <text x={W} y={my + 5.5 * k} fontSize={15 * k} fontWeight={800} textAnchor="end" fill={lookText(color, light)} fontFamily={FONT}>{lines(it.right, 15 * k, W * 0.42, 1, 800)[0]}</text> : it.icon && emo(it.icon, W - 15 * k, my + 7.5 * k, 21 * k)}</>, i); });
  }
  return <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ display: 'block' }} role="img" aria-label={b.title}>{body}</svg>;
};
