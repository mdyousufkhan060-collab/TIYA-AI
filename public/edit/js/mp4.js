// MY ROSE BD Editing — small MP4 file writer (H.264 video + AAC or Opus audio).
// Our own code, no outside library, so export works even when a CDN is down.
// Samples are kept as separate pieces and joined into one Blob at the end (no giant copy in memory).

const enc = new TextEncoder();
function u8(n) { return [n & 255]; }
function u16(n) { return [(n >> 8) & 255, n & 255]; }
function u24(n) { return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function u32(n) { n = Math.max(0, Math.floor(n)); return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]; }
function u64(n) { const hi = Math.floor(n / 4294967296), lo = n - hi * 4294967296; return [...u32(hi), ...u32(lo)]; }
function str(s) { return Array.from(enc.encode(s)); }
function box(type, ...parts) {
  const body = [];
  for (const p of parts) { if (p == null) continue; for (let i = 0; i < p.length; i++) body.push(p[i]); }
  const out = [...u32(body.length + 8), ...str(type)];
  for (let i = 0; i < body.length; i++) out.push(body[i]);
  return out;
}
function full(type, ver, flags, ...parts) { return box(type, [ver, ...u24(flags)], ...parts); }
const MATRIX = [...u32(0x00010000), ...u32(0), ...u32(0), ...u32(0), ...u32(0x00010000), ...u32(0), ...u32(0), ...u32(0), ...u32(0x40000000)];

const SR_INDEX = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350];

