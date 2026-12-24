// MY ROSE BD Editing — PRO motion stickers (owner, Dec 24 2026): professional moving stickers for real video work,
// grouped like CapCut's sticker sections (Social buttons, Callouts & arrows, Sale & shop, Titles, Widgets, FX).
// Every sticker is our own drawing, made in code, so it stays sharp at any size (1080p, 4K) and the text and colour
// can be changed. Company buttons use the companies' own logos from /brand/social (same files as the rest of ROSE).
// A sticker item keeps the normal sticker fields and adds  pro: '<id>'  (+ text, pcol). Preview = export (same clock).
import { stkImg } from './stickerimg.js';

const TAU = Math.PI * 2;
const FONT = '"Poppins","Hind Siliguri",sans-serif';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const eo = x => 1 - Math.pow(1 - cl(x), 3);                 // ease out
const eio = x => { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const back = x => { x = cl(x); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const seg = (t, a, b) => cl((t - a) / (b - a));              // 0..1 between a and b
function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function txt(c, s, x, y, size, col, weight = 800, align = 'center', maxW) {
  c.font = `${weight} ${size}px ${FONT}`; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle';
  if (maxW) { const w = c.measureText(s).width; if (w > maxW) { c.font = `${weight} ${size * maxW / w}px ${FONT}`; } }
  c.fillText(s, x, y);
}
function shadow(c, blur = 18, y = 6, a = .35) { c.shadowColor = `rgba(0,0,0,${a})`; c.shadowBlur = blur; c.shadowOffsetY = y; }
function noShadow(c) { c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0; }
function logo(c, k, x, y, s) { const im = stkImg('/brand/social/' + k + '.png'); if (im) c.drawImage(im, x - s / 2, y - s / 2, s, s); else { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, s / 2, 0, TAU); c.fill(); } }
function cursor(c, x, y, s, down) { // hand pointer
  c.save(); c.translate(x, y); c.scale(s / 100 * (down ? .88 : 1), s / 100 * (down ? .88 : 1));
  shadow(c, 10, 4, .35);
  c.fillStyle = '#fff'; c.strokeStyle = '#111'; c.lineWidth = 5; c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(0, 0); c.lineTo(0, -52); c.quadraticCurveTo(0, -62, 10, -62); c.quadraticCurveTo(20, -62, 20, -52); c.lineTo(20, -26);
  c.quadraticCurveTo(22, -34, 31, -33); c.quadraticCurveTo(40, -32, 40, -22);
  c.quadraticCurveTo(43, -28, 51, -26); c.quadraticCurveTo(59, -24, 58, -14);
  c.quadraticCurveTo(62, -19, 69, -16); c.quadraticCurveTo(76, -12, 75, -2); c.lineTo(73, 22); c.quadraticCurveTo(70, 44, 50, 48);
  c.lineTo(22, 48); c.quadraticCurveTo(10, 46, 2, 32); c.lineTo(-18, 2); c.quadraticCurveTo(-22, -8, -12, -10); c.quadraticCurveTo(-5, -11, 0, -2); c.closePath();
  c.fill(); noShadow(c); c.stroke();
  c.restore();
}
function ripple(c, x, y, p, col = 'rgba(255,255,255,') { if (p <= 0 || p >= 1) return; c.save(); c.strokeStyle = col + (1 - p) + ')'; c.lineWidth = 6 * (1 - p) + 1; c.beginPath(); c.arc(x, y, 14 + p * 60, 0, TAU); c.stroke(); c.restore(); }
function star(c, x, y, r1, r2, n = 5, rot = -Math.PI / 2) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r2 : r1, a = rot + i * Math.PI / n; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); }
function heart(c, x, y, s) { c.beginPath(); c.moveTo(x, y + s * .35); c.bezierCurveTo(x - s * 1.1, y - s * .3, x - s * .5, y - s * 1, x, y - s * .45); c.bezierCurveTo(x + s * .5, y - s * 1, x + s * 1.1, y - s * .3, x, y + s * .35); c.closePath(); }
function thumb(c, x, y, s, col) { // thumbs up
  c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.fillStyle = col;
  rr(c, -46, -6, 20, 50, 5); c.fill();
  c.beginPath(); c.moveTo(-20, -4); c.lineTo(-2, -30); c.quadraticCurveTo(4, -50, 14, -48); c.quadraticCurveTo(24, -45, 18, -22); c.lineTo(15, -10);
  c.lineTo(38, -10); c.quadraticCurveTo(50, -9, 48, 3); c.lineTo(40, 36); c.quadraticCurveTo(37, 45, 26, 45); c.lineTo(-20, 45); c.closePath(); c.fill();
  c.restore();
}
function bell(c, x, y, s, col, rot = 0) {
  c.save(); c.translate(x, y - s * .45); c.rotate(rot); c.translate(0, s * .45); c.fillStyle = col;
  c.beginPath(); c.moveTo(-s * .42, s * .25); c.quadraticCurveTo(-s * .34, s * .1, -s * .34, -s * .12); c.quadraticCurveTo(-s * .34, -s * .46, 0, -s * .48);
  c.quadraticCurveTo(s * .34, -s * .46, s * .34, -s * .12); c.quadraticCurveTo(s * .34, s * .1, s * .42, s * .25); c.closePath(); c.fill();
  c.beginPath(); c.arc(0, s * .32, s * .1, 0, TAU); c.fill(); c.beginPath(); c.arc(0, -s * .5, s * .06, 0, TAU); c.fill();
  c.restore();
}
function strokePath(c, pts, p, w, col) { // draw a polyline progressively (p 0..1), round caps
  if (p <= 0) return; let L = 0; const d = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); d.push(l); L += l; }
  let left = L * cl(p); c.save(); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length && left > 0; i++) { const k = Math.min(1, left / d[i - 1]); c.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k); left -= d[i - 1]; }
  c.stroke(); c.restore();
}
const bez = (a, b, cc, d, n = 40) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * cc[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * cc[1] + t * t * t * d[1]]); } return o; };
function arrowHead(c, x, y, ang, s, col) { c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = col; c.beginPath(); c.moveTo(s, 0); c.lineTo(-s * .7, -s * .75); c.lineTo(-s * .35, 0); c.lineTo(-s * .7, s * .75); c.closePath(); c.fill(); c.restore(); }
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function shine(c, x, y, w, h, p) { // light sweep over a rect clip
  if (p <= 0 || p >= 1) return; c.save(); c.globalCompositeOperation = 'source-atop';
  const sx = x - w * .4 + p * w * 1.8; const g = c.createLinearGradient(sx - 60, 0, sx + 60, 0);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g; c.fillRect(x, y, w, h); c.restore();
}

