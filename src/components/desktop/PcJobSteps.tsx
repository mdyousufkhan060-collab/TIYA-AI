/**
 * PC › 02.2 LIVE WORK › THIS JOB — LOCKED (owner MD YOUSUF KHAN, Dec 8 2026, rose_four_free_features_mockup).
 * The steps of the job ROSE is doing now, as a checklist: ✓ done · ⏳ working · ✕ failed, in plain Bangla, with "2/3".
 * A job = the steps sent close together (less than 2 minutes apart). Own file; PcControl.tsx shows it above all steps.
 */
import React from 'react';

type Cmd = { id: string; type: string; status: string; result_text: string | null; created_at: string };

const NAME: Record<string, string> = {
  open_app: 'অ্যাপ খোলা', focus_app: 'অ্যাপ সামনে আনা', window: 'উইন্ডো ঠিক করা', open_url: 'লিংক খোলা', navigate: 'পাতা খোলা',
  type_into: 'লেখা', type_text: 'লেখা', key: 'কী চাপা', click: 'ক্লিক', scroll: 'স্ক্রল', read_screen: 'স্ক্রিন দেখা', screenshot: 'স্ক্রিনশট',
  set_clipboard: 'কপি করা', get_clipboard: 'কপি পড়া', volume: 'আওয়াজ', media: 'গান/ভিডিও', open_folder: 'ফোল্ডার খোলা', open_path: 'ফাইল খোলা',
  find_folder: 'ফোল্ডার খোঁজা', list_folder: 'ফাইলের তালিকা', make_folder: 'ফোল্ডার বানানো', write_file: 'ফাইল লেখা', print_file: 'প্রিন্ট',
  install_app: 'অ্যাপ ইনস্টল', lock_pc: 'পিসি লক', sleep_pc: 'স্লিপ', restart: 'রিস্টার্ট', shutdown: 'বন্ধ করা',
};

export const PcJobSteps: React.FC<{ cmds: Cmd[] }> = ({ cmds }) => {
  // cmds come new-first; the current job = newest steps until a gap of 2+ minutes, shown oldest-first
  const job: Cmd[] = [];
  for (let i = 0; i < cmds.length; i++) {
    if (i > 0 && new Date(cmds[i - 1].created_at).getTime() - new Date(cmds[i].created_at).getTime() > 120000) break;
    job.push(cmds[i]);
  }
  if (!job.length || Date.now() - new Date(job[0].created_at).getTime() > 30 * 60000) return null;
  const steps = job.slice(0, 30).reverse();
  const done = steps.filter((c) => c.status === 'done').length;
  return (
    <div className="mt-3 rounded-xl border border-white/10 bg-white/5 p-3" data-testid="pc-job-steps">
      <div className="mb-1.5 flex items-center justify-between">
        <p className="text-[12px] font-extrabold tracking-[0.12em] text-slate-300">THIS JOB</p>
        <p className="text-[12px] font-bold text-slate-300">{done}/{steps.length}</p>
      </div>
      <div className="space-y-1">
        {steps.map((c) => {
          const ok = c.status === 'done', bad = c.status === 'failed' || c.status === 'expired';
          return (
            <div key={c.id} className="flex items-center gap-2 text-[13px]">
              <span className={`w-5 shrink-0 text-center font-bold ${ok ? 'text-emerald-400' : bad ? 'text-red-400' : 'text-amber-300'}`}>{ok ? '✓' : bad ? '✕' : '⏳'}</span>
              <span className="shrink-0 text-white">{NAME[c.type] || c.type}</span>
              {c.result_text && <span className="min-w-0 truncate text-slate-400">· {c.result_text}</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
};
