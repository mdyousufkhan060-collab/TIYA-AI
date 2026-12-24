// MY ROSE BD Editing — draws a project's cover (P.coverCfg) the same way on the Cover page and in the export. Dec 25 2026.
// coverCfg = { src:'video'|'album', t, item (picture with its filter / place), texts[] }
import { media, defaultClipFields } from './store.js';
import { drawMedia, drawText } from './render.js';

export const newCover = t => ({ src: 'video', t: t || 0, item: { ...defaultClipFields(), id: 'cover', type: 'image', in: 0, out: 1, media: '' }, texts: [] });
const still = x => ({ ...x, kf: undefined, anim: { in: 'none', out: 'none', combo: 'none', dur: 0.4 } });
/** el = the picture under the texts (a frame of the video as a canvas, or the photo from the album) */
export function composeCover(ctx, cfg, el, W, H, boxes) {
  ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore();
  if (el) drawMedia(ctx, cfg.item, el, W, H, 0.5, 1, false);
  for (const x of cfg.texts) drawText(ctx, still(x), W, H, Math.min(1.2, (x.dur || 3) / 2), boxes);
}
export const coverPhoto = cfg => { const m = cfg.item.media && media.get(cfg.item.media); return m ? m.img : null; };
/** full-size cover for the export; frame(ctx, t) paints the video's own picture at t */
export async function renderCover(P, W, H, frame) {
  const cfg = P.coverCfg; if (!cfg) return null;
  const c = document.createElement('canvas'); c.width = W; c.height = H; let el = null;
  if (cfg.src === 'album') el = coverPhoto(cfg);
  if (!el) { el = document.createElement('canvas'); el.width = W; el.height = H; await frame(el.getContext('2d'), cfg.t); }
  composeCover(c.getContext('2d'), cfg, el, W, H); return c;
}
