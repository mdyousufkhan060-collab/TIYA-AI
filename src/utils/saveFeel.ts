/** 🔒 Dec 29 2026 00:19 (owner): "SAVE চাপলে যেন রং বদলায়, বোঝা যায়, সব জায়গায় একরকম". One file for every SAVE button of the whole app (shop admin, main admin, ROSE):
 *  pressed = orange, the database said yes = green "✓ SAVED", the database refused = red "NOT SAVED". The colour comes from the real answer, never from the press alone:
 *  the requests that leave after the press are watched; nothing was sent (a box is empty) = the button simply goes back and the page's own message tells why. */
const WORD = /^[^\p{L}]*(save|সেভ|সংরক্ষণ|apply|update\b)/iu, NOT = /^[^\p{L}]*(saved|সেভ হয়েছে)/iu;
const READ = /\/rpc\/\w*(list|get|status|count|network|people|to_send|is_admin|my_|_role|check|find|catalog|fashion_shop$|visit|seen|online|presence)/i;
type Job = { el: HTMLElement; open: number; wrote: boolean; bad: boolean; timer: number; end: number };
let job: Job | null = null;

function paint(el: HTMLElement, s: '' | 'busy' | 'ok' | 'bad'): void {
  if (!s) { delete el.dataset.sv; return; }
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  const bn = /[\u0980-\u09FF]/.test(el.textContent || ''), small = el.offsetWidth < 78;
  el.dataset.svt = s === 'busy' ? '•••' : s === 'ok' ? (small ? '✓' : bn ? '✓ সেভ হয়েছে' : '✓ SAVED') : small ? '✕' : bn ? '✕ সেভ হয়নি' : '✕ NOT SAVED';
  el.dataset.sv = s;
}
function done(j: Job): void {
  if (job === j) job = null; window.clearTimeout(j.end);
  if (!j.el.isConnected) return;
  if (!j.wrote) return paint(j.el, '');
  paint(j.el, j.bad ? 'bad' : 'ok'); try { navigator.vibrate?.(j.bad ? [40, 60, 40] : 20); } catch { /* no buzzer */ }
  const mark = j.el.dataset.sv; window.setTimeout(() => { if (job?.el !== j.el && j.el.dataset.sv === mark) paint(j.el, ''); }, j.bad ? 3200 : 2200);
}
const rest = (j: Job, ms: number) => { window.clearTimeout(j.timer); j.timer = window.setTimeout(() => { if (!j.open) done(j); }, ms); };

if (typeof window !== 'undefined' && !(window as unknown as { __saveFeel?: boolean }).__saveFeel) {
  (window as unknown as { __saveFeel?: boolean }).__saveFeel = true;
  const real = window.fetch.bind(window);
  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    const p = real(input, init), j = job; if (!j) return p;
    const url = String(input instanceof Request ? input.url : input), way = String(init?.method || (input instanceof Request ? input.method : 'GET')).toUpperCase();
    const write = way !== 'GET' && way !== 'HEAD' && !READ.test(url.split('?')[0]) && !/\/auth\/v1\/token|\/realtime\//.test(url);
    j.open += 1; window.clearTimeout(j.timer);
    const end = (bad: boolean) => { j.open -= 1; if (write) { j.wrote = true; if (bad) j.bad = true; } rest(j, 350); };
    p.then((r) => {
      if (!write || !r.ok || !/json/.test(r.headers.get('content-type') || '')) return end(!r.ok);
      r.clone().json().then((b) => end(Boolean(b && typeof b === 'object' && !Array.isArray(b) && (b as { error?: unknown }).error)), () => end(false));
    }, () => end(true));
    return p;
  };
  // the press itself: before the page's own work starts
  document.addEventListener('click', (e) => {
    const el = (e.target as Element | null)?.closest?.('button') as HTMLButtonElement | null; if (!el || el.disabled) return;
    const t = (el.textContent || '').trim(); if (t.length > 40 || !WORD.test(t) || NOT.test(t)) return;
    const j: Job = { el, open: 0, wrote: Boolean((window as unknown as { __roseDemoDb?: unknown }).__roseDemoDb), bad: false, timer: 0, end: 0 };
    if (job) { window.clearTimeout(job.timer); paint(job.el, ''); }
    job = j; paint(el, 'busy'); rest(j, 900); j.end = window.setTimeout(() => { if (job === j) done(j); }, 45000);
  }, true);
  const st = document.createElement('style');
  st.textContent = '[data-sv]{color:transparent!important;opacity:1!important;transition:background .15s}[data-sv]>*{visibility:hidden}[data-sv]::after{content:attr(data-svt);position:absolute;inset:0;display:grid;place-items:center;color:#fff;font-weight:800;font-size:13.5px;white-space:nowrap;visibility:visible}'
    + '[data-sv=busy]{background:#d97706!important;border-color:#d97706!important}[data-sv=ok]{background:#15803d!important;border-color:#15803d!important}[data-sv=bad]{background:#b91c1c!important;border-color:#b91c1c!important}';
  document.head.appendChild(st);
}
export {};
