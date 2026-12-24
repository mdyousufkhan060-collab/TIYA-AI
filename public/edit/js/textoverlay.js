// MY ROSE BD Editing — extra drawing for PRO text animations (Dec 24 2026): lower-third bars, underline, fill sweep,
// marker, box reveal, neon / retro / cinematic title looks, shiny text, shimmer and sparkles. Called by drawText twice:
// 'back' before the letters and 'front' after them. ctx is already at the text centre (moved, turned, scaled).
import { OV2 } from './textanimpro2.js';
export function drawTextOv(ctx, layer, g) {
  const an = g.it.anim; if (!an) return;
  for (const id of [an.in, an.combo]) {
    const o = id && OV2[id]; if (!o || !o[layer]) continue;
    const p = o.loop ? 1 : Math.max(0, Math.min(1, g.lt / Math.max(0.05, an.dur || 0.5)));
    try { ctx.save(); o[layer](ctx, g, p); } catch (e) { /* never break the frame */ } finally { ctx.restore(); }
  }
}
