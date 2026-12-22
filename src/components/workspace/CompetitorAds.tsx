/**
 * 🔒 Dec 22 2026 (owner OK on mockup "07 COMPETITOR ADS · ARIN"). Own file, shown at the bottom of MetaAdsBox, so it is the
 * same in ROSE › FACEBOOK · ADS, the shop admin's TRACKING & PIXELS and main admin › Ads › Campaigns.
 * SEE ADS = Meta's public Ad Library, Bangladesh, active ads · MY PAGE ADS = own page's ads (my_fb_pages, names only) ·
 * GET IDEAS = MIRA writes 3 new ad lines and ZAYAN 1 short video idea from an ad the user liked (never a copy),
 * on the user's own key (thinkLong). Nothing is posted or spent.
 */
import React, { useState } from 'react';
import { adLibraryUrl, myPages, pageAdsUrl } from '../../lib/adLibrary';
import { openOutside } from '../../lib/openOutside';
import { thinkLong } from '../../lib/longThink';

type Ideas = { lines: string[]; video: string };

export const CompetitorAds: React.FC<{ input: string; btn: string }> = ({ input, btn }) => {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [ad, setAd] = useState('');
  const [ideas, setIdeas] = useState<Ideas | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const ghost = 'flex-1 border border-current/20 px-2 py-2 text-[11px] font-bold tracking-wider opacity-90';

  const see = () => {
    if (!q.trim()) { setMsg('Write a product first (e.g. hoodie).'); return; }
    setMsg(''); openOutside(adLibraryUrl(q));
  };
  const mine = async () => {
    setMsg('');
    const p = await myPages();
    if (!p.length) { setMsg('Connect your Facebook page first (CONNECT ADS above).'); return; }
    openOutside(pageAdsUrl(p[0].page_id));
    if (p.length > 1) setMsg(`Opened ${p[0].name}. Other pages: ${p.slice(1).map((x) => x.name).join(', ')}`);
  };
  const think = async () => {
    if (ad.trim().length < 8) { setMsg('Paste the ad text you liked first.'); return; }
    setBusy(true); setMsg(''); setIdeas(null);
    const sys = 'You are ROSE\'s team for a Bangladeshi shop. MIRA writes ad text, ZAYAN plans short videos. From an ad the shop owner liked, learn WHY it works (hook, offer, feeling) and make NEW ideas for the owner\'s own shop. Never copy its words, brand, prices or claims; never invent a price or a discount — write [দাম] where a price goes. Bengali. Return ONLY JSON {"lines":["3 short ad first lines, each different"],"video":"one 8-10 second video idea: what is shown, second by second, and the text on screen"}';
    const t = await thinkLong(sys, `AD THEY LIKED:\n${ad.slice(0, 1500)}\nTHEIR PRODUCT: ${q || 'same kind of product'}`, 1200, (s) => /"lines"/.test(s)).catch(() => '');
    setBusy(false);
    try {
      const j = JSON.parse(String(t).replace(/^```(json)?|```$/g, '').trim());
      setIdeas({ lines: (j.lines || []).slice(0, 3).map(String), video: String(j.video || '') });
    } catch { setMsg('No answer now. Check your Gemini key in Settings › CONNECTIONS, then try again.'); }
  };

  return (
    <div data-testid="competitor-ads" className="space-y-1.5 border-t border-current/10 pt-2">
      <p className="text-[11px] font-bold tracking-wider text-teal-500">COMPETITOR ADS · ARIN</p>
      <p className="text-[10.5px] opacity-70">See ads running in Bangladesh now. Ads running 30+ days usually sell.</p>
      <div className="flex gap-1.5">
        <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && see()} placeholder="hoodie, trouser, cake…" className={input + ' min-w-0 flex-1'} />
        <button type="button" onClick={see} className={btn}>SEE ADS</button>
      </div>
      <div className="flex gap-1.5">
        <button type="button" onClick={() => void mine()} className={ghost}>MY PAGE ADS</button>
        <button type="button" onClick={() => setOpen((o) => !o)} className={ghost}>GET IDEAS</button>
      </div>
      {open && (
        <div className="space-y-1.5 border border-current/15 p-2">
          <p className="text-[10.5px] opacity-70">Paste the text (or link and text) of an ad you liked.</p>
          <textarea value={ad} onChange={(e) => setAd(e.target.value)} rows={3} className={input + ' w-full'} />
          <button type="button" disabled={busy} onClick={() => void think()} className={btn + ' w-full'}>{busy ? 'MIRA & ZAYAN ARE THINKING…' : 'GET IDEAS'}</button>
          {ideas && (
            <div className="space-y-1 text-[11.5px]">
              <p className="text-[10.5px] font-bold text-teal-500">MIRA · NEW AD LINES</p>
              {ideas.lines.map((l, i) => <p key={i} className="select-text">{i + 1}. {l}</p>)}
              {ideas.video && <><p className="pt-1 text-[10.5px] font-bold text-teal-500">ZAYAN · VIDEO IDEA</p><p className="select-text whitespace-pre-line">{ideas.video}</p></>}
            </div>
          )}
        </div>
      )}
      {msg && <p className="text-[11px] text-amber-500">{msg}</p>}
    </div>
  );
};
