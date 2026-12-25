// 🔒 MY ROSE BD Editing — fast export (owner, Dec 25 2026: "export takes too long").
// Reads the pictures of an MP4 / MOV one after another straight from the file (WebCodecs), instead of asking a <video>
// to jump to every single picture. Our own small file reader, no outside library.
// Anything it cannot read for certain (WebM, fragmented files, unknown codecs…) returns null: export.js then uses the old way.

const td = new TextDecoder('latin1');
async function bytes(blob, a, b) { return new Uint8Array(await blob.slice(a, b).arrayBuffer()); }

// ---------- the file's list of pictures ----------
async function findMoov(blob) {
  let p = 0;
  for (let n = 0; p + 8 <= blob.size && n < 5000; n++) {
    const h = await bytes(blob, p, p + 16), d = new DataView(h.buffer); let size = d.getUint32(0), head = 8; const type = td.decode(h.subarray(4, 8));
    if (size === 1 && h.length >= 16) { size = d.getUint32(8) * 4294967296 + d.getUint32(12); head = 16; } else if (size === 0) size = blob.size - p;
    if (size < head) return null;
    if (type === 'moof') return null; // recorded in pieces: old way
    if (type === 'moov') return size > 80e6 ? null : bytes(blob, p + head, p + size);
    p += size;
  }
  return null;
}
function kids(u, a, b) { // boxes between a and b
  const d = new DataView(u.buffer, u.byteOffset), out = [];
  while (a + 8 <= b) {
    let s = d.getUint32(a), h = 8; if (s === 1) { s = d.getUint32(a + 8) * 4294967296 + d.getUint32(a + 12); h = 16; } else if (s === 0) s = b - a;
    if (s < h || a + s > b) break; out.push({ t: td.decode(u.subarray(a + 4, a + 8)), a: a + h, b: a + s }); a += s;
  }
  return out;
}
const hex = n => n.toString(16).padStart(2, '0');
function codecOf(u, e) { // sample entry -> decoder settings
  const sub = kids(u, e.a + 78, e.b), get = t => sub.find(x => x.t === t), cut = x => u.slice(x.a, x.b);
  if (e.t === 'avc1' || e.t === 'avc3') { const c = get('avcC'); if (!c) return null; const d = cut(c); return { codec: `${e.t}.${hex(d[1])}${hex(d[2])}${hex(d[3])}`, description: d }; }
  if (e.t === 'hvc1' || e.t === 'hev1') {
    const c = get('hvcC'); if (!c) return null; const d = cut(c), pro = d[1] & 31, tier = d[1] & 32 ? 'H' : 'L', sp = ['', 'A', 'B', 'C'][d[1] >> 6];
    let q = 0; const f = (d[2] * 16777216) + (d[3] << 16) + (d[4] << 8) + d[5]; for (let i = 0; i < 32; i++) if (Math.floor(f / 2 ** i) % 2) q += 2 ** (31 - i);
    const cons = Array.from(d.subarray(6, 12)); while (cons.length && !cons[cons.length - 1]) cons.pop();
    return { codec: `${e.t}.${sp}${pro}.${q.toString(16).toUpperCase()}.${tier}${d[12]}${cons.map(x => '.' + x.toString(16).toUpperCase()).join('')}`, description: d };
  }
  return null;
}
async function readIndex(blob) {
  const u = await findMoov(blob); if (!u) return null; const d = new DataView(u.buffer, u.byteOffset), root = kids(u, 0, u.length), one = (l, t) => l.find(x => x.t === t);
  if (one(root, 'mvex')) return null;
  const mv = one(root, 'mvhd'), mscale = d.getUint32(mv.a + (u[mv.a] ? 20 : 12));
  for (const tr of root.filter(x => x.t === 'trak')) {
    const tk = kids(u, tr.a, tr.b), mdia = one(tk, 'mdia'); if (!mdia) continue; const md = kids(u, mdia.a, mdia.b), hd = one(md, 'hdlr'); if (!hd || td.decode(u.subarray(hd.a + 8, hd.a + 12)) !== 'vide') continue;
    const mh = one(md, 'mdhd'), scale = d.getUint32(mh.a + (u[mh.a] ? 20 : 12)), minf = one(md, 'minf'), stbl = one(kids(u, minf.a, minf.b), 'stbl'), st = kids(u, stbl.a, stbl.b), T = t => one(st, t);
    const sd = T('stsd'); if (d.getUint32(sd.a + 4) !== 1) return null; // two kinds of pictures in one file: old way
    const e = kids(u, sd.a + 8, sd.b)[0], cfg = e && codecOf(u, e); if (!cfg) return null;
    cfg.codedWidth = d.getUint16(e.a + 24); cfg.codedHeight = d.getUint16(e.a + 26);
    // how the phone was held
    const th = one(tk, 'tkhd'), m = th.a + (u[th.a] ? 52 : 40), M = [0, 4, 12, 16].map(o => Math.round(d.getInt32(m + o) / 65536)).join();
    const rot = { '1,0,0,1': 0, '0,1,-1,0': 90, '-1,0,0,-1': 180, '0,-1,1,0': 270 }[M]; if (rot == null) return null;
    // sizes, places, times
    const sz = T('stsz'), all = d.getUint32(sz.a + 4), n = d.getUint32(sz.a + 8), co = T('stco') || T('co64'), big = co.t === 'co64', cn = d.getUint32(co.a + 4), sc = T('stsc'), sn = d.getUint32(sc.a + 4);
    if (!n) return null; const size = new Uint32Array(n), off = new Float64Array(n), dts = new Float64Array(n), pts = new Float64Array(n), key = new Uint8Array(n);
    for (let i = 0; i < n; i++) size[i] = all || d.getUint32(sz.a + 12 + i * 4);
    let i = 0;
    for (let r = 0; r < sn && i < n; r++) {
      const f = d.getUint32(sc.a + 8 + r * 12), per = d.getUint32(sc.a + 12 + r * 12), to = r + 1 < sn ? d.getUint32(sc.a + 20 + r * 12) : cn + 1;
      for (let c = f; c < to && i < n; c++) { let o = big ? d.getUint32(co.a + c * 8) * 4294967296 + d.getUint32(co.a + 4 + c * 8) : d.getUint32(co.a + 4 + c * 4); for (let k = 0; k < per && i < n; k++) { off[i] = o; o += size[i++]; } }
    }
    if (i < n) return null;
    const tt = T('stts'); let t = 0; i = 0; for (let r = 0, c = d.getUint32(tt.a + 4); r < c; r++) { const k = d.getUint32(tt.a + 8 + r * 8), dl = d.getUint32(tt.a + 12 + r * 8); for (let j = 0; j < k && i < n; j++) { dts[i++] = t; t += dl; } }
    if (i < n) return null; pts.set(dts);
    const ct = T('ctts'); if (ct) { i = 0; for (let r = 0, c = d.getUint32(ct.a + 4); r < c; r++) { const k = d.getUint32(ct.a + 8 + r * 8), v = d.getInt32(ct.a + 12 + r * 8); for (let j = 0; j < k && i < n; j++) pts[i++] += v; } }
    const ss = T('stss'); if (ss) for (let r = 0, c = d.getUint32(ss.a + 4); r < c; r++) key[d.getUint32(ss.a + 8 + r * 4) - 1] = 1; else key.fill(1);
    if (!key[0]) return null;
    // edit list: where the film really starts
    let shift = 0; const ed = one(tk, 'edts'), el = ed && one(kids(u, ed.a, ed.b), 'elst');
    if (el) { const v = u[el.a], c = d.getUint32(el.a + 4), w = v ? 20 : 12; let real = 0; for (let r = 0; r < c; r++) { const p = el.a + 8 + r * w, du = v ? d.getUint32(p) * 4294967296 + d.getUint32(p + 4) : d.getUint32(p), mt = v ? d.getInt32(p + 8) * 4294967296 + d.getUint32(p + 12) : d.getInt32(p + 4); if (mt < 0) { if (!real) shift += du / mscale; } else if (!real++) shift -= mt / scale; else return null; } }
    for (i = 0; i < n; i++) { pts[i] = pts[i] / scale + shift; }
    const order = Array.from({ length: n }, (_, k) => k).sort((a, b) => pts[a] - pts[b]);
    return { cfg, rot, n, size, off, pts, key, order };
  }
  return null;
}

