// LOCKED (owner MD YOUSUF KHAN OK, Dec 8 2026 17:26): the CHECK A CUSTOMER verdict never says SAFE next to fresh trouble.
// The courier success rate gives the first verdict (80%+ SAFE · 50–80% CAREFUL · below 50% RISK). Then:
//   this shop's Order Shield BLOCKED the number in the last 24 h  -> RISK
//   risky attempts in 24 h, or reports from other ROSE shops      -> at least CAREFUL
//   the name typed in the latest attempt differs from the name on past orders -> a "name does not match" line (warning only)
// Used by ShieldLookup.tsx (every admin) and ROSE's check_customer (shopTool.ts). Own file.
export type Recent = { blocked?: number; risky?: number; attempts?: number; last_name?: string | null; reasons?: string[] | null } | null | undefined;
export type Verdict = { tag: 'NEW' | 'SAFE' | 'CAREFUL' | 'RISK'; color: string; text: string; why: string[]; nameMismatch: string | null };

const COL = { NEW: '#64748b', SAFE: '#16a34a', CAREFUL: '#d97706', RISK: '#dc2626' } as const;
const TEXT = {
  NEW: 'নতুন কাস্টমার — আগে কোনো পার্সেলের রেকর্ড নেই। ফোন করে নিশ্চিত হয়ে নিন।',
  SAFE: 'এই কাস্টমার বেশিরভাগ পার্সেল নিয়েছেন — অর্ডার পাঠাতে পারেন।',
  CAREFUL: 'সাবধান — পাঠানোর আগে ফোন করে নিশ্চিত হোন।',
  RISK: 'ঝুঁকি আছে — অগ্রিম ছাড়া পাঠাবেন না।',
} as const;
const RANK = { NEW: 0, SAFE: 0, CAREFUL: 1, RISK: 2 } as const;
const norm = (s: string) => s.toLowerCase().replace(/[^a-zঀ-৿]/g, '');

export function shieldVerdict(delivered: number, total: number, recent: Recent, reports: number, pastName?: string | null): Verdict {
  const rate = total ? Math.round((delivered * 100) / total) : 0;
  let tag: Verdict['tag'] = total < 1 ? 'NEW' : rate >= 80 ? 'SAFE' : rate >= 50 ? 'CAREFUL' : 'RISK';
  let text: string = tag === 'CAREFUL' ? 'মাঝামাঝি রেকর্ড — পাঠানোর আগে ফোন করে নিশ্চিত হোন।' : tag === 'RISK' ? 'অনেক পার্সেল ফেরত দিয়েছেন — অগ্রিম ছাড়া পাঠাবেন না।' : TEXT[tag];
  const why: string[] = [];
  const bump = (to: 'CAREFUL' | 'RISK') => { if (RANK[to] > RANK[tag]) { tag = to; text = TEXT[to]; } };
  const b = Number(recent?.blocked || 0), r = Number(recent?.risky || 0);
  if (b > 0) { why.push(`আজ এই নম্বরের ${b}টা অর্ডার Order Shield আটকেছে`); bump('RISK'); }
  else if (r > 0) { why.push(`আজ এই নম্বরের ${r}টা অর্ডার ঝুঁকিপূর্ণ ধরা পড়েছে`); bump('CAREFUL'); }
  const rs = (recent?.reasons || []).filter(Boolean).slice(0, 2);
  if ((b > 0 || r > 0) && rs.length) why.push(`কারণ: ${rs.join(' · ')}`);
  if (reports > 0) { why.push(`অন্য ROSE দোকানে ${reports}টা রিপোর্ট`); bump('CAREFUL'); }
  const last = String(recent?.last_name || '').trim();
  const past = String(pastName || '').trim();
  const a = norm(last), z = norm(past);
  const nameMismatch = a && z && !a.includes(z) && !z.includes(a) ? `নাম মেলে না: ${past} / ${last}` : null;
  return { tag, color: COL[tag], text, why, nameMismatch };
}
