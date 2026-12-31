// 🔒 Dec 31 2026 14:50 (owner: "যেখানে ধরি ভিডিওটা ওইখানেই থাকে"): the little pictures of a clip belong to the VIDEO, not to its left edge. Own file (phone and computer).
// When the left handle is pulled only the handle moves; the pictures stay where they are and are covered or come out again. After a split both halves go on without a jump.
import { hasCurve } from './speedcurve.js';
/** how many pixels of the video lie before the left edge of the piece */
export const before = (it, m, pps) => (!it || it.reverse || hasCurve(it) || (m && m.kind === 'image') ? 0 : (it.in || 0) / (it.speed || 1) * pps);
