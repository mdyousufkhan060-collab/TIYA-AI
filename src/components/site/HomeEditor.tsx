/**
 * 🔒 Dec 24 2026 (owner OK on Homepage-editor-demo.png): the free VIDEO EDITOR on the homepage, under TWO POWERS. The banner inside
 * the front phone is the Editor's own first banner (main admin › myrosebd.com site › Editor banners), so it changes by itself
 * when he changes it there. Buttons: INSTALL APP → /editor, OPEN EDITOR → /edit/. Own file; HomeV2.tsx places it.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

type B = { on?: boolean; phone?: string; pc?: string };
const FIRST = '/edit/video/home-1.jpg';
const M = '/edit/img/models/';
/** only our own pictures: this site, *.myrosebd.com or our storage */
function safe(u?: string): string {
  try {
    const x = new URL(String(u || ''), window.location.origin);
    return u && x.protocol.startsWith('http') && (x.origin === window.location.origin || /(^|\.)myrosebd\.com$/.test(x.hostname) || x.hostname === 'ukgwipazzjstjkdfaozg.supabase.co') ? x.href : '';
  } catch { return ''; }
}

const Tool: React.FC<{ t: string; src: string; k?: 'cap' | 'cut' | 'fil' }> = ({ t, src, k }) => (
  <div>
    <span className="relative block aspect-[1/1.12] overflow-hidden bg-[#1a1a1e]" style={k === 'cut' ? { background: '#fff repeating-conic-gradient(#d4d7de 0 25%,#fff 0 50%) 0 0/16px 16px' } : undefined}>
      <img src={M + src} alt="" loading="lazy" className={`h-full w-full ${k === 'cut' ? 'object-contain object-bottom' : 'object-cover object-top'}`} />
      {k === 'cap' && <em className="absolute bottom-[10%] left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#0b0b0d] px-2 py-0.5 text-[11px] font-bold not-italic text-yellow-400 md:text-[13px]">আজকের অফার</em>}
      {k === 'fil' && <i className="absolute inset-y-0 left-1/2 right-0 border-l-2 border-white" style={{ backdropFilter: 'grayscale(1) contrast(1.2)' }} />}
    </span>
    <b className="mt-1.5 block text-[13px] font-semibold text-slate-200">{t}</b>
  </div>
);

export const HomeEditor: React.FC = () => {
  const [banner, setBanner] = useState(FIRST);
  useEffect(() => {
    let on = true;
    void supabase.from('site_settings').select('value').eq('key', 'editor_banners').maybeSingle().then(({ data }) => {
      const l = (data as { value?: B[] } | null)?.value;
      const u = Array.isArray(l) ? l.filter((b) => b && b.on !== false).map((b) => safe(b.phone) || safe(b.pc)).find(Boolean) : '';
      if (on && u) setBanner(u);
    }, () => undefined);
    return () => { on = false; };
  }, []);
  const phone = 'absolute w-[182px] overflow-hidden border-[7px] border-[#1c1c20] bg-white shadow-[0_30px_70px_#000] md:w-[250px]';
  return (
    <section id="editor" className="border-t border-white/[0.06] py-16 md:py-24" data-testid="home-editor">
      <div className="mx-auto grid max-w-[1200px] items-center gap-10 px-5 md:gap-[60px] md:px-10 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="text-xs font-bold tracking-[0.3em] text-pink-300">VIDEO EDITOR</p>
          <h2 className="mt-2 text-[34px] font-extrabold leading-[1.25] md:text-[48px]">ফ্রি ভিডিও এডিটর</h2>
          <p className="mt-3 text-[17px] leading-relaxed text-slate-300">ফোনেই কাটুন, লেখা আর গান বসান, HD-তে সেভ করুন। লগইন লাগে না।</p>
          <div className="my-6 grid grid-cols-4 gap-2.5">
            <Tool t="Captions" src="w-day.jpg" k="cap" /><Tool t="Background" src="w-cut.png" k="cut" /><Tool t="Filters" src="m-studio.jpg" k="fil" /><Tool t="Effects" src="m-night.jpg" />
          </div>
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <a href="/editor" className="inline-flex h-[50px] items-center justify-center bg-rose-600 px-7 text-[15px] font-bold text-white" data-testid="home-editor-install">⬇ INSTALL APP</a>
            <a href="/edit/" className="inline-flex h-[50px] items-center justify-center border border-white/30 px-7 text-[15px] font-bold text-white">OPEN EDITOR</a>
          </div>
          <p className="mt-3 text-[13.5px] text-slate-400">Android · iPhone · Windows</p>
        </div>
        <div className="relative -order-1 mx-auto h-[410px] w-full max-w-[350px] md:h-[550px] md:max-w-[480px] lg:order-none" aria-hidden="true">
          <div className={`${phone} left-0 top-[26px] -rotate-[5deg]`}>
            <img src={banner} alt="" loading="lazy" onError={() => setBanner(FIRST)} className="absolute inset-x-0 top-0 aspect-square w-full object-cover object-top" />
            <img src="/editor/shots/home.webp" alt="" loading="lazy" width={624} height={1280} className="relative block h-auto w-full" />
          </div>
          <div className={`${phone} right-0 top-0 z-[2] rotate-[4deg]`}><img src="/editor/shots/edit.webp" alt="" loading="lazy" width={624} height={1280} className="block h-auto w-full" /></div>
        </div>
      </div>
    </section>
  );
};
