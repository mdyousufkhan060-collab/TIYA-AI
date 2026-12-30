// 🔒 Dec 30 2026 22:45. Own file. Some phones' Messenger voices are MP4 files that Google refuses ("corrupted or malformed"), so the customer was never heard.
// The sound inside is ordinary AAC: this takes the AAC frames out and writes them as a plain .aac stream (ADTS), which Google does read. No library, nothing stored.
const tag = (b: Uint8Array, p: number) => String.fromCharCode(b[p], b[p + 1], b[p + 2], b[p + 3]);
const u32 = (b: Uint8Array, p: number) => ((b[p] << 24) | (b[p + 1] << 16) | (b[p + 2] << 8) | b[p + 3]) >>> 0;
type Box = { t: string; s: number; e: number; at: number }; // s = inside begins, at = the box itself
function boxes(b: Uint8Array, from: number, to: number): Box[] {
  const out: Box[] = [];
  for (let p = from; p + 8 <= to;) {
    let n = u32(b, p), h = 8; if (n === 1) { n = u32(b, p + 8) * 4294967296 + u32(b, p + 12); h = 16; } else if (n === 0) n = to - p;
    if (n < h) break;
    out.push({ t: tag(b, p + 4), s: p + h, e: Math.min(p + n, to), at: p }); p += n;
  }
  return out;
}
const find = (b: Uint8Array, box: Box | undefined, ...path: string[]): Box | undefined => path.reduce<Box | undefined>((x, t) => x && boxes(b, x.s, x.e).find((y) => y.t === t), box);
const RATES = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350];

/** what is inside, for the log */
export function lookIn(b: Uint8Array): string {
  const top = boxes(b, 0, b.length), moov = top.find((x) => x.t === "moov");
  const kinds = moov ? boxes(b, moov.s, moov.e).filter((x) => x.t === "trak").map((t) => { const d = find(b, t, "mdia", "minf", "stbl", "stsd"); return d ? tag(b, d.s + 12) : "?"; }) : [];
  return `${top.slice(0, 8).map((x) => x.t).join(",")} [${kinds.join(",")}]`;
}

export function aacFromMp4(b: Uint8Array): Uint8Array | null {
  const top = boxes(b, 0, b.length), moov = top.find((x) => x.t === "moov");
  if (!moov) return null;
  const trak = boxes(b, moov.s, moov.e).filter((x) => x.t === "trak").find((t) => { const d = find(b, t, "mdia", "minf", "stbl", "stsd"); return d && tag(b, d.s + 12) === "mp4a"; });
  const st = find(b, trak, "mdia", "minf", "stbl"), sd = find(b, st, "stsd");
  if (!st || !sd) return null;
  // the sound's own settings (AudioSpecificConfig, tag 05 inside esds)
  let cfg = -1; for (let p = sd.s; p < sd.e - 4; p++) if (tag(b, p) === "esds") { for (let q = p + 8; q < sd.e - 3; q++) if (b[q] === 5) { let k = q + 1; while (b[k] & 0x80) k++; if ((b[k] & 0x7f) >= 2 && (b[k] & 0x7f) < 40) { cfg = k + 1; break; } } break; }
  if (cfg < 0) return null;
  let kind = b[cfg] >> 3, rate = ((b[cfg] & 7) << 1) | (b[cfg + 1] >> 7); const ch = (b[cfg + 1] >> 3) & 15;
  if (kind === 5 || kind === 29) kind = 2; // HE-AAC: the plain part is enough for speech
  if (rate >= RATES.length || kind < 1 || kind > 4) return null;
  const cut: Array<[number, number]> = [];
  const sz = find(b, st, "stsz"), co = find(b, st, "stco") || find(b, st, "co64"), sc = find(b, st, "stsc");
  if (sz && co && sc && u32(b, sz.s + 8) > 0) {
    const one = u32(b, sz.s + 4), n = u32(b, sz.s + 8), chunks = u32(b, co.s + 4), wide = co.t === "co64", runs = u32(b, sc.s + 4);
    let i = 0, r = 0;
    for (let c = 1; c <= chunks && i < n; c++) {
      while (r + 1 < runs && u32(b, sc.s + 8 + (r + 1) * 12) <= c) r++;
      let p = wide ? u32(b, co.s + 8 + (c - 1) * 8) * 4294967296 + u32(b, co.s + 12 + (c - 1) * 8) : u32(b, co.s + 8 + (c - 1) * 4);
      for (let k = u32(b, sc.s + 8 + r * 12 + 4); k > 0 && i < n; k--, i++) { const l = one || u32(b, sz.s + 12 + i * 4); cut.push([p, l]); p += l; }
    }
  } else for (const m of top.filter((x) => x.t === "moof")) { // written in pieces while recording
    for (const f of boxes(b, m.s, m.e).filter((x) => x.t === "traf")) {
      const h = find(b, f, "tfhd"); let def = 0, base = m.at;
      if (h) { const fl = u32(b, h.s) & 0xffffff; let q = h.s + 8; if (fl & 1) { base = u32(b, q) * 4294967296 + u32(b, q + 4); q += 8; } if (fl & 2) q += 4; if (fl & 8) q += 4; if (fl & 16) def = u32(b, q); }
      let p = -1;
      for (const t of boxes(b, f.s, f.e).filter((x) => x.t === "trun")) {
        const fl = u32(b, t.s) & 0xffffff, n = u32(b, t.s + 4); let q = t.s + 8;
        if (fl & 1) { p = base + (u32(b, q) | 0); q += 4; } if (fl & 4) q += 4;
        if (p < 0) p = m.e + 8;
        for (let k = 0; k < n; k++) { if (fl & 0x100) q += 4; let l = def; if (fl & 0x200) { l = u32(b, q); q += 4; } if (fl & 0x400) q += 4; if (fl & 0x800) q += 4; cut.push([p, l]); p += l; }
      }
    }
  }
  const good = cut.filter(([p, l]) => l > 0 && l < 8000 && p + l <= b.length);
  // the fault itself: these phones write their settings (2-5 bytes, the same as AudioSpecificConfig) as if they were the first piece of sound, and Google stops there
  while (good.length > 1 && good[0][1] <= 5 && b[good[0][0]] === b[cfg] && b[good[0][0] + 1] === b[cfg + 1]) good.shift();
  if (!good.length) return null;
  const out = new Uint8Array(good.reduce((x, [, l]) => x + l + 7, 0)); let w = 0;
  for (const [p, l] of good) {
    const n = l + 7;
    out.set([0xff, 0xf1, ((kind - 1) << 6) | (rate << 2) | (ch >> 2), ((ch & 3) << 6) | (n >> 11), (n >> 3) & 255, ((n & 7) << 5) | 0x1f, 0xfc], w); out.set(b.subarray(p, p + l), w + 7); w += n;
  }
  return out;
}