export class Mp4Writer {
  // video: {width,height}  audio: {codec:'aac'|'opus', sampleRate, channels} or null
  constructor(video, audio) {
    this.parts = [];        // sample data pieces (Uint8Array) in file order
    this.pos = 0;           // bytes written into mdat so far
    this.v = video ? { ...video, timescale: 90000, samples: [], desc: null } : null;
    this.a = audio ? { ...audio, timescale: audio.sampleRate, samples: [], desc: null } : null;
  }
  _add(track, chunk, meta) {
    const data = new Uint8Array(chunk.byteLength);
    chunk.copyTo(data);
    if (meta && meta.decoderConfig && meta.decoderConfig.description && !track.desc) {
      const d = meta.decoderConfig.description;
      track.desc = d instanceof ArrayBuffer ? new Uint8Array(d.slice(0)) : new Uint8Array(d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength));
    }
    track.samples.push({ off: this.pos, size: data.byteLength, ts: chunk.timestamp, dur: chunk.duration || 0, key: chunk.type === 'key' });
    this.parts.push(data);
    this.pos += data.byteLength;
  }
  addVideoChunk(chunk, meta) { this._add(this.v, chunk, meta); }
  addAudioChunk(chunk, meta) { this._add(this.a, chunk, meta); }

  _deltas(t) {
    const s = t.samples, ts = t.timescale, out = [];
    for (let i = 0; i < s.length; i++) {
      let d;
      if (i + 1 < s.length) d = Math.round((s[i + 1].ts - s[i].ts) * ts / 1e6);
      else d = Math.round((s[i].dur || (i > 0 ? s[i].ts - s[i - 1].ts : 33333)) * ts / 1e6);
      out.push(Math.max(1, d));
    }
    return out;
  }
  _stts(deltas) {
    const runs = [];
    for (const d of deltas) { const r = runs[runs.length - 1]; if (r && r[1] === d) r[0]++; else runs.push([1, d]); }
    return full('stts', 0, 0, u32(runs.length), runs.flatMap(r => [...u32(r[0]), ...u32(r[1])]));
  }
  _trak(t, id, kind, base, durMovie) {
    const deltas = this._deltas(t);
    const durMedia = deltas.reduce((a, b) => a + b, 0);
    const big = base + this.pos > 4294967000;
    let entry;
    if (kind === 'vide') {
      const avcC = box('avcC', t.desc || []);
      entry = box('avc1', [0, 0, 0, 0, 0, 0], u16(1), u16(0), u16(0), new Array(12).fill(0), u16(t.width), u16(t.height),
        u32(0x00480000), u32(0x00480000), u32(0), u16(1), new Array(32).fill(0), u16(0x18), [0xff, 0xff], avcC);
    } else if (t.codec === 'opus') {
      const pre = t.desc && t.desc.byteLength >= 18 ? (t.desc[10] | (t.desc[11] << 8)) : 312;
      const dOps = box('dOps', u8(0), u8(t.channels), u16(pre), u32(t.sampleRate), u16(0), u8(0));
      entry = box('Opus', [0, 0, 0, 0, 0, 0], u16(1), u32(0), u32(0), u16(t.channels), u16(16), u16(0), u16(0), u32(t.sampleRate * 65536), dOps);
    } else {
      let asc = t.desc;
      if (!asc || !asc.byteLength) {
        const idx = Math.max(0, SR_INDEX.indexOf(t.sampleRate));
        const v = (2 << 11) | (idx << 7) | (t.channels << 3);
        asc = new Uint8Array([v >> 8, v & 255]);
      }
      const dsi = [5, asc.length, ...Array.from(asc)];
      const dcd = [4, 13 + dsi.length, 0x40, 0x15, ...u24(0), ...u32(192000), ...u32(192000), ...dsi];
      const esd = [3, 3 + dcd.length + 3, ...u16(id), 0, ...dcd, 6, 1, 2];
      entry = box('mp4a', [0, 0, 0, 0, 0, 0], u16(1), u32(0), u32(0), u16(t.channels), u16(16), u16(0), u16(0), u32(t.sampleRate * 65536), full('esds', 0, 0, esd));
    }
    const stsd = full('stsd', 0, 0, u32(1), entry);
    const stss = kind === 'vide' && t.samples.some(s => !s.key)
      ? full('stss', 0, 0, u32(t.samples.filter(s => s.key).length), t.samples.flatMap((s, i) => s.key ? u32(i + 1) : []))
      : null;
    const stsc = full('stsc', 0, 0, u32(1), u32(1), u32(1), u32(1));
    const stsz = full('stsz', 0, 0, u32(0), u32(t.samples.length), t.samples.flatMap(s => u32(s.size)));
    const stco = big
      ? full('co64', 0, 0, u32(t.samples.length), t.samples.flatMap(s => u64(base + s.off)))
      : full('stco', 0, 0, u32(t.samples.length), t.samples.flatMap(s => u32(base + s.off)));
    const stbl = box('stbl', stsd, this._stts(deltas), stss, stsc, stsz, stco);
    const media = kind === 'vide' ? full('vmhd', 0, 1, u16(0), u16(0), u16(0), u16(0)) : full('smhd', 0, 0, u16(0), u16(0));
    const dinf = box('dinf', full('dref', 0, 0, u32(1), full('url ', 0, 1)));
    const minf = box('minf', media, dinf, stbl);
    const hdlr = full('hdlr', 0, 0, u32(0), str(kind), u32(0), u32(0), u32(0), str(kind === 'vide' ? 'VideoHandler' : 'SoundHandler'), [0]);
    const mdhd = full('mdhd', 0, 0, u32(0), u32(0), u32(t.timescale), u32(durMedia), u16(0x55c4), u16(0));
    const tkhd = full('tkhd', 0, 3, u32(0), u32(0), u32(id), u32(0), u32(durMovie), u32(0), u32(0), u16(0), u16(0),
      u16(kind === 'soun' ? 0x0100 : 0), u16(0), MATRIX, u32((kind === 'vide' ? t.width : 0) * 65536), u32((kind === 'vide' ? t.height : 0) * 65536));
    return box('trak', tkhd, box('mdia', mdhd, hdlr, minf));
  }
  finish() {
    const ftyp = new Uint8Array(box('ftyp', str('isom'), u32(512), str('isom'), str('iso2'), str('avc1'), str('mp41')));
    const big = this.pos + 16 > 4294967000;
    const mdatHead = new Uint8Array(big ? [...u32(1), ...str('mdat'), ...u64(this.pos + 16)] : [...u32(this.pos + 8), ...str('mdat')]);
    const base = ftyp.length + mdatHead.length;
    const tracks = [];
    let maxMs = 0;
    const durOf = t => t.samples.length ? (t.samples[t.samples.length - 1].ts + (t.samples[t.samples.length - 1].dur || 0) - t.samples[0].ts) / 1000 : 0;
    if (this.v && this.v.samples.length) maxMs = Math.max(maxMs, durOf(this.v));
    if (this.a && this.a.samples.length) maxMs = Math.max(maxMs, durOf(this.a));
    let id = 1;
    if (this.v && this.v.samples.length) tracks.push(this._trak(this.v, id++, 'vide', base, durOf(this.v)));
    if (this.a && this.a.samples.length) tracks.push(this._trak(this.a, id++, 'soun', base, durOf(this.a)));
    const mvhd = full('mvhd', 0, 0, u32(0), u32(0), u32(1000), u32(maxMs), u32(0x00010000), u16(0x0100), u16(0), u32(0), u32(0),
      MATRIX, new Array(24).fill(0), u32(id));
    const moov = new Uint8Array(box('moov', mvhd, ...tracks));
    return new Blob([ftyp, mdatHead, ...this.parts, moov], { type: 'video/mp4' });
  }
}