// ---------- one reader = one decoder walking through the file ----------
const AHEAD = 6; // pictures asked for in advance (phones have few places to keep them)
const STEP = 40000; // the decoder gets the picture's number as its time
class Reader {
  constructor(blob, ix) { this.blob = blob; this.ix = ix; this.out = new Map(); this.next = 0; this.wake = null; this.err = null; this.cur = null; this.buf = null; this.c = null; }
  open() {
    this.dec = new VideoDecoder({ output: f => { const k = Math.round(f.timestamp / STEP); if (k < this.min) f.close(); else { const o = this.out.get(k); if (o) o.close(); this.out.set(k, f); } this.ping(); }, error: e => { this.err = e; this.ping(); } });
    this.dec.configure(this.ix.cfg); this.min = -1; this.dec.ondequeue = () => this.ping();
  }
  ping() { const w = this.wake; this.wake = null; if (w) w(); }
  wait(ms) { return new Promise(r => { const t = setTimeout(() => { this.wake = null; r(false); }, ms); this.wake = () => { clearTimeout(t); r(true); }; }); }
  async data(i) { // the file is read in pieces of about 4 MB
    const a = this.ix.off[i], b = a + this.ix.size[i];
    if (!this.buf || a < this.buf.a || b > this.buf.b) { const to = Math.min(this.blob.size, Math.max(b, a + 4e6)); this.buf = { a, b: to, u: await bytes(this.blob, a, to) }; }
    return this.buf.u.subarray(a - this.buf.a, b - this.buf.a);
  }
  rank(t) { const { order, pts } = this.ix; let a = 0, b = order.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (pts[order[m]] <= t + 1e-4) a = m; else b = m - 1; } return a; } // the picture on screen at t
  drop(below) { for (const [k, f] of this.out) if (k < below) { f.close(); this.out.delete(k); } }
  // the picture at second t, ready to draw
  async at(t) {
    const r = this.rank(t); if (this.cur && this.r === r) return this.cur;
    const { order, key, n } = this.ix, want = order[r], back = this.r != null && r < this.r;
    let k = want; while (!key[k]) k--; // the full picture it is built from
    if (!this.dec || back || k > this.next) { if (this.dec) { this.dec.reset(); this.dec.configure(this.ix.cfg); this.drop(Infinity); } else this.open(); this.next = k; this.flushed = false; }
    this.min = r; this.drop(r);
    for (;;) {
      if (this.err) throw this.err;
      const have = this.out.has(r);
      // feed: always until the wanted one is in, then a few more so the next ones are ready in time
      while (this.next < n && this.dec.decodeQueueSize < 12 && this.next <= want + (have ? AHEAD : 40)) {
        const i = this.next, u = await this.data(i); this.next++;
        this.dec.decode(new EncodedVideoChunk({ type: key[i] ? 'key' : 'delta', timestamp: this.place()[i] * STEP, data: u }));
        if (this.out.has(r)) break;
      }
      if (this.next >= n && !this.flushed) { this.flushed = true; this.dec.flush().then(() => this.ping(), () => {}); }
      if (this.out.has(r)) break;
      if (!await this.wait(this.dec.decodeQueueSize < 12 && this.next < n ? 30 : 5000)) { this.slow = (this.slow || 0) + 1; if (this.slow > 170 || !(this.next < n)) throw new Error('decoder stopped'); } else this.slow = 0;
    }
    this.slow = 0; this.r = r; return this.cur = this.dress(this.out.get(r));
  }
  place() { const ix = this.ix; if (!ix.place) { ix.place = new Float64Array(ix.n); ix.order.forEach((s, k) => { ix.place[s] = k; }); } return ix.place; } // file order -> order on screen
  dress(f) { // the rest of the editor asks for videoWidth / videoHeight; a phone's sideways film is turned upright here
    const w = f.displayWidth, h = f.displayHeight, q = this.ix.rot;
    if (!q || f.rotation) { f.videoWidth = w; f.videoHeight = h; return f; }
    const W = q % 180 ? h : w, H = q % 180 ? w : h, c = this.c || (this.c = document.createElement('canvas')); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const g = c.getContext('2d', { alpha: false }); g.setTransform(1, 0, 0, 1, W / 2, H / 2); g.rotate(q * Math.PI / 180); g.drawImage(f, -w / 2, -h / 2, w, h); return c;
  }
  rest() { this.drop(Infinity); this.cur = null; this.r = null; if (this.dec) { try { this.dec.close(); } catch (e) { /* closed already */ } this.dec = null; } this.err = null; this.buf = null; }
}

