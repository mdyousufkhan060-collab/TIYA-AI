// 🔒 Dec 28 2026 10:30. Own file. The link of guide video n that really opens NOW: our YouTube short once it is public, before that the 10-minute
// video opened at the right minute. (The same videos on our Facebook Page are "Only me" until their own day, so they are never used in a mail.)
import { SHORT_GUIDES, shortGuideUrl } from "./guideVideo.ts";
const LONG = "https://youtu.be/HijXMSiW4EA", MIN: Record<number, number> = { 2: 76, 4: 110, 5: 214, 6: 279, 7: 299 };
export function videoOf(n: number, now = Date.now()): string {
  const g = SHORT_GUIDES.find((x) => x.n === n);
  return g && (now >= Date.parse(g.from) || !MIN[n]) ? shortGuideUrl(g.id) : `${LONG}?t=${MIN[n] || 0}`;
}
