/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 2 2026 13:25): on PC the opened page (main.pc-admin-page, shown at 88%) must fill
 * its whole column up to the chat — no black gap beside the chat. Newer Chrome already fills it; older Chrome shrinks
 * the box by the zoom, so we measure the gap and widen the page just enough. Own file; App only starts it once.
 */
export function startPcZoomFill(): () => void {
  let raf = 0;
  const fix = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const m = document.querySelector<HTMLElement>('main.pc-admin-page');
      document.querySelectorAll<HTMLElement>('main[data-zoomfill]').forEach((x) => {
        if (x !== m) { x.style.removeProperty('width'); x.removeAttribute('data-zoomfill'); }
      });
      if (!m) return;
      const chat = document.querySelector<HTMLElement>('.col-start-3.row-start-2');
      if (!chat) return;
      m.style.removeProperty('width');
      const r = m.getBoundingClientRect();
      const gap = chat.getBoundingClientRect().left - 12 - r.right; // grid gap-3 = 12px
      if (gap > 4) {
        const zoom = Number(getComputedStyle(m).zoom) || 0.88;
        m.style.setProperty('width', `${(r.width + gap) / zoom}px`, 'important');
        m.setAttribute('data-zoomfill', '1');
      }
    });
  };
  const mo = new MutationObserver(fix);
  mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true });
  window.addEventListener('resize', fix);
  fix();
  return () => { mo.disconnect(); window.removeEventListener('resize', fix); cancelAnimationFrame(raf); };
}
