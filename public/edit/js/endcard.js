// MY ROSE BD Editing — the MY ROSE BD ending of every video. Dec 24 2026 (owner: more beautiful than CapCut's): 3 seconds,
// drawn by the same code in the preview and in the export. One message and one colour per project.
export const END_SECONDS = 3;

export const END_LINES = [
  { k: 'Your own online shop', s: '15 days free · a website in your name' },
  { k: 'ROSE AI assistant', s: 'Speaks Bangla · gets work done' },
  { k: 'Orders, courier, accounts', s: 'All in one place · MY ROSE BD' },
  { k: 'Free video editor', s: 'MY ROSE BD Editing · phone and computer' },
  { k: 'Shop website', s: 'Products, prices, orders · one link' },
  { k: 'Replies to customers', s: 'The ROSE team answers · you just watch' },
];

/** the project's own ending: always the same for one project, so the preview shows exactly what is exported */
export function endPick(P) {
  let h = 7; for (const c of String(P.id || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return { line: END_LINES[h % END_LINES.length], dark: (h >> 5) % 2 === 0 };
}

const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v);
const out = v => 1 - Math.pow(1 - cl(v), 3), io = v => { v = cl(v); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
const back = v => { v = cl(v); const c = 1.4; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); };

// p: 0..1 through the ending. logoB / logoW: black and white rose pictures.
export function drawEnd(ctx, W, H, p, pick, logoB, logoW) {
  const dark = pick.dark, line = pick.line, t = p * END_SECONDS, at = (a, d) => (t - a) / d;
  const fg = dark ? '#ffffff' : '#111111', red = '#e11d48', m = Math.min(W, H, H / 1.12);
  ctx.save(); ctx.filter = 'none'; ctx.globalAlpha = 1;
  ctx.fillStyle = dark ? '#000' : '#fff'; ctx.fillRect(0, 0, W, H);
  const cx = W / 2, ly = H / 2 - m * 0.27, R = m * 0.24;
  // the whole picture comes slowly closer
  const z = 1 + 0.035 * p; ctx.translate(cx, H / 2); ctx.scale(z, z); ctx.translate(-cx, -H / 2);
  // soft red light behind the rose
  const gl = out(at(0.35, 0.7)); if (gl > 0) { const g = ctx.createRadialGradient(cx, ly, 0, cx, ly, R * 2.4); g.addColorStop(0, `rgba(225,29,72,${(dark ? 0.34 : 0.17) * gl})`); g.addColorStop(1, 'rgba(225,29,72,0)'); ctx.fillStyle = g; ctx.fillRect(cx - R * 2.4, ly - R * 2.4, R * 4.8, R * 4.8); }
  // a red ring draws itself around the rose, then opens and fades
  const ring = io(at(0.05, 0.6)), gone = out(at(0.72, 0.55));
  if (ring > 0 && gone < 1) { ctx.save(); ctx.globalAlpha = 1 - gone; ctx.strokeStyle = red; ctx.lineCap = 'round'; ctx.lineWidth = m * 0.009 * (1 - gone * 0.6); ctx.beginPath(); ctx.arc(cx, ly, R * (1 + gone * 0.55), -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ring); ctx.stroke(); ctx.restore(); }
  // petals fly out when the ring closes
  const pt = t - 0.66;
  if (pt > 0 && pt < 1.7) for (let i = 0; i < 18; i++) {
    const a = i * 2.399 + 0.4, sp = 0.55 + ((i * 37) % 10) / 14, d = R * (0.9 + 1.9 * sp * out(pt / 1.3)), x = cx + Math.cos(a) * d * 1.15, y = ly + Math.sin(a) * d * 0.8 + m * 0.11 * pt * pt, s = m * (0.012 + ((i * 13) % 7) / 700);
    ctx.save(); ctx.globalAlpha = cl(1.5 - pt / 1.05) * 0.95; ctx.translate(x, y); ctx.rotate(a + pt * (i % 2 ? 3 : -3)); ctx.scale(1, 0.45 + 0.4 * Math.abs(Math.cos(pt * 5 + i)));
    ctx.fillStyle = i % 3 ? red : '#fb7185'; ctx.beginPath(); ctx.moveTo(0, -s * 1.5); ctx.bezierCurveTo(s * 1.5, -s, s * 1.2, s * 1.1, 0, s * 1.5); ctx.bezierCurveTo(-s * 1.2, s * 1.1, -s * 1.5, -s, 0, -s * 1.5); ctx.fill(); ctx.restore();
  }
  // the rose opens from its middle
  const lp = cl(at(0.3, 0.6)); const logo = dark ? logoW : logoB;
  if (lp > 0 && logo && logo.complete && logo.naturalWidth) {
    const k = 0.72 + 0.28 * back(lp), beat = 1 + 0.045 * Math.sin(Math.PI * cl(at(1.9, 0.45))), s = R * 2.35 * k * beat;
    ctx.save(); ctx.globalAlpha = out(lp * 1.6); ctx.beginPath(); ctx.arc(cx, ly, Math.max(0.1, R * 1.7 * out(lp)), 0, Math.PI * 2); ctx.clip();
    ctx.translate(cx, ly); ctx.rotate((1 - out(lp)) * -0.35); ctx.drawImage(logo, -s / 2, -s / 2, s, s); ctx.restore();
  }
  // MY ROSE BD: letter after letter rises from a line, then a light runs over it
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.font = `800 ${(m * 0.118).toFixed(1)}px "Poppins",sans-serif`;
  const name = 'MY ROSE BD', nw = ctx.measureText(name).width, ny = H / 2 + m * 0.085, nx = cx - nw / 2, sw = cl(at(1.75, 0.75));
  let fill = fg; if (sw > 0 && sw < 1) { const x = nx - nw * 0.3 + nw * 1.6 * sw, g = ctx.createLinearGradient(x - nw * 0.14, 0, x + nw * 0.14, m * 0.03); g.addColorStop(0, fg); g.addColorStop(0.5, dark ? '#fb7185' : red); g.addColorStop(1, fg); fill = g; }
  ctx.save(); ctx.beginPath(); ctx.rect(0, ny - m * 0.08, W, m * 0.16); ctx.clip();
  for (let i = 0; i < name.length; i++) { const q = out(at(0.78 + i * 0.045, 0.45)); if (q <= 0) continue; ctx.globalAlpha = cl(q * 1.5); ctx.fillStyle = fill; ctx.fillText(name[i], nx + ctx.measureText(name.slice(0, i)).width, ny + (1 - q) * m * 0.15); }
  ctx.restore();
  const ul = io(at(1.2, 0.45)); ctx.fillStyle = red; ctx.fillRect(cx - nw / 2 * ul, ny + m * 0.08, nw * ul, m * 0.007);
  // the message
  ctx.textAlign = 'center';
  const a1 = out(at(1.35, 0.45)); ctx.globalAlpha = a1; ctx.fillStyle = red; ctx.font = `700 ${(m * 0.074).toFixed(1)}px "Hind Siliguri",sans-serif`; ctx.fillText(line.k, cx, H / 2 + m * 0.24 + (1 - a1) * m * 0.035);
  const a2 = out(at(1.5, 0.45)); ctx.globalAlpha = a2; ctx.fillStyle = fg; ctx.font = `500 ${(m * 0.047).toFixed(1)}px "Hind Siliguri",sans-serif`; ctx.fillText(line.s, cx, H / 2 + m * 0.325 + (1 - a2) * m * 0.03);
  // the address opens from its middle
  const b = io(at(1.7, 0.5)); if (b > 0) {
    ctx.font = `700 ${(m * 0.05).toFixed(1)}px "Poppins",sans-serif`; const bw = ctx.measureText('myrosebd.com').width + m * 0.1, bh = m * 0.095, by = H / 2 + m * 0.4;
    ctx.globalAlpha = 1; ctx.fillStyle = red; ctx.fillRect(cx - bw / 2 * b, by, bw * b, bh);
    ctx.save(); ctx.beginPath(); ctx.rect(cx - bw / 2 * b, by, bw * b, bh); ctx.clip(); ctx.globalAlpha = cl(at(1.9, 0.3)); ctx.fillStyle = '#fff'; ctx.fillText('myrosebd.com', cx, by + bh / 2 + m * 0.002); ctx.restore();
  }
  ctx.restore();
}
