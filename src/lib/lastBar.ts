// LOCKED (owner, Dec 1 2026 11:41 AM): change only when MD YOUSUF KHAN asks.
/**
 * LAST BAR (own file). Everywhere bars are used — ROSE Settings, the ROSE admin and every website admin (demo and real):
 * when he opens a bar and comes back, the page returns to that same bar (it no longer jumps to the top or the bottom)
 * and the bar is marked (class "last": coloured ring + a small dot) so he sees which one he was in.
 * Works on every .rose-bar by itself; nothing else needs to change.
 */
const KEY = 'rose_last_bar';
let clicked: Element | null = null;
let doneFor = '';

const keyOf = (el: Element): string => {
  const t = (el as HTMLElement).dataset?.testid;
  if (t) return 't:' + t;
  const name = el.querySelector('.rb-t')?.textContent?.trim();
  return name ? 'n:' + name : '';
};

function read(): { k: string; at: number } | null {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) || 'null');
  } catch {
    return null;
  }
}

function mark(): void {
  const last = read();
  if (!last?.k) return;
  const bars = document.querySelectorAll('.rose-bar');
  bars.forEach((b) => {
    const isIt = keyOf(b) === last.k;
    b.classList.toggle('last', isIt);
    // came back: the bar is a new one on the page (the old one left when the page changed) → bring it into view once
    if (isIt && b !== clicked && doneFor !== String(last.at) && Date.now() - last.at < 30 * 60 * 1000) {
      doneFor = String(last.at);
      requestAnimationFrame(() => (b as HTMLElement).scrollIntoView({ block: 'center' }));
    }
  });
}

export function installLastBar(): void {
  if (typeof document === 'undefined') return;
  document.addEventListener(
    'click',
    (e) => {
      const bar = (e.target as Element | null)?.closest?.('.rose-bar');
      if (!bar) return;
      const k = keyOf(bar);
      if (!k) return;
      clicked = bar;
      try {
        sessionStorage.setItem(KEY, JSON.stringify({ k, at: Date.now() }));
      } catch {
        /* ignore */
      }
      document.querySelectorAll('.rose-bar.last').forEach((b) => b !== bar && b.classList.remove('last'));
      bar.classList.add('last');
    },
    true,
  );
  let t = 0;
  new MutationObserver(() => {
    window.clearTimeout(t);
    t = window.setTimeout(mark, 60);
  }).observe(document.body, { childList: true, subtree: true });
}
