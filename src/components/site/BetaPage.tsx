/**
 * LOCKED (owner MD YOUSUF KHAN, Nov 30 2026 — approved Beta-mockup): myrosebd.com/beta — download the ROSE Android APK
 * (version / link from Admin › BETA & UPDATE), install steps in Bangla, tester group and problem report.
 * Its own file, so nothing else changes it.
 */
import React, { useEffect, useState } from 'react';
import { BetaInfo, loadBeta, openApk } from '../beta/BetaShared';
import { RoseLogo } from '../brand/RoseLogo';
import { AppCount, countApp } from './AppCount';

export const BetaPage: React.FC = () => {
  const [b, setB] = useState<BetaInfo | null>(null);
  useEffect(() => { void loadBeta().then(setB); document.title = 'ROSE BETA · Android'; }, []);
  return (
    <div className="min-h-screen bg-[#05070d] text-slate-100">
      <header className="flex items-center gap-3 border-b border-white/10 px-5 py-3">
        <a href="/" className="flex items-center gap-2"><RoseLogo size={32} /><b className="tracking-[0.3em]">ROSE</b></a>
        <span className="ml-auto text-[11px] font-bold tracking-[0.2em] text-pink-300">BETA</span>
      </header>
      {/* Dec 2 2026 15:19 (owner OK): ROSE's own picture on top of the APK page */}
      <div className="flex justify-center bg-gradient-to-b from-pink-800 to-[#05070d] pb-2 pt-8">
        <img src="/tiya-home.jpg?v=4" alt="ROSE" className="h-44 w-44 rounded-full border-4 border-pink-400 object-cover object-top shadow-[0_0_40px_-6px_#f472b6] sm:h-56 sm:w-56" />
      </div>
      <main className="mx-auto max-w-xl px-5 pb-10 pt-4">
        <p className="text-xs font-bold tracking-[0.3em] text-pink-300">ROSE BETA · ANDROID</p>
        <h1 className="mt-2 text-3xl font-extrabold">ফোনে ROSE চালিয়ে দেখুন</h1>
        <p className="mt-2 text-sm text-slate-400">{b?.version ? `Version ${b.version}` : 'নতুন সংস্করণ শিগগির আসছে'}</p>
        {b?.apk ? (
          <button type="button" onClick={() => { countApp('beta'); openApk(b.apk); }} className="mt-6 h-14 w-full rounded-lg bg-pink-700 text-sm font-extrabold tracking-[0.14em] text-white">DOWNLOAD ROSE APK</button>
        ) : (
          <p className="mt-6 rounded-lg border border-white/10 p-4 text-sm text-slate-300">APK এখনো দেওয়া হয়নি। একটু পরে আবার দেখুন।</p>
        )}
        <AppCount />
        {/* Dec 2 2026 (owner OK): the 2-minute guide video in ROSE's own voice */}
        <a href="/guide/apk.html" className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-pink-400/60 text-sm font-extrabold tracking-[0.12em] text-pink-200">▶ HOW TO INSTALL · 2 MIN VIDEO</a>
        {b?.notes && <p className="mt-4 whitespace-pre-line rounded-lg border border-white/10 p-3 text-[13px] text-slate-300"><b className="text-cyan-300">WHAT&apos;S NEW</b><br />{b.notes}</p>}
        <ol className="mt-6 list-decimal space-y-2 pl-5 text-[14px] text-slate-200">
          <li><b>DOWNLOAD ROSE APK</b> চাপুন, ফাইলটা নামতে দিন।</li>
          <li>ফাইলটা খুলুন। ফোন জিজ্ঞেস করলে <b>Unknown apps / এই উৎস থেকে Install</b> — Allow দিন।</li>
          <li><b>Install</b> চাপুন, তারপর ROSE খুলে Google দিয়ে লগইন করুন।</li>
          <li>নতুন সংস্করণ এলে ROSE নিজেই জানাবে (Settings › APP UPDATE)।</li>
        </ol>
        {/* Dec 2 2026 19:08 (owner OK): what to do when the phone says "App not installed" */}
        <div className="mt-5 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-[13px] text-rose-100">
          <b className="text-rose-300">&quot;App not installed&quot; দেখালে:</b>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            <li>ফোনে আগের ROSE থাকলে আগে সেটা <b>Uninstall</b> করুন, তারপর নতুনটা Install করুন।</li>
            <li>ফাইল পুরো নামেনি হলে আবার <b>DOWNLOAD ROSE APK</b> চাপুন।</li>
            <li>ফোনে অন্তত ৫০০ MB জায়গা খালি রাখুন।</li>
            <li>Play Protect আটকালে <b>Install anyway</b> চাপুন।</li>
            <li>ROSE চলে Android 7 বা তার উপরের ফোনে।</li>
          </ul>
        </div>
        <p className="mt-5 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-[13px] text-amber-200">⚠️ এটা পরীক্ষামূলক সংস্করণ — কিছু জিনিস ঠিকমতো না-ও চলতে পারে। সমস্যা হলে ROSE › Settings › HELP & FEEDBACK › REPORT A PROBLEM থেকে জানান।</p>
        {b?.group && (
          <a href={b.group} className="mt-5 flex h-12 w-full items-center justify-center rounded-lg bg-blue-600 text-sm font-extrabold tracking-[0.12em] text-white">JOIN TESTER GROUP (MESSENGER)</a>
        )}
      </main>
    </div>
  );
};
