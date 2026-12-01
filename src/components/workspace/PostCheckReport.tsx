/**
 * POST CHECK report (SOCIAL POST → CHECK POST) — LOCKED (Dec 1 2026)
 * Score ring, ZAYAN / MIRA / ARIN cards, ROSE SUMMARY, FIX TEXT WITH MIRA, SAVE REPORT.
 * Change only when MD YOUSUF KHAN asks.
 */
import React, { useState } from 'react';
import { AlertCircle, Check, Copy, Loader2, Save, Sparkles, X } from 'lucide-react';
import type { CheckPart, PostCheck } from '../../lib/postCheck';
import { saveCheck } from '../../lib/postCheck';

const PEOPLE: Array<{ key: 'zayan' | 'mira' | 'arin'; name: string; role: string; color: string; photo: string }> = [
  { key: 'zayan', name: 'ZAYAN', role: 'VIDEO', color: '#FBBF24', photo: '/agents/zayan.png' },
  { key: 'mira', name: 'MIRA', role: 'TITLE & CAPTION', color: '#2DD4BF', photo: '/agents/mira.png' },
  { key: 'arin', name: 'ARIN', role: 'AD POTENTIAL', color: '#60A5FA', photo: '/agents/arin.png' },
];

const ringColor = (s: number) => (s >= 80 ? '#34D399' : s >= 60 ? '#FBBF24' : '#F87171');

