/**
 * 🔒 Dec 9 2026 16:30 (owner MD YOUSUF KHAN: "এডমিনের প্রত্যেকটা বারে ঢুকে মাউস দিয়ে যেমন দেখি তেমন স্ক্রল করে দেখাও"):
 * the demo admin shows ITSELF bar by bar when opened with ?tour=1 (ROSE on the PC opens it so). Every ~9 s the next bar
 * opens (its part first, like a person tapping), and the page scrolls down slowly while ROSE talks about it. Any tap,
 * wheel or key by the person stops the tour. Own file; DemoAdminPage starts it.
 */
const STEPS: Array<{ part?: string; go: string }> = [
  { go: 'dashboard' },
  { part: 'g_products', go: 'products' },
  { part: 'g_orders', go: 'orders' },
  { part: 'g_orders', go: 'shield' },
  { part: 'g_orders', go: 'print' },
  { part: 'g_orders', go: 'delivery' },
  { part: 'g_messages', go: 'chat' },
  { part: 'g_website', go: 'seo' },
  { part: 'g_growth', go: 'reports' },
  { part: 'g_rose', go: 'autopilot' },
  { go: 'staff' },
];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const q = (sel: string) => document.querySelector(sel) as HTMLElement | null;

export function startAdminAutoTour(): () => void {
  let stop = false;
  const halt = () => { stop = true; };
  const userStops = ['pointerdown', 'wheel', 'keydown', 'touchstart'] as const;
  void (async () => {
    await wait(2500);
    userStops.forEach((e) => window.addEventListener(e, halt, { once: true, passive: true }));
    for (const s of STEPS) {
      if (stop) return;
      if (s.part && !q(`[data-testid="admin-kids-${s.part}"]`)) { q(`[data-testid="admin-part-${s.part}"]`)?.click(); await wait(600); }
      const b = q(`[data-testid="admin-go-${s.go}"]`);
      if (!b) continue;
      b.click();
      b.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      await wait(1200);
      const body = q('.adm-body');
      if (body) body.scrollTo({ top: 0 });
      // slow scroll down, like a mouse wheel, over about 6 seconds
      for (let k = 0; k < 6 && !stop; k++) {
        if (body && body.scrollTop + body.clientHeight < body.scrollHeight - 4) body.scrollBy({ top: Math.round(body.clientHeight * 0.45), behavior: 'smooth' });
        await wait(1100);
      }
      await wait(800);
    }
  })();
  return () => { halt(); userStops.forEach((e) => window.removeEventListener(e, halt)); };
}
