// MY ROSE BD Editing — the corner buttons on the main preview (handles.js), Dec 25 2026.
import { S, on, change, select, selected, snapshot, scheduleSave, emit, uid } from './store.js';
import * as player from './player.js';
import { runTool, runOn, toast } from './tools.js';
import { makeHandles } from './handles.js';

export function initStageHandles(cv) {
  const h = makeHandles(cv.parentElement, cv, {
    item: () => { const k = S.sel && S.sel.kind; return !player.isPlaying() && (k === 'text' || k === 'overlay') ? selected() : null; },
    box: it => { const b = player.boxes[it.id], k = player.boxes._k || 1; return b ? { cx: b.cx / k, cy: b.cy / k, w: b.w / k, h: b.h / k } : null; },
    onDelete: () => runTool('delete', 'ok'),
    onEdit: it => runOn(S.sel.kind === 'overlay' ? 'adjust' : it.pro ? 'pedit' : it.kind === 'sticker' ? 'tsize' : 'tedit', it),
    // the copy lands at the same moment, a little lower, and is chosen at once
    onCopy: it => {
      const kind = S.sel.kind, B = JSON.parse(JSON.stringify(it)); B.id = uid(); delete B.caption; delete B.capG;
      if (B.tf) { B.tf.x = (B.tf.x || 0) + 0.05; B.tf.y = (B.tf.y || 0) + 0.05; } else { B.x = Math.min(0.95, (B.x ?? 0.5) + 0.05); B.y = Math.min(0.95, (B.y ?? 0.5) + 0.05); }
      change(P => P[kind === 'overlay' ? 'overlays' : 'texts'].push(B), 'project'); select(kind, B.id); toast('কপি হয়েছে');
    },
    begin: snapshot, live: () => player.draw(), done: () => { player.refresh(); scheduleSave(); emit('edit'); },
  });
  player.drawn.add(h.update); on(w => { if (w === 'select' || w === 'play') h.update(); });
}
