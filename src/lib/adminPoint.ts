/**
 * Dec 23 2026 (owner MD YOUSUF KHAN OK, mockup rose-team-upgrade-125 · job 1): ROSE POINTS. Whenever ROSE opens a shop
 * admin bar for the owner (voice or chat navigation command), a yellow ring is drawn around that bar in the menu with
 * a small tip "ROSE · এখানে: <bar name>", so he sees exactly where it is. It follows the bar while the page moves, and
 * goes away after 7 s or at the first tap. Only looks; never clicks or changes anything. Own file; App.tsx calls pointAdmin() in one line.
 */
import { ADMIN_VIEWS } from './adminViews';

function point(v: string): void {
  const view = ADMIN_VIEWS.find((x) => x.v === v);
  const tip = view ? view.name.replace(/^[\d.]+\s*/, '') : '';
  let tries = 0;
  const find = () => document.querySelector(`[data-testid="admin-go-${v}"]`) as HTMLElement | null;
  const begin = () => {
    const el = find();
    if (!el) { if (++tries < 12) setTimeout(begin, 250); return; }
    document.querySelectorAll('.rose-point').forEach((x) => x.remove());
    const ring = document.createElement('div');
    ring.className = 'rose-point';
    ring.setAttribute('aria-hidden', 'true');
    ring.style.cssText = 'position:fixed;z-index:2147483000;pointer-events:none;border:3px solid #facc15;box-shadow:0 0 0 4px rgba(250,204,21,.25),0 0 18px rgba(250,204,21,.7);transition:opacity .3s';
    const bub = document.createElement('div');
    bub.className = 'rose-point';
    bub.setAttribute('role', 'status');
    bub.style.cssText = 'position:fixed;z-index:2147483001;pointer-events:none;background:#facc15;color:#111;font:700 12px/1.3 system-ui,sans-serif;padding:5px 9px;max-width:240px;box-shadow:0 4px 14px rgba(0,0,0,.25)';
    bub.textContent = `🌹 ROSE · এখানে${tip ? ': ' + tip : ''}`;
    document.body.append(ring, bub);
    const end = Date.now() + 7000;
    let alive = true;
    const stop = () => { alive = false; ring.remove(); bub.remove(); window.removeEventListener('pointerdown', stop); };
    window.addEventListener('pointerdown', stop, { once: true, passive: true });
    const tick = () => {
      if (!alive) return;
      if (Date.now() > end || !el.isConnected) return stop();
      const r = el.getBoundingClientRect();
      ring.style.left = `${r.left - 4}px`; ring.style.top = `${r.top - 4}px`;
      ring.style.width = `${r.width + 8}px`; ring.style.height = `${r.height + 8}px`;
      const below = r.bottom + 40 < window.innerHeight;
      bub.style.left = `${Math.max(6, Math.min(r.left, window.innerWidth - 250))}px`;
      bub.style.top = below ? `${r.bottom + 8}px` : `${Math.max(6, r.top - 34)}px`;
      requestAnimationFrame(tick);
    };
    el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    tick();
  };
  setTimeout(begin, 500); // let the bar open first
}

/** called only when ROSE herself opens a bar (App.tsx navigation command), not when the owner taps a button */
export function pointAdmin(tab: string): void {
  const t = String(tab || '').split(':')[0];
  if (t && ADMIN_VIEWS.some((x) => x.v === t)) point(t);
}
