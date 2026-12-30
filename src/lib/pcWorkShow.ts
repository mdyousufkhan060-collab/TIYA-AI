/**
 * 🔒 HE SEES THAT ROSE HAS THE SCREEN (owner MD YOUSUF KHAN, Dec 30 2026 18:19: "উইন্ডোজ অ্যাক্সেস নেওয়ার সময় পুরো উইন্ডোজ জুড়েই রোজ অ্যাক্সেস লেখা আসবে"). The coloured frame of Dec 22 came only when the
 * mouse moved, so for a Word or Excel job, an app or a file it never showed. withPcWork = a typed job shows it too; officeStep = "Word-এ লিখছি…" stands there while she writes. Own file.
 */
import { pcWorkActive, pcWorkEnd, pcWorkStart } from './pcWorkBar';
import { watchPc, workBegin, workEnd } from './workNow';

export async function officeStep<T extends { ok?: boolean }>(app: string, f: () => Promise<T>): Promise<T> {
  const end = watchPc('office', { app }); let r: T | null = null;
  try { r = await f(); return r; } finally { end({ status: r?.ok ? 'done' : 'failed' }); }
}
export async function withPcWork<T extends { ok?: boolean }>(task: string, app: string, f: () => Promise<T>): Promise<T> {
  if (pcWorkActive()) return officeStep(app, f);
  pcWorkStart(task); workBegin('PC'); let r: T | null = null;
  try { r = await officeStep(app, f); return r; } finally { workEnd('PC', r); pcWorkEnd(); }
}
