// 🔒 Dec 19 2026 19:20 (owner OK, mockup password_rule_mockup.png): one password rule everywhere a new password is set —
// at least 8 characters (no upper limit) and at least 2 kinds mixed: A-Z · a-z · 0-9 · symbols. One kind only (e.g. only
// numbers) shows a red Bangla hint saying what to add; a good password shows a green tick. Supabase also has min length 8.
import React from 'react';
import { Check, X } from 'lucide-react';

export function pwKinds(pw: string) {
  return { upper: /[A-Z]/.test(pw), lower: /[a-z]/.test(pw), digit: /[0-9]/.test(pw), symbol: /[^A-Za-z0-9]/.test(pw) };
}
export function pwOk(pw: string): boolean {
  const k = pwKinds(pw);
  return pw.length >= 8 && [k.upper, k.lower, k.digit, k.symbol].filter(Boolean).length >= 2;
}
/** Bangla reason when the password is not allowed yet ('' when it is fine). */
export function pwProblem(pw: string): string {
  const k = pwKinds(pw);
  const n = [k.upper, k.lower, k.digit, k.symbol].filter(Boolean).length;
  if (!pw) return 'পাসওয়ার্ড দিন।';
  if (n < 2) {
    if (k.digit) return 'শুধু সংখ্যা দিয়ে পাসওয়ার্ড হবে না। একটা অক্ষর (A-z) বা চিহ্ন (# @ !) যোগ করুন।';
    if (k.symbol) return 'শুধু চিহ্ন দিয়ে পাসওয়ার্ড হবে না। একটা অক্ষর বা সংখ্যা যোগ করুন।';
    return 'শুধু এক ধরনের অক্ষর দিয়ে পাসওয়ার্ড হবে না। একটা সংখ্যা (0-9), বড় হাতের অক্ষর বা চিহ্ন (# @ !) যোগ করুন।';
  }
  if (pw.length < 8) return 'পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের দিন।';
  return '';
}

/** Small green tick to put inside the password box when the password is fine. */
export const PwTick: React.FC<{ pw: string }> = ({ pw }) =>
  pwOk(pw) ? <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-500 text-white"><Check className="h-3.5 w-3.5" strokeWidth={3} /></span> : null;

/** Checklist + strength bar + red hint under a new-password box. */
export const PasswordRule: React.FC<{ pw: string }> = ({ pw }) => {
  if (!pw) return null;
  const k = pwKinds(pw);
  const n = [k.upper, k.lower, k.digit, k.symbol].filter(Boolean).length;
  const lenOk = pw.length >= 8, mixOk = n >= 2;
  const level = !lenOk || !mixOk ? 1 : n >= 3 && pw.length >= 10 ? 4 : n >= 3 || pw.length >= 12 ? 3 : 2;
  const label = level === 1 ? 'Weak' : level === 4 ? 'Strong' : 'Good';
  const hint = !mixOk ? pwProblem(pw) : '';
  const Row = ({ ok, t }: { ok: boolean; t: string }) => (
    <div className={`flex items-center gap-2 text-[12px] font-semibold ${ok ? 'text-emerald-500' : 'text-rose-500'}`}>
      <span className={`grid h-4 w-4 place-items-center rounded-full text-white ${ok ? 'bg-emerald-500' : 'bg-rose-500'}`}>
        {ok ? <Check className="h-2.5 w-2.5" strokeWidth={3} /> : <X className="h-2.5 w-2.5" strokeWidth={3} />}
      </span>
      {t}
    </div>
  );
  return (
    <div className="space-y-1.5" data-testid="pw-rule">
      {hint && <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-2.5 py-1.5 text-[12.5px] leading-relaxed text-rose-500">⚠ {hint}</p>}
      <div className="flex gap-1">
        {[1, 2, 3, 4].map((i) => (
          <i key={i} className={`h-1.5 flex-1 rounded ${i <= level ? (level === 1 ? 'bg-rose-500' : 'bg-emerald-500') : 'bg-slate-500/25'}`} />
        ))}
      </div>
      <p className={`text-[11.5px] font-bold ${level === 1 ? 'text-rose-500' : 'text-emerald-500'}`}>{label}</p>
      <Row ok={lenOk} t="8 or more characters" />
      <Row ok={mixOk} t="Mix 2 kinds: A-Z · a-z · 0-9 · # @ !" />
    </div>
  );
};
