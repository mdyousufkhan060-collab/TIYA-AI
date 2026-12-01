/**
 * PLAN TAG (Dec 1 2026 12:48 PM: the 02 PLAN & PAYMENT bar showed only "F" because the tag was too long) — own file.
 * LOCKED. A short tag so the bar's name always shows: TRIAL · 9 DAYS LEFT → "TRIAL · 9 DAYS", other plans "PRO · 12/01".
 */
const SHORT: Record<string, string> = { trial: 'TRIAL', starter: 'STARTER', pro: 'PRO', business: 'BUSINESS' };

export function planTag(plan: string, endsAt: string): string {
  const name = SHORT[plan] || String(plan).toUpperCase();
  const end = new Date(endsAt);
  const days = Math.ceil((end.getTime() - Date.now()) / 86400000);
  if (days <= 0) return `${name} · ENDED`;
  if (days <= 31) return `${name} · ${days} ${days === 1 ? 'DAY' : 'DAYS'}`;
  return `${name} · ${end.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit' })}`;
}