const Card: React.FC<{ p: (typeof PEOPLE)[number]; part: CheckPart }> = ({ p, part }) => {
  const [img, setImg] = useState(true);
  return (
    <div className="rounded-2xl border bg-white/[0.03] p-3.5" style={{ borderColor: `${p.color}88` }}>
      <div className="flex items-center gap-3">
        {img ? (
          <img src={p.photo} alt="" onError={() => setImg(false)} className="h-11 w-11 shrink-0 rounded-full object-cover" style={{ boxShadow: `0 0 0 2px ${p.color}` }} />
        ) : (
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg font-black text-black" style={{ background: p.color }}>
            {p.name[0]}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-black tracking-wide" style={{ color: p.color }}>{p.name}</p>
          <p className="text-[11px] font-semibold text-slate-400">{p.role}</p>
        </div>
        <span className="rounded-lg border px-3 py-1 text-base font-black text-white" style={{ borderColor: p.color }}>{part.score}</span>
      </div>
      <ul className="mt-3 space-y-2">
        {part.items.map((i, n) => (
          <li key={n} className="flex gap-2.5 text-[13.5px] leading-snug text-slate-100">
            {i.t === 'ok' ? (
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            ) : i.t === 'fix' ? (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
            ) : (
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400 mx-[5px]" />
            )}
            <span>{i.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

/** first-day numbers of a Facebook Page post (fb-webhook, 24 h after posting) */
export type PostStats = {
  likes: number;
  comments: number;
  shares: number;
  views: number | null;
  compare?: string;
  idea?: { title: string; body: string; script: string } | null;
};

const short = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}K` : String(n));

export const PostCheckReport: React.FC<{
  report: PostCheck;
  onClose: () => void;
  /** SOCIAL POST: MIRA rewrites the texts */
  onFix?: () => Promise<void>;
  /** PAGE INBOX (auto check): title line, MIRA's ready caption, and the 24-hour numbers */
  title?: string;
  fixedCaption?: string;
  stats?: PostStats | null;
}> = ({ report, onClose, onFix, title, fixedCaption, stats }) => {
  const [fixing, setFixing] = useState(false);
  const [showCap, setShowCap] = useState(false);
  const [note, setNote] = useState('');
  const c = ringColor(report.score);
  const R = 52;
  const L = 2 * Math.PI * R;
  const when = new Date(report.at).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true });

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-black/75 p-3 sm:p-6" onClick={onClose}>
      <div
        className="w-full max-w-xl space-y-3 rounded-3xl border-2 border-pink-400/70 bg-[#0f1219] p-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <p className="text-lg font-black tracking-wide text-pink-200">{title || 'POST CHECK'}</p>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-1.5 text-slate-400 hover:bg-white/10">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex items-center gap-4">
          <svg viewBox="0 0 128 128" className="h-28 w-28 shrink-0">
            <circle cx="64" cy="64" r={R} fill="none" stroke="#2d3440" strokeWidth="11" />
            <circle
              cx="64" cy="64" r={R} fill="none" stroke={c} strokeWidth="11" strokeLinecap="round"
              strokeDasharray={`${(L * report.score) / 100} ${L}`} transform="rotate(-90 64 64)"
            />
            <text x="64" y="66" textAnchor="middle" fill="#fff" fontSize="34" fontWeight="900">{report.score}</text>
            <text x="64" y="88" textAnchor="middle" fill="#94a3b8" fontSize="12">/ 100</text>
          </svg>
          <div className="min-w-0">
            <p className="text-[15px] font-black" style={{ color: c }}>{report.verdict}</p>
            <p className="mt-1 text-[13.5px] leading-snug text-slate-100">{report.line}</p>
            <p className="mt-1.5 text-[11px] text-slate-500">Checked: {when}</p>
          </div>
        </div>

        {PEOPLE.map((p) => (
          <Card key={p.key} p={p} part={report[p.key]} />
        ))}

        <div className="rounded-2xl border border-pink-400/60 bg-pink-500/10 p-3.5">
          <p className="text-sm font-black tracking-wide text-pink-200">ROSE SUMMARY</p>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-100">{report.summary}</p>
        </div>

        {fixedCaption !== undefined && (
          <div className="rounded-2xl border border-sky-400/60 bg-sky-500/10 p-3.5">
            <p className="text-sm font-black tracking-wide text-sky-200">AFTER 24 HOURS</p>
            {stats ? (
              <>
                <div className="mt-2 grid grid-cols-4 text-center">
                  {([
                    [stats.views, 'VIEWS'],
                    [stats.likes, 'LIKES'],
                    [stats.comments, 'COMMENTS'],
                    [stats.shares, 'SHARES'],
                  ] as Array<[number | null, string]>).map(([v, l]) => (
                    <div key={l}>
                      <b className="block text-xl text-white">{v === null ? '—' : short(v)}</b>
                      <span className="text-[10.5px] text-slate-400">{l}</span>
                    </div>
                  ))}
                </div>
                {stats.compare && <p className="mt-2 text-[13px] leading-snug text-slate-100">{stats.compare}</p>}
                {stats.views === null && <p className="mt-1 text-[11px] text-slate-500">Views come after Meta gives ROSE the insights permission.</p>}
              </>
            ) : (
              <p className="mt-1 text-[12.5px] text-slate-300">২৪ ঘণ্টা পরে ROSE নিজেই ভিউ, লাইক, কমেন্ট আর শেয়ার এখানে যোগ করবে।</p>
            )}
          </div>
        )}

        {stats?.idea && (
          <div className="rounded-2xl border border-pink-400/60 bg-pink-500/10 p-3.5">
            <p className="flex items-center gap-2 text-sm font-black tracking-wide text-pink-200">
              <img src="/agents/naira.png" alt="" className="h-6 w-6 rounded-full object-cover" /> NAIRA · NEXT VIDEO IDEA
            </p>
            <p className="mt-1.5 text-[13.5px] font-bold text-white">{stats.idea.title}</p>
            {stats.idea.body && <p className="mt-1 text-[13px] leading-snug text-slate-100">{stats.idea.body}</p>}
            {stats.idea.script && <p className="mt-2 whitespace-pre-wrap rounded-lg bg-black/30 p-2.5 text-[12.5px] leading-relaxed text-slate-200">{stats.idea.script}</p>}
            <p className="mt-1.5 text-[11px] text-slate-400">Saved to TEAM IDEAS (YES / LATER / NO).</p>
          </div>
        )}

        {showCap && fixedCaption && (
          <div className="rounded-2xl border border-teal-400/60 bg-teal-500/10 p-3.5">
            <p className="text-sm font-black tracking-wide text-teal-200">MIRA · READY CAPTION</p>
            <p className="mt-1.5 whitespace-pre-wrap text-[13.5px] leading-relaxed text-slate-100">{fixedCaption}</p>
            <button
              type="button"
              onClick={() => void navigator.clipboard?.writeText(fixedCaption).then(() => setNote('Copied. Paste it on Facebook: Edit post.'))}
              className="mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-teal-600 text-[12px] font-bold text-white"
            >
              <Copy className="h-4 w-4" /> COPY
            </button>
          </div>
        )}

        {note && <p className="rounded-lg bg-white/[0.05] p-2 text-[12px] text-teal-200">{note}</p>}

        {fixedCaption !== undefined ? (
          fixedCaption && !showCap ? (
            <button
              type="button"
              onClick={() => setShowCap(true)}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-teal-600 text-[12px] font-bold text-white"
            >
              <Sparkles className="h-4 w-4" /> FIX CAPTION WITH MIRA
            </button>
          ) : null
        ) : (

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={fixing}
            onClick={async () => {
              setFixing(true);
              setNote('');
              try {
                await onFix?.();
                setNote('MIRA fixed the texts. Check them once, then tap POST.');
              } catch (e: any) {
                setNote(String(e?.message || e));
              } finally {
                setFixing(false);
              }
            }}
            className="flex h-12 items-center justify-center gap-2 rounded-xl bg-teal-600 text-[12px] font-bold text-white disabled:opacity-60"
          >
            {fixing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {fixing ? 'MIRA IS WRITING…' : 'FIX TEXT WITH MIRA'}
          </button>
          <button
            type="button"
            onClick={() => {
              saveCheck(report);
              setNote('Report saved.');
            }}
            className="flex h-12 items-center justify-center gap-2 rounded-xl border border-pink-400/70 text-[12px] font-bold text-pink-200"
          >
            <Save className="h-4 w-4" /> SAVE REPORT
          </button>
        </div>
        )}
      </div>
    </div>
  );
};
