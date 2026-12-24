// MY ROSE BD Editing — picture stickers (owner, Dec 24 2026): 15,000+ free stickers (stickerpanel.js) are drawn here.
// A sticker item keeps the text sticker fields and adds  img: picture URL  and, for moving ones,  lottie: animation URL.
// Pictures load once and are kept; moving stickers play from the same time as the video (preview = export).
const IMG = new Map(), LOT = new Map();
let refresh = () => {};
export function setStickerRefresh(f) { refresh = f || (() => {}); }

function img(url) {
  let e = IMG.get(url);
  if (!e) { e = new Image(); e.crossOrigin = 'anonymous'; e.decoding = 'async'; e.onload = () => refresh(); e.src = url; IMG.set(url, e); }
  return e.complete && e.naturalWidth ? e : null;
}
/** a picture from the cache (null until it has loaded) — PRO stickers use it for company logos */
export function stkImg(url) { return img(url); }
let lottieP = null;
function lottieLib() {
  if (window.lottie) return Promise.resolve(window.lottie);
  if (!lottieP) lottieP = new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/edit/vendor/lottie_canvas.min.js'; s.onload = () => ok(window.lottie); s.onerror = no; document.head.appendChild(s); });
  return lottieP;
}
// security: an animation file may carry small programs ("expressions") — they are removed, only the drawing is used
function noCode(o) { if (o && typeof o === 'object') { if (typeof o.x === 'string') delete o.x; for (const k in o) noCode(o[k]); } return o; }
function lot(url) {
  let L = LOT.get(url);
  if (!L) {
    L = { ready: false, c: document.createElement('canvas') };
    L.c.width = L.c.height = 384;
    LOT.set(url, L);
    Promise.all([lottieLib(), fetch(url).then(r => r.json()).then(noCode)]).then(([lottie, data]) => {
      L.anim = lottie.loadAnimation({ renderer: 'canvas', loop: true, autoplay: false, animationData: data, rendererSettings: { context: L.c.getContext('2d'), clearCanvas: true, preserveAspectRatio: 'xMidYMid meet' } });
      L.anim.resize = () => {}; // keep our own canvas size
      L.fr = data.fr || 30; L.n = Math.max(1, (data.op || 60) - (data.ip || 0)); L.ready = true; refresh();
    }).catch(() => { L.err = true; });
  }
  return L;
}
/** Preload a sticker's picture/animation (called when it is added). */
export function warmSticker(it) { if (it.lottie) lot(it.lottie); if (it.img) img(it.img); }

/** Draw a picture sticker. Returns false when the item is not a picture sticker. */
export function drawImgSticker(ctx, it, W, H, lt, boxes, animState, shapeTf) {
  if (!it.img && !it.lottie) return false;
  const a = animState(it.anim, lt, it.dur);
  const px = (it.size || 260) * H / 1920 * a.scale * 1.15;
  const cx = (it.x ?? 0.5) * W + a.dx * W, cy = (it.y ?? 0.5) * H + a.dy * H;
  let src = null;
  if (it.lottie) { const L = lot(it.lottie); if (L.ready) { const f = Math.floor(lt * L.fr) % L.n; L.anim.goToAndStop(f, true); src = L.c; } }
  if (!src && it.img) src = img(it.img);
  if (src) {
    const sw = src.naturalWidth || src.width, sh = src.naturalHeight || src.height, k = Math.min(1, sh ? sw / sh : 1);
    const w = sw >= sh ? px : px * k, h = sw >= sh ? px * (sh / sw) : px;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, (it.opacity ?? 1) * a.alpha));
    ctx.translate(cx, cy); ctx.rotate(((it.rot || 0) + a.rot) * Math.PI / 180);
    if (it.flip) ctx.scale(-1, 1);
    shapeTf(ctx, a);
    if (a.blur > 0.01) ctx.filter = 'blur(' + (a.blur * 14 * H / 1920).toFixed(1) + 'px)';
    if (it.shadow) { ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = px * 0.08; ctx.shadowOffsetY = px * 0.03; }
    ctx.drawImage(src, -w / 2, -h / 2, w, h);
    ctx.restore();
  }
  if (boxes) boxes[it.id] = { cx, cy, w: px, h: px };
  return true;
}