// ---------- check against the browser's own player, once per file ----------
const small = el => { const c = document.createElement('canvas'); c.width = 24; c.height = 24; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(el, 0, 0, 24, 24); return g.getImageData(0, 0, 24, 24).data; };
const diff = (a, b) => { let s = 0; for (let i = 0; i < a.length; i += 4) s += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); return s / (a.length / 4 * 3); };
const known = new WeakMap(); // file -> index, or null = old way
export async function openFrames(m, makeVideoEl, seekTo) {
  if (typeof window.VideoDecoder !== 'function' || !m || !m.blob) return null;
  if (!known.has(m.blob)) {
    let ix = null, v = null, r = null;
    try {
      ix = await readIndex(m.blob);
      if (ix) { let ok = false; for (const hw of ['prefer-hardware', 'no-preference']) { const c = { ...ix.cfg, hardwareAcceleration: hw }; const s = await VideoDecoder.isConfigSupported(c); if (s.supported) { ix.cfg = c; ok = true; break; } } if (!ok) ix = null; }
      if (ix) {
        r = new Reader(m.blob, ix); v = await makeVideoEl(m.url);
        for (const at of [0.12, 0.61]) { // the middle of a picture's time, so rounding cannot matter
          const k = Math.floor(ix.n * at), a = ix.pts[ix.order[k]], b = k + 1 < ix.n ? ix.pts[ix.order[k + 1]] : a + 0.03, t = (a + b) / 2;
          await seekTo(v, t, 0.0001); const f = await r.at(t);
          if ((f.videoWidth || f.width) !== v.videoWidth || diff(small(v), small(f)) > 6) { console.warn('fast export: not the same picture, using the old way'); ix = null; break; }
        }
      }
    } catch (e) { console.warn('fast export', e && e.message); ix = null; }
    if (r) r.rest(); if (v) { v.removeAttribute('src'); v.load(); }
    known.set(m.blob, ix);
  }
  const ix = known.get(m.blob); return ix ? new Reader(m.blob, ix) : null;
}
