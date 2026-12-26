/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 3 2026 10:13 AM): YouTube AD SKIP on the PC. While a waz / song ROSE started is
 * playing (pcBubble.pcMediaPlaying), ROSE looks at the YouTube window every 5 s; when the "Skip" / "Skip Ad" button
 * shows, she presses it. Nothing else is touched (ads without a Skip button just play). Stops when the video is
 * paused / ROSE is called back, or after 90 minutes. Own file.
 */
import { pcStep } from './pcAgent';
import { pcMediaPlaying } from './pcBubble';

const SKIP = /^(skip|skip ad|skip ads|skip ad s|এড়িয়ে যান|বিজ্ঞাপন এড়িয়ে যান|বিজ্ঞাপনগুলি এড়িয়ে যান)\b/i;
let running = 0;
// Dec 3 2026: which site plays ROSE's video ('' = YouTube / media keys); pcBubble uses it for "next"
let site = '';
export const mediaSite = () => site;

export function startAdSkip(): void {
  const me = ++running;
  const until = Date.now() + 90 * 60000;
  let yt = true; let away = 0;
  const tick = async () => {
    if (me !== running || !pcMediaPlaying() || Date.now() > until) return;
    try {
      const scr = await pcStep('read_screen', {});
      const title = String(scr?.result?.title || '');
      const els = (Array.isArray(scr?.result?.elements) ? scr!.result.elements : []) as Array<{ i: number; name: string; type: string }>;
      yt = /youtube/i.test(title);
      const sm = title.match(/facebook|instagram|tiktok/i);
      if (yt) site = ''; else if (sm) site = sm[0];
      if (yt) {
        // 🔒 Dec 10 2026 (owner PC test: an ad page "SaladCloud" opened after a song): never a "visit site / sponsored /
        // navigation" element; after the click, if the window is no longer YouTube, go straight back (Alt+Left)
        const btn = els.find((e) => /button/i.test(e.type) && SKIP.test(String(e.name || '').trim()) && !/navigation|visit|site|sponsor|learn|ভিজিট|সাইট/i.test(String(e.name || '')));
        if (btn) {
          await pcStep('click', { i: btn.i });
          await new Promise((w) => setTimeout(w, 1200));
          const after = await pcStep('read_screen', {});
          if (!/youtube/i.test(String(after?.result?.title || ''))) await pcStep('key', { keys: '%{LEFT}' });
        }
      }
    } catch { /* try again next time */ }
    // Dec 3 11:37 (owner test log): YouTube behind another window for 30 min was read every 7 s for nothing —
    // when YouTube is not in front, look only every 20 s
    // 🔒 Dec 27 2026 (owner: the laptop gets slow; log 26 Dec 23:15-23:28: a look every 22 s for nothing): the longer YouTube is away, the rarer the look
    away = yt ? 0 : away + 1;
    window.setTimeout(() => void tick(), yt ? 5000 : Math.min(180000, 20000 * away));
  };
  window.setTimeout(() => void tick(), 4000);
}

export const stopAdSkip = () => { running++; };
