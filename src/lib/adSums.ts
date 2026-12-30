/**
 * 🔒 Dec 30 2026 19:20 (owner 18:50): THE SUMS BEFORE THE THINKING. A small free model read all the facts on his PC and still missed that the running ad's message costs three times
 * his best ad's. So the comparing is done here by plain arithmetic, in words, and laid on top of the facts (adThink.ts). Sums only, no verdict: why it is so stays her own thinking. Own file.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
const r1 = (x: number) => Math.round(x * 10) / 10;
export function adSums(f: any): string[] {
  const ads = ((f?.ads || []) as any[]).filter((a) => a.last_30_days?.spend > 0), out: string[] = [];
  const run = ads.filter((a) => a.state === 'ACTIVE');
  out.push(run.length ? `Running now: ${run.map((a) => `"${a.name}"`).join(', ')}.` : 'No ad is running now, so nobody can see one today.');
  for (const a of run) {
    const m = a.last_30_days, peers = ads.filter((x) => x !== a && x.currency === a.currency && x.last_30_days.wrote_message >= 10 && x.last_30_days.one_message_costs).sort((p, q) => p.last_30_days.one_message_costs - q.last_30_days.one_message_costs), best = peers[0];
    out.push(`"${a.name}": shown ${m.shown} times to ${m.people} people for ${m.spend} ${a.currency}; ${m.wrote_message || 0} wrote${m.one_message_costs ? `, each ${m.one_message_costs} ${a.currency}` : ''}${m.wrote_again ? `, ${m.wrote_again} of them wrote again` : ''}${m.ordered ? `, ${m.ordered} ordered` : ''}.`);
    if (best && m.one_message_costs) {
      const x = r1(m.one_message_costs / best.last_30_days.one_message_costs);
      out.push(x > 1.3 ? `His best ad "${best.name}" got a message for ${best.last_30_days.one_message_costs}: "${a.name}" pays ${x} times as much for each.` : `Its message costs about as much as in his best ad "${best.name}" (${best.last_30_days.one_message_costs}).`);
    }
    const seen = ads.filter((y) => y !== a && y.last_30_days.stopped_percent && y.last_30_days.shown > 1000).sort((p, q) => q.last_30_days.stopped_percent - p.last_30_days.stopped_percent)[0];
    if (m.stopped_percent && seen) out.push(`Of 100 who see "${a.name}" ${Math.round(m.stopped_percent)} stop to watch 3 seconds, ${Math.round(100 - m.stopped_percent)} scroll on; in "${seen.name}" ${Math.round(seen.last_30_days.stopped_percent)} stop.`);
    const spots = Array.isArray(a.shown_to?.where_on_facebook) ? a.shown_to.where_on_facebook.map(String) : null, by: Record<string, { s: number; n: number }> = {};
    for (const x of ads) if (x.currency === a.currency) for (const p of x.by_place_on_facebook || []) { const b = (by[p.who] ||= { s: 0, n: 0 }); b.s += p.spend; b.n += p.messages; }
    const cheap = Object.entries(by).filter(([, v]) => v.n >= 5).map(([who, v]) => ({ who, c: r1(v.s / v.n), n: v.n })).sort((p, q) => p.c - q.c);
    if (cheap.length > 1) out.push(`Cost of one message by place, all his ads together: ${cheap.slice(0, 5).map((c) => `${c.who} ${c.c} (${c.n} messages)`).join(', ')}.`);
    if (spots && !spots.some((s: string) => /reel/i.test(s))) out.push(`"${a.name}" is allowed only in: ${spots.join(', ')}. It is NOT shown in Reels, although it is a video.`);
    const ages = (a.by_age || []).filter((g: any) => g.shown > 100), dear = ages.filter((g: any) => !g.messages && g.spend > 0).reduce((s: number, g: any) => s + g.spend, 0);
    if (dear > m.spend * 0.15) out.push(`Groups that brought no message took ${r1(dear)} ${a.currency}: ${ages.filter((g: any) => !g.messages).slice(0, 4).map((g: any) => g.who).join(', ')}.`);
    const days = (a.day_by_day || []) as any[]; if (days.length > 1) { const d = days[days.length - 1]; out.push(`Last day read (${d.day}): ${d.spend} ${a.currency}, ${d.messages} messages.`); }
  }
  const c = f?.chats_14_days; if (c?.people) out.push(`Chats of 14 days: ${c.people} people wrote, ${c.wrote_more_than_once} wrote more than once, ${c.asked_price} asked the price, ${c.gave_phone_number} gave a number.`);
  for (const s of (f?.shops || []) as any[]) { const p = s.people_from_ads; if (p?.view > 10) out.push(`Shop "${s.shop}", people from ads: ${p.view} came, ${p.product} looked at a product, ${p.cart} put it in the cart, ${p.checkout} began the order, ${p.order} ordered.`); }
  return out;
}

/** '' = fine; else what the answer left out: the running ad pays much more for a message than his best ad, and the answer does not say so */
export function missedGap(sums: string[], answer: string): string {
  const s = sums.find((x) => /pays [\d.]+ times/.test(x)); if (!s) return '';
  const cost = Math.floor(Number(s.match(/got a message for ([\d.]+)/)?.[1] || 0)), t = answer.replace(/[০-৯]/g, (c) => String('০১২৩৪৫৬৭৮৯'.indexOf(c))), name = s.match(/best ad "([^"]+)"/)?.[1] || '-';
  return t.includes(name) || new RegExp(`(^|\\D)(${cost}|${cost + 1})(\\D|$)`).test(t) ? '' : `it does not tell him the biggest gap: ${s} Say this with both amounts and explain why.`;
}
