// 🔒 Dec 30 2026 — voiceguard.js beside the page, so nothing hangs.
import { guard } from './voiceguard.js?v=1';
onmessage = e => { const { x, y } = e.data; try { const out = guard(x, y, p => postMessage({ p })); postMessage({ out, k: guard.k }, [out.buffer]); } catch (err) { postMessage({ err: String(err && err.message || err) }); } };
