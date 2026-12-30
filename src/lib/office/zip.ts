/** 🔒 Dec 30 2026 (owner 18:19: Word and Excel like an expert). A .docx / .xlsx is a zip of small XML files; this makes that zip on the device, no library. Own file. */
const T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = (b: Uint8Array) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
export function zip(files: Record<string, string>): Uint8Array {
  const enc = new TextEncoder(), parts: Uint8Array[] = [], dir: Uint8Array[] = []; let at = 0, n = 0;
  const d = new Date(), time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), day = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  for (const [name, text] of Object.entries(files)) {
    const nm = enc.encode(name), data = enc.encode(text), h = new Uint8Array(30 + nm.length), v = new DataView(h.buffer), c = new Uint8Array(46 + nm.length), w = new DataView(c.buffer), sum = crc(data);
    v.setUint32(0, 0x04034b50, true); v.setUint16(4, 20, true); v.setUint16(6, 0x800, true); v.setUint16(10, time, true); v.setUint16(12, day, true); v.setUint32(14, sum, true); v.setUint32(18, data.length, true); v.setUint32(22, data.length, true); v.setUint16(26, nm.length, true); h.set(nm, 30);
    w.setUint32(0, 0x02014b50, true); w.setUint16(4, 20, true); w.setUint16(6, 20, true); w.setUint16(8, 0x800, true); w.setUint16(12, time, true); w.setUint16(14, day, true); w.setUint32(16, sum, true); w.setUint32(20, data.length, true); w.setUint32(24, data.length, true); w.setUint16(28, nm.length, true); w.setUint32(42, at, true); c.set(nm, 46);
    parts.push(h, data); dir.push(c); at += h.length + data.length; n++;
  }
  const size = dir.reduce((s, x) => s + x.length, 0), e = new Uint8Array(22), z = new DataView(e.buffer);
  z.setUint32(0, 0x06054b50, true); z.setUint16(8, n, true); z.setUint16(10, n, true); z.setUint32(12, size, true); z.setUint32(16, at, true);
  const out = new Uint8Array(at + size + 22); let p = 0; for (const x of [...parts, ...dir, e]) { out.set(x, p); p += x.length; }
  return out;
}
export const esc = (s: unknown) => String(s ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