// ---------- the stickers: [id, section, name, search words, default text, default colour, w, h, draw(c, t, o)] ----------
// draw is called with (0,0) at the centre, in design units (w × h). t = seconds since the sticker started.
function followBtn(c, t, o, { bg, fg, lg, label, done, border }) {
  const L = 3.6, p = t % L, w = 400, h = 104;
  const inn = back(seg(t, 0, .45)); const pressed = p > 1.55 && p < 1.75, on = p > 1.65 && p < 3.2;
  c.save(); c.scale(inn * (pressed ? .95 : 1), inn * (pressed ? .95 : 1));
  shadow(c, 24, 8, .3); rr(c, -w / 2, -h / 2, w, h, h / 2); c.fillStyle = on ? (done.bg || '#e5e7eb') : bg; c.fill(); noShadow(c);
  if (border) { c.lineWidth = 3; c.strokeStyle = border; c.stroke(); }
  logo(c, lg, -w / 2 + 58, 0, 66);
  txt(c, on ? done.label : (o.text || label), 26, 2, 40, on ? (done.fg || '#374151') : fg, 800, 'center', 250);
  c.save(); rr(c, -w / 2, -h / 2, w, h, h / 2); c.clip(); shine(c, -w / 2, -h / 2, w, h, seg(p, .5, 1.3)); c.restore();
  c.restore();
  const cx = w / 2 - 70, cy = 40, mv = eio(seg(p, .7, 1.5)), back2 = eio(seg(p, 2.6, 3.3));
  const kx = cx + 160 * (1 - mv) + 160 * back2, ky = cy + 120 * (1 - mv) + 120 * back2;
  ripple(c, cx, cy - 20, seg(p, 1.6, 2.2), 'rgba(255,255,255,');
  if (p > .6 && p < 3.35) cursor(c, kx, ky, 78, pressed);
}
const PRO = [
  // ===== Social =====
  ['yt-sub', 'Social', 'YouTube Subscribe', 'subscribe youtube button bell click সাবস্ক্রাইব ইউটিউব', 'SUBSCRIBE', '#ff0033', 560, 200, (c, t, o) => {
    const L = 4, p = t % L, inn = back(seg(t, 0, .45)), pressed = p > 1.5 && p < 1.7, on = p > 1.6 && p < 3.4;
    c.save(); c.translate(-50, 0); c.scale(inn * (pressed ? .95 : 1), inn * (pressed ? .95 : 1));
    shadow(c, 26, 8, .32); rr(c, -200, -52, 400, 104, 18); c.fillStyle = on ? '#3f3f46' : o.col; c.fill(); noShadow(c);
    c.save(); rr(c, -200, -52, 400, 104, 18); c.clip(); shine(c, -200, -52, 400, 104, seg(p, .3, 1.2)); c.restore();
    logo(c, 'youtube', -140, 0, 62);
    txt(c, on ? 'SUBSCRIBED' : o.text, 30, 2, 40, '#fff', 800, 'center', 260);
    c.restore();
    const rg = on ? Math.sin((p - 1.6) * 22) * .35 * Math.max(0, 1 - (p - 1.6) / 1.2) : 0, bs = back(seg(t, .2, .6));
    c.save(); c.translate(225, 0); c.scale(bs, bs); shadow(c, 18, 6, .3); c.fillStyle = on ? '#3f3f46' : '#fff'; c.beginPath(); c.arc(0, 0, 50, 0, TAU); c.fill(); noShadow(c);
    bell(c, 0, 4, 56, on ? '#fff' : '#18181b', rg);
    if (on && p < 2.6) { c.strokeStyle = on ? '#fff' : '#18181b'; c.lineWidth = 4; for (const s of [-1, 1]) { c.beginPath(); c.arc(0, -4, 40, s > 0 ? -.6 : Math.PI - .4, s > 0 ? .4 : Math.PI + .6); c.stroke(); } }
    c.restore();
    const mv = eio(seg(p, .6, 1.4)), bk = eio(seg(p, 2.8, 3.5)), kx = 60 + 170 * (1 - mv) + 170 * bk, ky = 40 + 120 * (1 - mv) + 120 * bk;
    ripple(c, 60, 20, seg(p, 1.55, 2.1));
    if (p > .5 && p < 3.55) cursor(c, kx, ky, 80, pressed);
  }],
  ['fb-follow', 'Social', 'Facebook Follow', 'facebook follow page like ফেসবুক ফলো', 'Follow', '#1877f2', 420, 220, (c, t, o) => followBtn(c, t, o, { bg: '#fff', fg: '#1877f2', lg: 'facebook', label: 'Follow', done: { label: 'Following ✓', bg: '#1877f2', fg: '#fff' } })],
  ['ig-follow', 'Social', 'Instagram Follow', 'instagram follow ইনস্টাগ্রাম ফলো', 'Follow', '#e1306c', 420, 220, (c, t, o) => followBtn(c, t, o, { bg: '#fff', fg: '#d62976', lg: 'instagram', label: 'Follow', done: { label: 'Following', bg: '#efefef', fg: '#111' } })],
  ['tt-follow', 'Social', 'TikTok Follow', 'tiktok follow টিকটক ফলো', 'Follow', '#fe2c55', 420, 220, (c, t, o) => followBtn(c, t, o, { bg: '#fe2c55', fg: '#fff', lg: 'tiktok', label: 'Follow', done: { label: 'Following', bg: '#2f2f2f', fg: '#fff' } })],
  ['wa-msg', 'Social', 'WhatsApp Message', 'whatsapp message chat order হোয়াটসঅ্যাপ মেসেজ অর্ডার', 'Message us', '#25d366', 420, 220, (c, t, o) => followBtn(c, t, o, { bg: '#25d366', fg: '#fff', lg: 'whatsapp', label: 'Message us', done: { label: 'Chat open ✓', bg: '#128c7e', fg: '#fff' } })],
  ['ms-msg', 'Social', 'Messenger Send', 'messenger message send মেসেঞ্জার', 'Send message', '#0084ff', 420, 220, (c, t, o) => followBtn(c, t, o, { bg: '#fff', fg: '#0084ff', lg: 'messenger', label: 'Send message', done: { label: 'Sent ✓', bg: '#0084ff', fg: '#fff' } })],
  ['yt-like-row', 'Social', 'Like · Share · Subscribe', 'like share subscribe comment row youtube লাইক শেয়ার', 'SUBSCRIBE', '#ff0033', 620, 170, (c, t, o) => {
    const L = 4.5, p = t % L, items = [['like', '#fff'], ['share', '#fff'], ['sub', o.col]];
    items.forEach(([k], i) => {
      const x = -210 + i * 170 + (k === 'sub' ? 40 : 0), s = back(seg(t, .15 * i, .15 * i + .45)), act = p > 1 + i * .7 && p < 3.9, pop = act ? 1 + .15 * Math.max(0, 1 - (p - 1 - i * .7) * 4) : 1;
      c.save(); c.translate(x, 0); c.scale(s * pop, s * pop); shadow(c, 18, 6, .3);
      const w = k === 'sub' ? 240 : 140; rr(c, -w / 2, -45, w, 90, 45); c.fillStyle = k === 'sub' ? (act ? '#3f3f46' : o.col) : (act ? '#1d4ed8' : '#fff'); c.fill(); noShadow(c);
      const fg = k === 'sub' || act ? '#fff' : '#111';
      if (k === 'like') thumb(c, 0, 0, 56, fg);
      if (k === 'share') { c.fillStyle = fg; c.beginPath(); c.moveTo(-26, 18); c.quadraticCurveTo(-22, -12, 8, -12); c.lineTo(8, -28); c.lineTo(34, 0); c.lineTo(8, 28); c.lineTo(8, 10); c.quadraticCurveTo(-14, 8, -26, 18); c.fill(); }
      if (k === 'sub') txt(c, act ? 'SUBSCRIBED' : o.text, 0, 2, 30, '#fff', 800, 'center', 210);
      c.restore();
      if (Math.abs(p - (1 + i * .7)) < .5) ripple(c, x, 0, seg(p, 1 + i * .7, 1.5 + i * .7));
    });
    const tgt = cl(Math.floor((p - .6) / .7), 0, 2), xs = [-210, -40, 170], tp = ((p - .6) % .7) / .7;
    if (p > .5 && p < 3.2) { const from = tgt === 0 ? 300 : xs[tgt - 1], to = xs[tgt]; cursor(c, from + (to - from) * eio(tp * 1.4) + 20, 38, 70, tp > .55 && tp < .75); }
  }],
  ['like-pop', 'Social', 'Like counter', 'like thumbs up count লাইক', '', '#1877f2', 300, 300, (c, t, o) => {
    const p = t % 2.4, s = back(seg(t, 0, .4)) * (1 + .12 * Math.sin(Math.min(1, p / .5) * Math.PI));
    c.save(); c.scale(s, s); shadow(c, 26, 8, .3); c.fillStyle = o.col; c.beginPath(); c.arc(0, -10, 100, 0, TAU); c.fill(); noShadow(c); thumb(c, 4, -10, 110, '#fff'); c.restore();
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, q = seg(p, .1, .7); if (q > 0 && q < 1) { c.fillStyle = `rgba(255,255,255,${1 - q})`; c.beginPath(); c.arc(Math.cos(a) * (110 + q * 40), -10 + Math.sin(a) * (110 + q * 40), 8 * (1 - q), 0, TAU); c.fill(); } }
  }],
  ['heart-count', 'Social', 'Hearts & followers', 'heart notification follower instagram like count নোটিফিকেশন', '', '#ff2d55', 420, 220, (c, t, o) => {
    const s = back(seg(t, 0, .45)); c.save(); c.translate(0, -10); c.scale(s, s);
    shadow(c, 22, 8, .3); rr(c, -190, -60, 380, 120, 30); c.fillStyle = o.col; c.fill(); noShadow(c);
    c.beginPath(); c.moveTo(-14, 58); c.lineTo(0, 86); c.lineTo(14, 58); c.fill();
    const n = Math.floor(eo(seg(t, .3, 2)) * 999);
    c.fillStyle = '#fff'; heart(c, -130, 4, 34); c.fill(); txt(c, String(n), -70, 2, 40, '#fff', 800, 'left');
    c.save(); c.translate(70, 0); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -12, 14, 0, TAU); c.fill(); c.beginPath(); c.arc(0, 26, 26, Math.PI, TAU); c.fill(); c.restore();
    txt(c, String(Math.floor(n / 9)), 110, 2, 40, '#fff', 800, 'left');
    c.restore();
  }],
  ['link-bio', 'Social', 'Link in bio', 'link bio click profile লিংক', 'Link in bio', '#111111', 420, 220, (c, t, o) => {
    const s = back(seg(t, 0, .45)), b = Math.abs(Math.sin(t * 4)) * 18; c.save(); c.scale(s, s);
    shadow(c, 22, 8, .3); rr(c, -180, 0, 360, 90, 45); c.fillStyle = o.col; c.fill(); noShadow(c);
    c.save(); rr(c, -180, 0, 360, 90, 45); c.clip(); shine(c, -180, 0, 360, 90, (t % 2.2) / 1.2); c.restore();
    txt(c, o.text, 0, 46, 38, '#fff', 800, 'center', 320);
    c.translate(0, -40 - b); c.fillStyle = '#fff'; c.strokeStyle = o.col; c.lineWidth = 8; c.beginPath(); c.moveTo(0, -50); c.lineTo(38, -6); c.lineTo(14, -6); c.lineTo(14, 30); c.lineTo(-14, 30); c.lineTo(-14, -6); c.lineTo(-38, -6); c.closePath(); c.stroke(); c.fill();
    c.restore();
  }],
  ['bell-ring', 'Social', 'Notification bell', 'bell notification ring subscribe বেল', '', '#ff0033', 260, 260, (c, t, o) => {
    const s = back(seg(t, 0, .4)), p = t % 1.8, r = Math.sin(p * 20) * .4 * Math.max(0, 1 - p / .9);
    c.save(); c.scale(s, s); shadow(c, 20, 8, .3); c.fillStyle = o.col; c.beginPath(); c.arc(0, 0, 105, 0, TAU); c.fill(); noShadow(c);
    bell(c, 0, 8, 120, '#fff', r);
    if (p < 1) { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 7; c.lineCap = 'round'; for (const sd of [-1, 1]) { c.beginPath(); c.arc(0, 0, 78, sd > 0 ? -.7 : Math.PI - .2, sd > 0 ? .2 : Math.PI + .7); c.stroke(); } }
    c.fillStyle = '#fff'; c.beginPath(); c.arc(62, -62, 24, 0, TAU); c.fill(); txt(c, '1', 62, -60, 30, o.col);
    c.restore();
  }],
  ['comment-pop', 'Social', 'Comment bubble', 'comment chat reply কমেন্ট', 'Nice video! ❤', '#ffffff', 460, 200, (c, t, o) => {
    const s = back(seg(t, 0, .45)); c.save(); c.scale(s, s);
    shadow(c, 22, 8, .3); rr(c, -200, -60, 400, 110, 26); c.fillStyle = o.col; c.fill(); c.beginPath(); c.moveTo(-150, 48); c.lineTo(-170, 82); c.lineTo(-115, 48); c.fill(); noShadow(c);
    c.fillStyle = '#d1d5db'; c.beginPath(); c.arc(-150, -5, 30, 0, TAU); c.fill();
    c.fillStyle = '#9ca3af'; c.beginPath(); c.arc(-150, -14, 11, 0, TAU); c.fill(); c.beginPath(); c.arc(-150, 18, 18, Math.PI, TAU); c.fill();
    const n = Math.floor(seg(t, .4, 1.6) * [...o.text].length);
    txt(c, [...o.text].slice(0, n).join(''), -105, -5, 32, '#111', 700, 'left', 290);
    c.restore();
  }],
  // ===== Callouts & arrows =====
  ['arrow-curve', 'Callouts', 'Drawn arrow', 'arrow hand drawn curve point তীর এরো', '', '#ff2d55', 360, 300, (c, t, o) => {
    const pts = bez([-150, 110], [-160, -60], [40, -140], [140, -40]); const p = eo(seg(t % 3, 0, .8)), f = 1 - seg(t % 3, 2.5, 2.9);
    c.globalAlpha = f; strokePath(c, pts, p, 16, o.col);
    if (p > .95) { arrowHead(c, 140, -40, Math.atan2(-40 + 75, 140 - 105) + .2, 34, o.col); }
  }],
  ['arrow-loop', 'Callouts', 'Loop arrow', 'arrow loop curly hand drawn তীর', '', '#ffffff', 380, 300, (c, t, o) => {
    const pts = [...bez([-160, 90], [-120, 60], [-70, 40], [-20, 40], 24)]; for (let i = 1; i <= 40; i++) { const an = Math.PI / 2 - i / 40 * TAU; pts.push([-20 + Math.cos(an) * 55, -15 + Math.sin(an) * 55]); } pts.push(...bez([-20, 40], [40, 40], [90, 10], [150, -40], 24).slice(1)); const N = pts.length - 1;
    const p = eo(seg(t % 3, 0, .9)), f = 1 - seg(t % 3, 2.5, 2.9); c.globalAlpha = f; strokePath(c, pts, p, 12, o.col);
    if (p > .97) { const a = pts[N], b = pts[N - 4]; arrowHead(c, a[0], a[1], Math.atan2(a[1] - b[1], a[0] - b[0]), 28, o.col); }
  }],
  ['arrow-bold', 'Callouts', 'Bold arrow', 'arrow right bold push next তীর', '', '#ffcc00', 360, 200, (c, t, o) => {
    const s = back(seg(t, 0, .4)), d = Math.sin(t * 6) * 16; c.save(); c.translate(d, 0); c.scale(s, s); shadow(c, 18, 6, .35);
    c.fillStyle = o.col; c.beginPath(); c.moveTo(-150, -32); c.lineTo(40, -32); c.lineTo(40, -80); c.lineTo(160, 0); c.lineTo(40, 80); c.lineTo(40, 32); c.lineTo(-150, 32); c.closePath(); c.fill();
    noShadow(c); c.lineWidth = 6; c.strokeStyle = '#111'; c.stroke(); c.restore();
  }],
  ['arrow-down', 'Callouts', 'Look down arrows', 'arrow down below look নিচে', '', '#ffffff', 200, 320, (c, t, o) => {
    for (let i = 0; i < 3; i++) { const a = .25 + .75 * Math.max(0, Math.sin(t * 5 - i * .9)); c.globalAlpha = a; c.strokeStyle = o.col; c.lineWidth = 22; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(-60, -100 + i * 70); c.lineTo(0, -50 + i * 70); c.lineTo(60, -100 + i * 70); c.stroke(); }
  }],
  ['circle-draw', 'Callouts', 'Circle highlight', 'circle highlight mark scribble গোল দাগ', '', '#ff2d55', 420, 300, (c, t, o) => {
    const pts = []; for (let i = 0; i <= 90; i++) { const u = i / 90, a = -2.2 + u * TAU * 1.12; pts.push([Math.cos(a) * (180 + Math.sin(u * 9) * 6), Math.sin(a) * (110 + Math.cos(u * 7) * 6)]); }
    const p = eo(seg(t % 3.2, 0, .9)), f = 1 - seg(t % 3.2, 2.7, 3.1); c.globalAlpha = f; strokePath(c, pts, p, 12, o.col);
  }],
  ['underline', 'Callouts', 'Scribble underline', 'underline scribble line মার্ক', '', '#ffcc00', 420, 120, (c, t, o) => {
    const pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60; pts.push([-190 + u * 380, Math.sin(u * 13) * 7 - 10]); }
    for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push([180 - u * 330, 20 + Math.sin(u * 9) * 5]); }
    const p = eio(seg(t % 3, 0, .8)), f = 1 - seg(t % 3, 2.5, 2.9); c.globalAlpha = f; strokePath(c, pts, p, 14, o.col);
  }],
  ['burst', 'Callouts', 'Attention lines', 'burst attention rays lines wow শক', '', '#ffcc00', 320, 320, (c, t, o) => {
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, q = (t * 1.6 + (i % 2) * .5) % 1; const r1 = 60 + q * 70, r2 = r1 + 40 * (1 - q); c.globalAlpha = 1 - q; c.strokeStyle = o.col; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); c.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); c.stroke(); }
  }],
  ['tap-here', 'Callouts', 'Tap here', 'tap click here hand cursor press চাপুন ক্লিক', 'TAP HERE', '#ffffff', 300, 300, (c, t, o) => {
    const p = t % 1.4, dn = p > .5 && p < .75; ripple(c, -6, -70, seg(p, .55, 1.25)); ripple(c, -6, -70, seg(p, .75, 1.4));
    cursor(c, -10, -40 + (dn ? 6 : 0), 120, dn);
    if (o.text) { c.save(); shadow(c, 12, 4, .3); txt(c, o.text, 0, 120, 38, o.col); c.restore(); }
  }],
  ['check-draw', 'Callouts', 'Check mark', 'check tick done correct ok ঠিক টিক', '', '#22c55e', 260, 260, (c, t, o) => {
    const s = back(seg(t, 0, .35)); c.save(); c.scale(s, s); shadow(c, 20, 6, .3); c.fillStyle = o.col; c.beginPath(); c.arc(0, 0, 110, 0, TAU); c.fill(); noShadow(c); c.restore();
    strokePath(c, [[-52, 4], [-14, 42], [56, -38]], eo(seg(t, .25, .7)), 26, '#fff');
  }],
  ['cross-draw', 'Callouts', 'Wrong mark', 'cross wrong no x ভুল না', '', '#ef4444', 260, 260, (c, t, o) => {
    const s = back(seg(t, 0, .35)); c.save(); c.scale(s, s); shadow(c, 20, 6, .3); c.fillStyle = o.col; c.beginPath(); c.arc(0, 0, 110, 0, TAU); c.fill(); noShadow(c); c.restore();
    strokePath(c, [[-45, -45], [45, 45]], eo(seg(t, .25, .5)), 26, '#fff'); strokePath(c, [[45, -45], [-45, 45]], eo(seg(t, .45, .7)), 26, '#fff');
  }],
  ['question', 'Callouts', 'Question marks', 'question mark why what প্রশ্ন', '', '#ffffff', 320, 300, (c, t, o) => {
    [[-90, 20, 110, 0], [10, -20, 170, .3], [110, 30, 100, .6]].forEach(([x, y, s, d]) => { const k = back(seg(t, d * .5, d * .5 + .4)); c.save(); c.translate(x, y + Math.sin(t * 4 + d * 6) * 10); c.rotate(Math.sin(t * 3 + d * 5) * .18); c.scale(k, k); c.lineWidth = s * .12; c.strokeStyle = '#111'; c.font = `900 ${s}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText('?', 0, 0); c.fillStyle = o.col; c.fillText('?', 0, 0); c.restore(); });
  }],
  ['exclaim', 'Callouts', 'Alert !', 'exclamation alert warning wow important জরুরি', '', '#ef4444', 220, 300, (c, t, o) => {
    const k = back(seg(t, 0, .4)), sh = Math.sin(t * 30) * 6 * (t % 1.5 < .4 ? 1 : 0); c.save(); c.translate(sh, 0); c.scale(k, k); c.lineWidth = 18; c.strokeStyle = '#111'; c.font = `900 260px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText('!', 0, 0); c.fillStyle = o.col; c.fillText('!', 0, 0); c.restore();
  }],
  ['sparkles', 'Callouts', 'Sparkles', 'sparkle star shine twinkle চকচক', '', '#ffe066', 320, 320, (c, t, o) => {
    [[-70, -60, 60, 0], [70, -10, 90, .4], [-40, 80, 44, .8], [100, 100, 34, 1.2]].forEach(([x, y, r, d]) => { const s = .3 + .7 * Math.abs(Math.sin(t * 2.4 + d * 2)); c.save(); c.translate(x, y); c.rotate(t * .8 + d); c.scale(s, s); c.fillStyle = o.col; c.shadowColor = o.col; c.shadowBlur = 24; star(c, 0, 0, r, r * .22, 4); c.fill(); c.restore(); });
  }],
  ['marquee-box', 'Callouts', 'Focus box', 'box frame highlight dashed marching focus বক্স', '', '#ffcc00', 420, 300, (c, t, o) => {
    const s = eo(seg(t, 0, .4)); c.save(); c.scale(s, s); c.strokeStyle = o.col; c.lineWidth = 10; c.setLineDash([30, 18]); c.lineDashOffset = -t * 90; rr(c, -190, -130, 380, 260, 22); c.stroke(); c.restore();
  }],
  // ===== Sale & shop =====
  ['pct-off', 'Sale', '% OFF burst', 'sale offer discount percent off ছাড় অফার', '50% OFF', '#ff2d55', 340, 340, (c, t, o) => {
    const s = back(seg(t, 0, .45)) * (1 + .05 * Math.sin(t * 5)); c.save(); c.scale(s, s);
    c.save(); c.rotate(t * .5); shadow(c, 24, 8, .35); star(c, 0, 0, 160, 132, 18); c.fillStyle = o.col; c.fill(); noShadow(c); c.restore();
    c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,.7)'; c.setLineDash([10, 10]); c.beginPath(); c.arc(0, 0, 112, 0, TAU); c.stroke(); c.setLineDash([]);
    const [a, ...b] = o.text.split(' '); txt(c, a, 0, b.length ? -18 : 2, 64, '#fff', 900, 'center', 200); if (b.length) txt(c, b.join(' '), 0, 46, 44, '#fff', 800, 'center', 190);
    c.restore();
  }],
  ['new-badge', 'Sale', 'NEW badge', 'new arrival badge নতুন', 'NEW', '#16a34a', 260, 260, (c, t, o) => {
    const s = back(seg(t, 0, .45)); c.save(); c.scale(s, s); c.rotate(-.18 + Math.sin(t * 3) * .06);
    shadow(c, 20, 8, .35); star(c, 0, 0, 115, 98, 14); c.fillStyle = o.col; c.fill(); noShadow(c);
    c.save(); star(c, 0, 0, 115, 98, 14); c.clip(); shine(c, -120, -120, 240, 240, (t % 2.4) / 1.3); c.restore();
    txt(c, o.text, 0, 3, 64, '#fff', 900, 'center', 170); c.restore();
  }],
  ['hot-tag', 'Sale', 'HOT deal', 'hot deal fire trending গরম ফায়ার', 'HOT DEAL', '#ff4d00', 380, 220, (c, t, o) => {
    const s = back(seg(t, 0, .45)); c.save(); c.scale(s, s);
    for (let i = 0; i < 3; i++) { const f = Math.sin(t * 9 + i * 2) * 6; c.fillStyle = ['#ffb703', '#fb5607', '#ff006e'][i]; c.beginPath(); const x = -120 + i * 120 / 1.2; c.moveTo(x - 40, 10); c.quadraticCurveTo(x - 46, -40 + f, x - 10, -70 - i * 6 + f); c.quadraticCurveTo(x - 6, -40, x + 10, -40); c.quadraticCurveTo(x + 20, -80 + f, x + 36, -54); c.quadraticCurveTo(x + 50, -20, x + 40, 10); c.fill(); }
    shadow(c, 20, 8, .35); rr(c, -170, -20, 340, 90, 14); c.fillStyle = o.col; c.fill(); noShadow(c); txt(c, o.text, 0, 26, 50, '#fff', 900, 'center', 310); c.restore();
  }],
  ['price-tag', 'Sale', 'Price tag', 'price tag taka দাম টাকা ট্যাগ', '৳ 999', '#ffcc00', 320, 360, (c, t, o) => {
    const s = back(seg(t, 0, .45)), sw = Math.sin(t * 2.6) * .14 * Math.exp(-(t % 4) * .3);
    c.save(); c.translate(0, -150); c.rotate(sw + .08); c.scale(s, s);
    c.strokeStyle = '#d4d4d8'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -20); c.lineTo(0, 30); c.stroke();
    shadow(c, 24, 10, .35); c.fillStyle = o.col; c.beginPath(); c.moveTo(0, 20); c.lineTo(110, 90); c.lineTo(110, 300); c.lineTo(-110, 300); c.lineTo(-110, 90); c.closePath(); c.fill(); noShadow(c);
    c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 66, 14, 0, TAU); c.fill();
    txt(c, 'PRICE', 0, 140, 30, 'rgba(0,0,0,.6)', 700); txt(c, o.text, 0, 210, 62, '#111', 900, 'center', 200); c.restore();
  }],
  ['free-delivery', 'Sale', 'Free delivery', 'free delivery truck courier shipping ফ্রি ডেলিভারি', 'FREE DELIVERY', '#2563eb', 520, 200, (c, t, o) => {
    const p = t % 3, inX = -320 * (1 - eo(seg(t, 0, .6))), bob = Math.sin(t * 18) * 2;
    c.save(); shadow(c, 20, 8, .3); rr(c, -250, 20, 500, 76, 38); c.fillStyle = o.col; c.fill(); noShadow(c); txt(c, o.text, 20, 59, 38, '#fff', 900, 'center', 380);
    c.save(); rr(c, -250, 20, 500, 76, 38); c.clip(); shine(c, -250, 20, 500, 76, p / 1.6); c.restore();
    c.translate(-170 + inX, -40 + bob); c.fillStyle = '#fff'; rr(c, -70, -40, 100, 70, 8); c.fill(); c.fillStyle = '#e5e7eb'; c.beginPath(); c.moveTo(30, -20); c.lineTo(62, -20); c.lineTo(80, 4); c.lineTo(80, 30); c.lineTo(30, 30); c.fill();
    c.fillStyle = o.col; rr(c, 40, -14, 20, 16, 3); c.fill();
    for (const x of [-42, 52]) { c.fillStyle = '#111'; c.beginPath(); c.arc(x, 34, 15, 0, TAU); c.fill(); c.fillStyle = '#d4d4d8'; c.beginPath(); c.arc(x, 34, 6, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 6; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const q = (t * 3 + i / 3) % 1; c.globalAlpha = 1 - q; c.beginPath(); c.moveTo(-90 - q * 40, -20 + i * 18); c.lineTo(-120 - q * 40, -20 + i * 18); c.stroke(); }
    c.restore();
  }],
  ['order-now', 'Sale', 'Order now button', 'order now buy button cta অর্ডার কিনুন', 'ORDER NOW', '#ff2d55', 440, 200, (c, t, o) => {
    const s = back(seg(t, 0, .45)) * (1 + .05 * Math.sin(t * 6)); c.save(); c.scale(s, s);
    const g = .5 + .5 * Math.sin(t * 6); c.shadowColor = o.col; c.shadowBlur = 20 + g * 30; rr(c, -190, -50, 380, 100, 50); c.fillStyle = o.col; c.fill(); noShadow(c);
    c.save(); rr(c, -190, -50, 380, 100, 50); c.clip(); shine(c, -190, -50, 380, 100, (t % 2) / 1.1); c.restore();
    txt(c, o.text, -14, 2, 42, '#fff', 900, 'center', 280); c.strokeStyle = '#fff'; c.lineWidth = 8; c.lineCap = c.lineJoin = 'round'; const ax = 140 + Math.sin(t * 6) * 6; c.beginPath(); c.moveTo(ax - 14, -16); c.lineTo(ax + 4, 0); c.lineTo(ax - 14, 16); c.stroke();
    c.restore();
  }],
  ['limited', 'Sale', 'Limited time', 'limited time offer clock hurry সীমিত সময়', 'LIMITED TIME', '#111111', 480, 200, (c, t, o) => {
    const s = back(seg(t, 0, .45)); c.save(); c.scale(s, s); shadow(c, 22, 8, .3);
    rr(c, -220, -55, 440, 110, 20); c.fillStyle = o.col; c.fill(); noShadow(c);
    c.save(); c.translate(-160, 0); c.fillStyle = '#ffcc00'; c.beginPath(); c.arc(0, 0, 40, 0, TAU); c.fill(); c.strokeStyle = '#111'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(t * 4 - Math.PI / 2) * 28, Math.sin(t * 4 - Math.PI / 2) * 28); c.stroke(); c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(t / 3) * 18, Math.sin(t / 3) * 18); c.stroke(); c.restore();
    txt(c, o.text, 40, 2, 44, '#ffcc00', 900, 'center', 320); c.restore();
  }],
  ['cod-stamp', 'Sale', 'Cash on delivery stamp', 'cash on delivery cod stamp ক্যাশ অন ডেলিভারি', 'CASH ON DELIVERY', '#16a34a', 420, 300, (c, t, o) => {
    const q = seg(t, 0, .35), s = q < 1 ? 2.2 - 1.2 * eo(q) : 1; c.save(); c.rotate(-.16); c.scale(s, s); c.globalAlpha = cl(q * 2);
    c.strokeStyle = o.col; c.lineWidth = 12; rr(c, -190, -80, 380, 160, 18); c.stroke(); c.lineWidth = 4; rr(c, -174, -64, 348, 128, 10); c.stroke();
    const w = o.text.split(' '); const mid = Math.ceil(w.length / 2); txt(c, w.slice(0, mid).join(' '), 0, -22, 46, o.col, 900, 'center', 320); txt(c, w.slice(mid).join(' '), 0, 30, 46, o.col, 900, 'center', 320); c.restore();
  }],
  ['best-seller', 'Sale', 'Best seller ribbon', 'best seller ribbon top বেস্ট সেলার', 'BEST SELLER', '#f59e0b', 480, 220, (c, t, o) => {
    const s = eo(seg(t, 0, .5)); c.save(); c.scale(1, 1); c.beginPath(); c.rect(-240 * s, -120, 480 * s, 240); c.clip();
    c.fillStyle = '#b45309'; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 170, -10); c.lineTo(d * 230, -10); c.lineTo(d * 205, 30); c.lineTo(d * 230, 70); c.lineTo(d * 170, 70); c.fill(); }
    shadow(c, 18, 6, .3); c.fillStyle = o.col; rr(c, -190, -40, 380, 90, 6); c.fill(); noShadow(c);
    c.save(); rr(c, -190, -40, 380, 90, 6); c.clip(); shine(c, -190, -40, 380, 90, (t % 2.2) / 1.2); c.restore();
    c.fillStyle = '#fff'; star(c, -150, 5, 16, 7); c.fill(); star(c, 150, 5, 16, 7); c.fill(); txt(c, o.text, 0, 7, 42, '#fff', 900, 'center', 250); c.restore();
  }],
  ['sale-big', 'Sale', 'BIG SALE', 'big sale mega sale banner বড় সেল', 'BIG SALE', '#ef4444', 460, 280, (c, t, o) => {
    const s = back(seg(t, 0, .5)); c.save(); c.rotate(-.1); c.scale(s, s);
    shadow(c, 0, 0, 0); c.fillStyle = '#ffcc00'; rr(c, -200, -95, 400, 190, 14); c.fill();
    c.fillStyle = o.col; rr(c, -186, -81, 372, 162, 10); c.fill();
    const [a, ...b] = o.text.split(' '); const j = Math.sin(t * 8) * 4;
    c.lineWidth = 10; c.strokeStyle = '#7f1d1d'; c.font = `900 70px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText(a, 0, b.length ? -30 + j : j); c.fillStyle = '#fff'; c.fillText(a, 0, b.length ? -30 + j : j);
    if (b.length) txt(c, b.join(' '), 0, 42 - j, 62, '#ffcc00', 900, 'center', 340);
    for (let i = 0; i < 10; i++) { const q = (t * .9 + rnd(i)) % 1; c.fillStyle = ['#fff', '#ffcc00', '#22d3ee'][i % 3]; c.save(); c.translate(-220 + rnd(i + 9) * 440, -150 + q * 300); c.rotate(q * 8); c.fillRect(-6, -10, 12, 20); c.restore(); }
    c.restore();
  }],
  ['stock-low', 'Sale', 'Few left bar', 'stock left hurry few স্টক বাকি', 'Only 5 left!', '#ef4444', 440, 160, (c, t, o) => {
    const s = back(seg(t, 0, .4)); c.save(); c.scale(s, s); txt(c, o.text, -200, -26, 36, '#fff', 800, 'left', 400);
    rr(c, -200, 14, 400, 30, 15); c.fillStyle = 'rgba(255,255,255,.25)'; c.fill(); const w = 400 * (1 - .82 * eo(seg(t, .3, 1.5))); rr(c, -200, 14, w, 30, 15); c.fillStyle = o.col; c.fill(); c.restore();
  }],
  // ===== Titles =====
  ['lower-third', 'Titles', 'Name lower third', 'lower third name title intro নাম', 'Your Name\nYour title here', '#ff2d55', 560, 180, (c, t, o) => {
    const [n1, n2 = ''] = o.text.split('\n'), a = eo(seg(t, 0, .5)), b = eo(seg(t, .2, .7)), cc = eo(seg(t, .35, .85));
    c.fillStyle = o.col; c.fillRect(-270, -60, 14, 120 * a);
    c.save(); c.beginPath(); c.rect(-250, -70, 520 * b, 80); c.clip(); c.fillStyle = '#fff'; c.fillRect(-250, -62, 520, 70); txt(c, n1, -230, -26, 42, '#111', 900, 'left', 480); c.restore();
    c.save(); c.beginPath(); c.rect(-250, 10, 440 * cc, 60); c.clip(); c.fillStyle = o.col; c.fillRect(-250, 12, 440, 50); txt(c, n2, -230, 38, 28, '#fff', 700, 'left', 400); c.restore();
  }],
  ['ribbon-title', 'Titles', 'Ribbon banner', 'ribbon banner title ব্যানার রিবন', 'SPECIAL', '#7c3aed', 520, 200, (c, t, o) => {
    const s = eo(seg(t, 0, .6)); c.save(); c.beginPath(); c.rect(-260 * s, -100, 520 * s, 200); c.clip();
    c.fillStyle = 'rgba(0,0,0,.35)'; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 180, -20); c.lineTo(d * 250, -20); c.lineTo(d * 222, 20); c.lineTo(d * 250, 60); c.lineTo(d * 180, 60); c.fill(); }
    c.fillStyle = o.col; c.globalAlpha = .75; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 180, -20); c.lineTo(d * 250, -20); c.lineTo(d * 222, 20); c.lineTo(d * 250, 60); c.lineTo(d * 180, 60); c.fill(); } c.globalAlpha = 1;
    shadow(c, 18, 6, .3); c.beginPath(); c.moveTo(-200, -40); c.quadraticCurveTo(0, -70, 200, -40); c.lineTo(200, 40); c.quadraticCurveTo(0, 10, -200, 40); c.closePath(); c.fillStyle = o.col; c.fill(); noShadow(c);
    txt(c, o.text, 0, -12, 46, '#fff', 900, 'center', 340); c.restore();
  }],
  ['bookmark', 'Titles', 'Bookmark label', 'bookmark label tag chapter লেবেল', 'Chapter 1', '#0ea5e9', 440, 150, (c, t, o) => {
    const s = eo(seg(t, 0, .5)), x = -220 + 440 * (1 - s) * -1; c.save(); c.translate((1 - s) * -300, 0); shadow(c, 18, 6, .3);
    c.fillStyle = o.col; c.beginPath(); c.moveTo(-200, -45); c.lineTo(170, -45); c.lineTo(200, 0); c.lineTo(170, 45); c.lineTo(-200, 45); c.closePath(); c.fill(); noShadow(c);
    c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(-165, 0, 10, 0, TAU); c.fill(); txt(c, o.text, 10, 2, 40, '#fff', 800, 'center', 300); c.restore(); void x;
  }],
  ['pill-glow', 'Titles', 'Glow pill title', 'title pill glow label button শিরোনাম', 'Watch till the end', '#a855f7', 520, 150, (c, t, o) => {
    const s = back(seg(t, 0, .45)); c.save(); c.scale(s, s); c.font = `800 38px ${FONT}`; const w = Math.min(480, c.measureText(o.text).width + 80);
    const g = c.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, o.col); g.addColorStop(1, '#ec4899'); c.shadowColor = o.col; c.shadowBlur = 30;
    rr(c, -w / 2, -40, w, 80, 40); c.fillStyle = g; c.fill(); noShadow(c); c.save(); rr(c, -w / 2, -40, w, 80, 40); c.clip(); shine(c, -w / 2, -40, w, 80, (t % 2.4) / 1.3); c.restore();
    txt(c, o.text, 0, 2, 38, '#fff', 800, 'center', w - 50); c.restore();
  }],
  ['neon-title', 'Titles', 'Neon text', 'neon glow light text নিয়ন', 'OPEN', '#22d3ee', 460, 200, (c, t, o) => {
    const fl = (Math.floor(t * 12) % 23 === 0 || t < .5 && Math.floor(t * 20) % 3 === 0) ? .3 : 1; c.globalAlpha = fl;
    c.font = `900 100px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeStyle = o.col; c.shadowColor = o.col; c.shadowBlur = 40;
    c.strokeText(o.text, 0, 0); c.shadowBlur = 12; c.strokeText(o.text, 0, 0); c.fillStyle = 'rgba(255,255,255,.85)'; c.shadowBlur = 0;
    c.lineWidth = 2; c.strokeStyle = '#fff'; c.strokeText(o.text, 0, 0);
  }],
  ['typing-bubble', 'Titles', 'Chat typing', 'chat typing message bubble dots টাইপিং', 'Hi! How can I help?', '#0084ff', 480, 180, (c, t, o) => {
    const s = back(seg(t, 0, .4)); c.save(); c.scale(s, s); const typing = t < 1.6;
    c.font = `600 34px ${FONT}`; const w = typing ? 150 : Math.min(460, c.measureText(o.text).width + 60);
    shadow(c, 18, 6, .3); rr(c, -w / 2, -45, w, 90, 40); c.fillStyle = o.col; c.fill(); c.beginPath(); c.moveTo(-w / 2 + 24, 35); c.lineTo(-w / 2 + 6, 60); c.lineTo(-w / 2 + 52, 40); c.fill(); noShadow(c);
    if (typing) for (let i = 0; i < 3; i++) { c.fillStyle = `rgba(255,255,255,${.4 + .6 * Math.max(0, Math.sin(t * 8 - i))})`; c.beginPath(); c.arc(-36 + i * 36, -2 - 6 * Math.max(0, Math.sin(t * 8 - i)), 11, 0, TAU); c.fill(); }
    else txt(c, o.text, 0, 0, 34, '#fff', 600, 'center', w - 40);
    c.restore();
  }],
  // ===== Widgets =====
  ['loading', 'Widgets', 'Loading bar', 'loading progress bar লোডিং', 'Loading…', '#22c55e', 460, 160, (c, t, o) => {
    const p = (t % 3) / 2.6; txt(c, o.text, -200, -34, 34, '#fff', 700, 'left'); txt(c, Math.min(100, Math.floor(p * 100)) + '%', 200, -34, 34, '#fff', 800, 'right');
    rr(c, -200, 0, 400, 40, 20); c.fillStyle = 'rgba(255,255,255,.2)'; c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.7)'; c.stroke();
    const w = 400 * cl(p); if (w > 8) { rr(c, -200, 0, w, 40, 20); c.fillStyle = o.col; c.fill(); c.save(); rr(c, -200, 0, w, 40, 20); c.clip(); c.fillStyle = 'rgba(255,255,255,.25)'; for (let i = -2; i < 14; i++) { const x = -200 + i * 36 + (t * 60) % 36; c.beginPath(); c.moveTo(x, 40); c.lineTo(x + 18, 0); c.lineTo(x + 34, 0); c.lineTo(x + 16, 40); c.fill(); } c.restore(); }
  }],
  ['battery', 'Widgets', 'Battery charging', 'battery charge power energy ব্যাটারি', '', '#22c55e', 360, 200, (c, t, o) => {
    const p = (t % 3) / 2.4; c.lineWidth = 10; c.strokeStyle = '#fff'; rr(c, -150, -60, 280, 120, 18); c.stroke(); c.fillStyle = '#fff'; rr(c, 136, -24, 18, 48, 6); c.fill();
    const n = Math.min(4, Math.floor(p * 5)); for (let i = 0; i < n; i++) { c.fillStyle = n <= 1 ? '#ef4444' : o.col; rr(c, -134 + i * 64, -44, 54, 88, 8); c.fill(); }
    c.fillStyle = '#ffcc00'; c.strokeStyle = '#111'; c.lineWidth = 5; c.beginPath(); c.moveTo(4, -50); c.lineTo(-30, 8); c.lineTo(-4, 8); c.lineTo(-14, 52); c.lineTo(28, -10); c.lineTo(2, -10); c.closePath(); c.globalAlpha = .6 + .4 * Math.sin(t * 6); c.fill(); c.stroke(); c.globalAlpha = 1;
  }],
  ['countdown', 'Widgets', 'Countdown timer', 'countdown timer clock seconds টাইমার গণনা', '', '#ff9f0a', 280, 280, (c, t, o, it) => {
    const D = Math.max(1, Math.round((it && it.dur) || 5)), left = Math.max(0, Math.ceil(D - t)), f = (t % 1);
    c.fillStyle = '#111'; c.beginPath(); c.arc(0, 0, 120, 0, TAU); c.fill(); c.lineWidth = 16; c.strokeStyle = 'rgba(255,255,255,.15)'; c.beginPath(); c.arc(0, 0, 100, 0, TAU); c.stroke();
    c.strokeStyle = o.col; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 100, -Math.PI / 2, -Math.PI / 2 + TAU * cl(1 - t / D)); c.stroke();
    const k = 1 + .2 * Math.max(0, 1 - f * 4); c.save(); c.scale(k, k); txt(c, '0:' + String(left).padStart(2, '0'), 0, 4, 58, '#fff', 800); c.restore();
  }],
  ['pin-drop', 'Widgets', 'Location pin', 'location pin map address place লোকেশন ঠিকানা', 'Dhaka', '#ef4444', 300, 360, (c, t, o) => {
    const q = seg(t, 0, .6), y = -260 * (1 - eo(q)) + (q < 1 ? 0 : -Math.abs(Math.sin((t - .6) * 3)) * 18 * Math.exp(-(t - .6))), sq = q >= 1 && t < .8 ? .85 : 1;
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 112, 50 * (1 + y / 400), 14, 0, 0, TAU); c.fill();
    c.save(); c.translate(0, y); c.scale(1 / sq, sq); shadow(c, 16, 6, .3); c.fillStyle = o.col; c.beginPath(); c.arc(0, -40, 72, Math.PI * .8, Math.PI * .2); c.lineTo(0, 108); c.closePath(); c.fill(); noShadow(c);
    c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -40, 30, 0, TAU); c.fill(); c.restore();
    if (o.text) { const a = eo(seg(t, .7, 1.1)); c.globalAlpha = a; shadow(c, 14, 4, .3); rr(c, -120, 128, 240, 56, 28); c.fillStyle = '#fff'; c.fill(); noShadow(c); txt(c, o.text, 0, 157, 30, '#111', 800, 'center', 210); }
  }],
  ['music-card', 'Widgets', 'Music player', 'music player song now playing গান মিউজিক', 'Song name\nArtist', '#1db954', 520, 220, (c, t, o) => {
    const [n1, n2 = ''] = o.text.split('\n'), s = back(seg(t, 0, .45)); c.save(); c.scale(s, s);
    shadow(c, 24, 8, .35); rr(c, -240, -90, 480, 180, 24); c.fillStyle = 'rgba(24,24,27,.92)'; c.fill(); noShadow(c);
    const g = c.createLinearGradient(-220, -70, -100, 50); g.addColorStop(0, o.col); g.addColorStop(1, '#7c3aed'); rr(c, -220, -70, 120, 120, 14); c.fillStyle = g; c.fill();
    c.fillStyle = '#fff'; c.font = `900 60px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('♪', -160, -10);
    txt(c, n1, -80, -46, 32, '#fff', 800, 'left', 300); txt(c, n2, -80, -10, 24, '#a1a1aa', 600, 'left', 300);
    const p = (t / 30) % 1; rr(c, -80, 26, 290, 8, 4); c.fillStyle = '#3f3f46'; c.fill(); rr(c, -80, 26, 290 * p, 8, 4); c.fillStyle = o.col; c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-80 + 290 * p, 30, 9, 0, TAU); c.fill();
    for (let i = 0; i < 5; i++) { const h = 10 + 22 * Math.abs(Math.sin(t * 6 + i * 1.3)); c.fillStyle = o.col; rr(c, 150 + i * 12, -40 - h / 2, 8, h, 3); c.fill(); }
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(56, 52); c.lineTo(76, 64); c.lineTo(56, 76); c.fill(); c.restore();
  }],
  ['notify', 'Widgets', 'Message notification', 'notification message popup phone নোটিফিকেশন মেসেজ', 'New order received!', '#25d366', 560, 180, (c, t, o) => {
    const y = -160 * (1 - eo(seg(t, 0, .5))); c.save(); c.translate(0, y); shadow(c, 26, 10, .35); rr(c, -260, -60, 520, 120, 26); c.fillStyle = 'rgba(250,250,250,.97)'; c.fill(); noShadow(c);
    rr(c, -235, -38, 76, 76, 18); c.fillStyle = o.col; c.fill(); c.fillStyle = '#fff'; rr(c, -217, -18, 40, 30, 8); c.fill(); c.beginPath(); c.moveTo(-210, 10); c.lineTo(-214, 24); c.lineTo(-198, 12); c.fill();
    txt(c, 'MESSAGE · now', -140, -22, 22, '#6b7280', 700, 'left'); txt(c, o.text, -140, 14, 32, '#111', 800, 'left', 380); c.restore();
  }],
  ['stars', 'Widgets', 'Star rating', 'rating stars review 5 star রেটিং রিভিউ', '', '#ffc107', 460, 140, (c, t, o) => {
    for (let i = 0; i < 5; i++) { const k = back(seg(t, .12 * i, .12 * i + .35)); c.save(); c.translate(-176 + i * 88, 0); c.scale(k, k); shadow(c, 12, 4, .3); star(c, 0, 0, 40, 17); c.fillStyle = o.col; c.fill(); noShadow(c); c.lineWidth = 4; c.strokeStyle = '#b45309'; c.stroke(); c.restore(); }
  }],
  ['rec', 'Widgets', 'REC recording', 'rec record camera recording রেকর্ড', '', '#ef4444', 380, 140, (c, t, o) => {
    c.globalAlpha = Math.floor(t * 1.6) % 2 ? .25 : 1; c.fillStyle = o.col; c.beginPath(); c.arc(-140, 0, 26, 0, TAU); c.fill(); c.globalAlpha = 1;
    txt(c, 'REC', -96, 2, 46, '#fff', 800, 'left'); const s = Math.floor(t), f = Math.floor((t % 1) * 30); txt(c, `00:${String(s).padStart(2, '0')}:${String(f).padStart(2, '0')}`, 170, 2, 40, '#fff', 600, 'right');
  }],
  ['live', 'Widgets', 'LIVE badge', 'live stream broadcast লাইভ', 'LIVE', '#ef4444', 320, 140, (c, t, o) => {
    const s = back(seg(t, 0, .4)); c.save(); c.scale(s, s); shadow(c, 16, 6, .3); rr(c, -120, -40, 240, 80, 14); c.fillStyle = o.col; c.fill(); noShadow(c);
    const p = (t % 1.2) / 1.2; c.fillStyle = `rgba(255,255,255,${1 - p})`; c.beginPath(); c.arc(-74, 0, 12 + p * 14, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-74, 0, 12, 0, TAU); c.fill();
    txt(c, o.text, 20, 3, 44, '#fff', 900, 'center', 150); c.restore();
  }],
  ['wave', 'Widgets', 'Audio wave', 'audio wave sound voice equalizer সাউন্ড', '', '#ffffff', 460, 180, (c, t, o) => {
    for (let i = 0; i < 21; i++) { const h = 14 + 120 * Math.abs(Math.sin(t * 5 + i * .55) * Math.cos(t * 2.3 + i * .21)) * (1 - Math.abs(i - 10) / 13); c.fillStyle = o.col; rr(c, -210 + i * 20, -h / 2, 12, h, 6); c.fill(); }
  }],
  ['search-bar', 'Widgets', 'Search bar typing', 'search bar google typing সার্চ', 'myrosebd.com', '#ffffff', 540, 140, (c, t, o) => {
    const s = back(seg(t, 0, .4)); c.save(); c.scale(s, s); shadow(c, 20, 6, .3); rr(c, -250, -40, 500, 80, 40); c.fillStyle = o.col; c.fill(); noShadow(c);
    c.strokeStyle = '#6b7280'; c.lineWidth = 6; c.beginPath(); c.arc(-205, -4, 14, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(-195, 6); c.lineTo(-184, 17); c.stroke();
    const n = Math.floor(seg(t, .4, 1.8) * [...o.text].length), s2 = [...o.text].slice(0, n).join(''); txt(c, s2, -165, 2, 32, '#111', 600, 'left', 360);
    c.font = `600 32px ${FONT}`; const cw = Math.min(360, c.measureText(s2).width); if (Math.floor(t * 2) % 2) { c.fillStyle = '#111'; c.fillRect(-163 + cw, -18, 3, 38); } c.restore();
  }],
  // ===== FX =====
  ['confetti', 'FX', 'Confetti burst', 'confetti party celebrate burst উৎসব কনফেটি', '', '#ffffff', 420, 420, (c, t, o) => {
    const p = t % 2.5; for (let i = 0; i < 40; i++) { const a = rnd(i) * TAU, v = 120 + rnd(i + 50) * 120, q = p / 2.5; const x = Math.cos(a) * v * eo(q * 1.6), y = Math.sin(a) * v * eo(q * 1.6) + 200 * q * q; c.save(); c.globalAlpha = 1 - q; c.translate(x, y); c.rotate(q * 10 + i); c.fillStyle = ['#ff2d55', '#ffcc00', '#22d3ee', '#a855f7', '#22c55e', o.col][i % 6]; c.fillRect(-7, -12, 14, 24); c.restore(); }
  }],
  ['hearts-float', 'FX', 'Floating hearts', 'hearts love float like ভালোবাসা', '', '#ff2d55', 300, 420, (c, t, o) => {
    for (let i = 0; i < 7; i++) { const q = (t * .5 + rnd(i)) % 1, x = Math.sin(q * 6 + i) * 40 + (rnd(i + 3) - .5) * 120, y = 180 - q * 380, s = 18 + rnd(i + 7) * 22; c.globalAlpha = Math.sin(q * Math.PI); c.fillStyle = i % 3 ? o.col : '#ff8fab'; heart(c, x, y, s); c.fill(); }
  }],
  ['focus-frame', 'FX', 'Camera focus frame', 'focus frame camera viewfinder corners ফোকাস', '', '#ffffff', 420, 320, (c, t, o) => {
    const k = 1 + .04 * Math.sin(t * 3), w = 190 * k, h = 140 * k, L = 46; c.strokeStyle = o.col; c.lineWidth = 9; c.lineCap = 'round';
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.beginPath(); c.moveTo(sx * w, sy * (h - L)); c.lineTo(sx * w, sy * h); c.lineTo(sx * (w - L), sy * h); c.stroke(); }
    c.lineWidth = 4; c.beginPath(); c.moveTo(-18, 0); c.lineTo(18, 0); c.moveTo(0, -18); c.lineTo(0, 18); c.stroke();
  }],
  ['glow-ring', 'FX', 'Glow ring', 'glow ring circle light spin আলো', '', '#22d3ee', 340, 340, (c, t, o) => {
    c.save(); c.rotate(t * 2); c.lineWidth = 12; c.lineCap = 'round'; c.shadowColor = o.col; c.shadowBlur = 30; c.strokeStyle = o.col;
    c.beginPath(); c.arc(0, 0, 130, 0, Math.PI * 1.2); c.stroke(); c.globalAlpha = .5; c.beginPath(); c.arc(0, 0, 105, Math.PI, Math.PI * 1.9); c.stroke(); c.restore();
  }],
  ['fire-emoji', 'FX', 'Fire flame', 'fire flame hot burn আগুন', '', '#ff6b00', 260, 340, (c, t, o) => {
    for (let l = 0; l < 3; l++) { const s = 1 - l * .28; c.fillStyle = ['#ff3d00', o.col, '#ffd60a'][l]; c.beginPath(); c.moveTo(-90 * s, 110); for (let i = 0; i <= 20; i++) { const u = i / 20, a = Math.PI + u * Math.PI; const r = (90 + 40 * Math.sin(u * Math.PI)) * s; const fl = Math.sin(t * 10 + u * 8 + l) * 10 * s; c.lineTo(Math.cos(a) * r * .9, 110 + Math.sin(a) * r * (1.6 + .3 * Math.sin(t * 7 + l)) + fl); } c.lineTo(90 * s, 110); c.quadraticCurveTo(0, 170 * s, -90 * s, 110); c.fill(); }
  }],
];

export const PRO_SECTIONS = ['Social', 'Callouts', 'Sale', 'Titles', 'Widgets', 'FX'];
export const PRO_LIST = PRO.map(([id, sec, n, tags, text, col, w, h]) => ({ id, sec, n, tags, text, col, w, h, s: (n + ' ' + tags).toLowerCase() }));
const BY = new Map(PRO.map(r => [r[0], r]));
export const proInfo = id => PRO_LIST.find(r => r.id === id);
export const PRO_COLORS = ['#ff2d55', '#ff0033', '#ffcc00', '#22c55e', '#1877f2', '#a855f7', '#ffffff', '#111111'];

/** draw one PRO sticker at its design size into a box of `px` (longest side), centred at the current origin */
export function paintPro(c, id, t, o, px, it) {
  const r = BY.get(id); if (!r) return false;
  const [, , , , text, col, w, h, draw] = r, k = px / Math.max(w, h);
  c.save(); c.scale(k, k); draw(c, Math.max(0, t), { text: o.text ?? text, col: o.col || col }, it); c.restore();
  return true;
}
/** Draw a PRO sticker on the video. Returns false when the item is not a PRO sticker. */
export function drawProSticker(ctx, it, W, H, lt, boxes, animState, shapeTf) {
  if (!it.pro || !BY.has(it.pro)) return false;
  const a = animState(it.anim, lt, it.dur);
  const px = (it.size || 300) * H / 1920 * a.scale * 1.6;
  const cx = (it.x ?? 0.5) * W + a.dx * W, cy = (it.y ?? 0.5) * H + a.dy * H;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, (it.opacity ?? 1) * a.alpha));
  ctx.translate(cx, cy); ctx.rotate(((it.rot || 0) + a.rot) * Math.PI / 180);
  if (it.flip) ctx.scale(-1, 1);
  shapeTf(ctx, a);
  if (a.blur > 0.01) ctx.filter = 'blur(' + (a.blur * 14 * H / 1920).toFixed(1) + 'px)';
  paintPro(ctx, it.pro, lt, { text: it.text, col: it.pcol }, px, it);
  ctx.restore();
  const r = BY.get(it.pro), k = px / Math.max(r[6], r[7]);
  if (boxes) boxes[it.id] = { cx, cy, w: r[6] * k, h: r[7] * k };
  return true;
}
