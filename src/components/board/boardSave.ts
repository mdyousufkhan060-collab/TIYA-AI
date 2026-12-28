/** 🔒 Dec 28 2026: SAVE on ROSE's board = one PNG. In the ROSE app it goes to Pictures/ROSE (the app's own media door), elsewhere to Downloads. */
import { FONT } from './BoardArt';

type Nat = { run?: (j: string) => string };
const nat = (): Nat | undefined => (window as unknown as { TiyaNative?: Nat }).TiyaNative;
function ask(o: Record<string, unknown>): Promise<Record<string, any>> {
  const n = nat(), rid = Math.random().toString(36).slice(2);
  return new Promise((ok) => {
    let first: Record<string, any> = {};
    const end = (v: Record<string, any>) => { window.clearTimeout(t); window.removeEventListener('rose-native-result', on as EventListener); ok(v); };
    const on = (e: Event) => { const d = (e as CustomEvent<{ rid?: string; result?: string }>).detail; if (d?.rid === rid) { try { end(JSON.parse(String(d.result || '{}'))); } catch { end({}); } } };
    const t = window.setTimeout(() => end({}), 15000);
    window.addEventListener('rose-native-result', on as EventListener);
    try { first = JSON.parse(String(n!.run!(JSON.stringify({ ...o, async: true, rid })))); } catch { return end({}); }
    if (!first.pending) end(first);
  });
}

export async function saveBoard(svg: SVGSVGElement, o: { title: string; note?: string; name: string; light: boolean; color: string }): Promise<'phone' | 'download' | ''> {
  const w = svg.viewBox.baseVal.width, h = svg.viewBox.baseVal.height, pad = 26, head = 62, foot = o.note ? 58 : 34, W = w + pad * 2, H = h + head + foot + 14, z = Math.min(3, 2000 / W);
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.querySelectorAll('.rb-p').forEach((g) => g.removeAttribute('class'));
  const im = new Image();
  await new Promise<void>((ok, no) => { im.onload = () => ok(); im.onerror = () => no(new Error('draw')); im.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`; });
  const c = document.createElement('canvas'); c.width = Math.round(W * z); c.height = Math.round(H * z);
  const g = c.getContext('2d'); if (!g) return '';
  g.scale(z, z);
  g.fillStyle = o.light ? '#fff' : '#0b0b0d'; g.fillRect(0, 0, W, H);
  g.strokeStyle = o.color; g.lineWidth = 3; g.strokeRect(1.5, 1.5, W - 3, H - 3);
  g.fillStyle = o.light ? '#141414' : '#F4F4F6'; g.font = `800 21px ${FONT}`; g.fillText(o.title, pad, 40, W - pad * 2);
  g.drawImage(im, pad, head, w, h);
  g.fillStyle = o.light ? '#5a5d66' : '#a9acb6'; g.font = `500 13px ${FONT}`;
  if (o.note) g.fillText(o.note, pad, head + h + 24, W - pad * 2);
  g.textAlign = 'right'; g.fillStyle = o.color; g.font = `800 12px ${FONT}`; g.fillText(`${o.name} · myrosebd.com`, W - pad, H - 13);
  const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/png'));
  if (!blob) return '';
  const file = `ROSE-Board-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.png`;
  if (nat()?.run) {
    const a = await ask({ action: 'media_begin', name: file });
    if (!a.id) return '';
    const b = new Uint8Array(await blob.arrayBuffer());
    for (let p = 0; p < b.length; p += 384 * 1024) {
      let s = ''; const part = b.subarray(p, p + 384 * 1024);
      for (let i = 0; i < part.length; i += 0x8000) s += String.fromCharCode(...part.subarray(i, i + 0x8000));
      if (!(await ask({ action: 'media_chunk', id: a.id, b64: btoa(s) })).success) return '';
    }
    return (await ask({ action: 'media_end', id: a.id, mime: 'image/png' })).uri ? 'phone' : '';
  }
  const url = URL.createObjectURL(blob), l = document.createElement('a');
  l.href = url; l.download = file; document.body.appendChild(l); l.click(); l.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
  return 'download';
}
