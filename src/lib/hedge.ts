/**
 * 🔒 Dec 27 2026 17:35 (test on the owner's laptop: "স্ক্রিনে কী আছে" took 30 s, 20 of them one slow model). The first model is asked; no answer in
 * 5 s → the next one is asked too, and whoever answers first is taken. A quick error starts the next one at once. Never more than `max` asked.
 */
export function firstAnswer(models: string[], call: (m: string) => Promise<string>, wait = 5000, max = 4): Promise<string> {
  const q = models.slice(0, max);
  return new Promise((done) => {
    let i = 0, open = 0, over = false; let t: ReturnType<typeof setTimeout> | undefined;
    const end = (s: string) => { if (over) return; over = true; clearTimeout(t); done(s); };
    const next = () => {
      clearTimeout(t);
      if (over) return;
      if (i >= q.length) { if (!open) end(''); return; }
      open++;
      call(q[i++]).then((s) => { open--; if (s) end(s); else next(); }, () => { open--; next(); });
      t = setTimeout(next, wait);
    };
    next();
  });
}
