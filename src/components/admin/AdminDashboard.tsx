/**
 * 🔒 MAIN ADMIN › DASHBOARD (owner MD YOUSUF KHAN OK, Dec 17 2026 19:52, approved Dashboard-demo.html). Own file.
 * Everything in one place, tap to see more: visitors of myrosebd.com + all shops (admin_dash, admin only), where they come
 * from (Facebook / Google / YouTube / TikTok / direct, ads separate), daily bars, what they did (funnel), live feed,
 * devices, places (foreign = "বিদেশ", mostly bots), top shops and pages, videos (connect later: YouTube key, Meta, TikTok),
 * ROSE's analysis in Bangla (worked out from these numbers, no AI cost) and the old business dashboard (AdminHome) inside
 * "ব্যবসা". Refreshes by itself every 30 s.
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminHome } from './AdminHome';
import { supabase } from '../../lib/supabase';

type Dash = {
  days: number; visitors: number; today: number; yesterday: number; now: number;
  sources: { s: string; v: number; ad: number }[]; daily: { d: string; v: number }[]; hourly: { h: number; v: number }[];
  funnel: { visit: number; product: number; cart: number; checkout: number; order: number; shop_open: number; wa: number; start: number };
  devices: { d: string; v: number }[]; cities: { c: string; v: number }[]; shops: { name: string; v: number; o: number }[];
  pages: { p: string; v: number }[];
  live: { ev: string; src: string; dev: string; city: string | null; w: string; shop: string | null; at: string }[];
};
const bn = (n: number | string) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);
const nf = (n: number) => bn(Math.round(n || 0).toLocaleString('en-IN'));
const SRC: Record<string, [string, string]> = {
  facebook: ['Facebook', '#1877f2'], direct: ['সরাসরি', '#64748b'], google: ['Google', '#16a34a'], youtube: ['YouTube', '#ff0000'],
  tiktok: ['TikTok', '#111827'], instagram: ['Instagram', '#d946ef'], whatsapp: ['WhatsApp', '#22c55e'], other: ['অন্য', '#a3a3a3'],
};
const srcName = (s: string) => SRC[s]?.[0] || s;
const srcColor = (s: string) => SRC[s]?.[1] || '#94a3b8';
const SRC_INFO: Record<string, string> = {
  facebook: 'ফেসবুক পেজের পোস্ট, রিল আর অ্যাড থেকে এসেছে।', direct: 'লিংক কপি করে, WhatsApp থেকে বা নাম টাইপ করে এসেছে।',
  google: 'Google-এ খুঁজে এসেছে। জেলার পাতা আর ব্লগ উঠলে এটা বাড়বে।', youtube: 'YouTube ভিডিওর লিংক থেকে এসেছে।', tiktok: 'TikTok থেকে এসেছে।',
};
const EV: Record<string, [string, string]> = {
  view: ['👀', 'দেখছে'], product: ['🛍', 'পণ্য দেখছে'], cart: ['🛒', 'কার্টে রাখল'], checkout: ['📝', 'অর্ডার ফর্মে'], order: ['✅', 'অর্ডার দিল'],
  shop_open: ['🏪', 'ডিজাইন খুলল'], wa: ['💬', 'WhatsApp-এ চাপ'], start: ['🚀', 'ফ্রি শুরু করল'], login: ['🔑', 'লগইন করল'],
};
const RANGES: [string, number][] = [['আজ', 0], ['৭ দিন', 7], ['৩০ দিন', 30], ['১ বছর', 365]];
const clock = (iso: string) => { const d = new Date(iso); return `${bn(d.getHours())}:${bn(String(d.getMinutes()).padStart(2, '0'))}`; };
const dayLabel = (d: string) => bn(new Date(d + 'T00:00:00').getDate());

const CSS = `
.adash{color:#0f172a;font-family:'Hind Siliguri',system-ui,sans-serif;font-size:14px}
.adash button{font-family:inherit;cursor:pointer}
.adash .rng{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px}.adash .rng button{border:1px solid #d6d9e4;background:#fff;border-radius:20px;padding:7px 14px;font-weight:700;font-size:12.5px;color:#334155;white-space:nowrap}
.adash .rng button.on{background:#0f172a;color:#fff;border-color:#0f172a}
.adash .live{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;color:#059669;background:#ecfdf5;padding:5px 10px;border-radius:20px;margin-left:auto}
.adash .dot{width:8px;height:8px;border-radius:50%;background:#10b981;animation:adp 1.4s infinite}@keyframes adp{0%{box-shadow:0 0 0 0 #10b98199}100%{box-shadow:0 0 0 9px #10b98100}}
.adash .hero{margin-top:10px;border-radius:20px;padding:16px;color:#fff;background:radial-gradient(120% 140% at 0% 0%,#fb7185 0%,#be185d 45%,#4c0519 100%);text-align:left;width:100%;border:0;position:relative;overflow:hidden}
.adash .hero p{font-size:12px;opacity:.85;font-weight:600}.adash .hero h1{font-size:40px;line-height:1.1;margin:2px 0;font-weight:700}.adash .hero small{font-size:12.5px;opacity:.9}
.adash .spark{display:flex;align-items:flex-end;gap:4px;height:46px;margin-top:10px}.adash .spark i{flex:1;background:rgba(255,255,255,.55);border-radius:4px 4px 0 0;min-height:3px}
.adash .kp{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-top:10px}.adash .kp .k:last-child{grid-column:span 2}
.adash .k{background:#fff;border:1px solid #e8eaf2;border-radius:16px;padding:12px;text-align:left;transition:.15s}.adash .k:active{transform:scale(.97)}
.adash .k .ic{width:30px;height:30px;border-radius:10px;display:grid;place-items:center;font-size:15px;margin-bottom:6px}
.adash .k p{font-size:11.5px;color:#64748b;font-weight:700}.adash .k b{display:block;font-size:24px;margin-top:1px}.adash .k span{font-size:11px;font-weight:700}
.adash .up{color:#059669}.adash .dn{color:#e11d48}
.adash .card{background:#fff;border:1px solid #e8eaf2;border-radius:18px;padding:14px;margin-top:12px}
.adash .card h2{font-size:14.5px;font-weight:700;display:flex;align-items:center;gap:7px}.adash .card h2 em{margin-left:auto;font-style:normal;font-size:11px;color:#64748b;font-weight:700}
.adash .tip{font-size:11.5px;color:#64748b;margin-top:2px}
.adash .src{display:flex;gap:14px;align-items:center;margin-top:8px}.adash .donut{width:140px;height:140px;flex:none}
.adash .sl{flex:1}.adash .sl button{display:flex;width:100%;align-items:center;gap:8px;padding:8px 6px;border:0;background:none;border-radius:10px;font-size:13px;text-align:left}
.adash .sl i{width:10px;height:10px;border-radius:3px}.adash .sl b{margin-left:auto}.adash .sl small{color:#64748b;width:38px;text-align:right}
.adash .bars{display:flex;align-items:flex-end;gap:6px;height:150px;margin-top:14px}
.adash .bars button{flex:1;border:0;border-radius:8px 8px 3px 3px;background:linear-gradient(180deg,#93c5fd,#2563eb);padding:0;min-height:4px}.adash .bars button.on{background:linear-gradient(180deg,#fda4af,#e11d48)}
.adash .xl{display:flex;gap:6px;margin-top:5px}.adash .xl span{flex:1;text-align:center;font-size:10px;color:#64748b}
.adash .bub{margin-top:8px;font-size:12.5px;background:#fff1f2;border-radius:10px;padding:8px 10px;color:#9f1239;font-weight:700}
.adash .fun{display:flex;flex-direction:column;gap:6px;margin-top:10px}.adash .fun button{border:0;border-radius:12px;color:#fff;display:flex;align-items:center;padding:11px 12px;font-size:13px;font-weight:700}.adash .fun button b{margin-left:auto;font-size:18px}
.adash .fi{display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px dashed #e8eaf2}.adash .fi .em{width:30px;height:30px;border-radius:10px;display:grid;place-items:center;background:#f1f5f9;flex:none}.adash .fi small{color:#64748b;margin-left:auto;font-size:11px;white-space:nowrap}
.adash .row{display:flex;align-items:center;gap:8px;margin:8px 0;font-size:12.5px}.adash .row span{width:92px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.adash .row s{flex:1;height:9px;border-radius:5px;background:#f1f5f9;overflow:hidden;text-decoration:none}.adash .row s u{display:block;height:100%;border-radius:5px}.adash .row b{width:44px;text-align:right}
.adash .mini{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}.adash .mini .card{margin-top:0}
.adash .vt{display:flex;gap:6px;margin-top:10px}.adash .vt div{flex:1;border:1px solid #e8eaf2;border-radius:12px;padding:10px}.adash .vt p{font-size:11px;color:#64748b;font-weight:700}.adash .vt b{display:block;font-size:13px;margin-top:3px}
.adash .rose{background:linear-gradient(135deg,#4c0519,#9f1239 55%,#e11d48);color:#fff;border:0}.adash .rose h2{color:#fff}.adash .rose ul{font-size:14px;line-height:1.7;margin-top:8px;padding-left:18px;list-style:disc}
.adash .rb{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.adash .rb button{border:0;border-radius:12px;padding:10px 14px;font-weight:700;font-size:13px}.adash .rb .w{background:#fff;color:#be185d}.adash .rb .o{background:rgba(255,255,255,.14);color:#fff}
.adash .sheet{position:fixed;inset:0;background:rgba(15,23,42,.45);display:flex;z-index:80;align-items:flex-end;justify-content:center}
.adash .sh{background:#fff;width:100%;max-width:560px;border-radius:22px 22px 0 0;padding:16px 16px 26px;max-height:80vh;overflow:auto;animation:adup .25s}@keyframes adup{from{transform:translateY(40px);opacity:.4}}
.adash .sh .gr{width:44px;height:5px;border-radius:3px;background:#cbd5e1;margin:0 auto 12px}.adash .sh h3{font-size:17px;font-weight:700}.adash .sh .big{font-size:32px;font-weight:700;margin:4px 0}.adash .sh p{color:#475569;font-size:13px;line-height:1.6;margin-top:6px}
.adash .sh .x{margin-top:14px;width:100%;border:0;border-radius:12px;padding:12px;background:#0f172a;color:#fff;font-weight:700}
@media(min-width:900px){.adash .kp{grid-template-columns:repeat(5,1fr)}.adash .kp .k:last-child{grid-column:auto}.adash .grid{display:grid;grid-template-columns:1.1fr 1fr;gap:12px}}
`;

export const AdminDashboard: React.FC<{ onOpen?: (view: string) => void }> = ({ onOpen }) => {
  const [days, setDays] = useState(7);
  const [d, setD] = useState<Dash | null>(null);
  const [err, setErr] = useState('');
  const [sheet, setSheet] = useState<React.ReactNode>(null);
  const [bar, setBar] = useState(-1);
  const [roseOn, setRoseOn] = useState(false);
  const [biz, setBiz] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc('admin_dash', { p_days: days });
    if (error) return setErr(error.message);
    setErr('');
    setD(data as Dash);
  }, [days]);
  useEffect(() => { void load(); const t = window.setInterval(() => void load(), 30000); return () => window.clearInterval(t); }, [load]);

  const total = d ? d.sources.reduce((a, x) => a + x.v, 0) || 1 : 1;
  const series = useMemo(() => (!d ? [] : days === 0 ? d.hourly.map((h) => ({ l: bn(h.h), v: h.v, t: `${bn(h.h)}টা` })) : d.daily.slice(-14).map((x) => ({ l: dayLabel(x.d), v: x.v, t: new Date(x.d + 'T00:00:00').toLocaleDateString('bn-BD', { day: 'numeric', month: 'long' }) }))), [d, days]);
  const peak = series.reduce((m, x, i) => (x.v > (series[m]?.v ?? -1) ? i : m), 0);
  const max = Math.max(1, ...series.map((x) => x.v));

  const insights = useMemo(() => {
    if (!d || !d.visitors) return ['এই সময়ে এখনো কেউ আসেনি।'];
    const L: string[] = [];
    const top = d.sources[0];
    if (top) L.push(`${bn(Math.round((top.v / total) * 100))}% মানুষ আসছে ${srcName(top.s)} থেকে${top.ad ? ` — এর মধ্যে ${nf(top.ad)} জন অ্যাড দেখে` : ''}।`);
    const g = d.sources.find((x) => x.s === 'google')?.v || 0;
    if (g / total < 0.05) L.push(`Google থেকে মাত্র ${nf(g)} জন — জেলার পাতা আর ব্লগ Google-এ উঠতে ২–৪ সপ্তাহ লাগে, ততদিন ফেসবুকই ভরসা।`);
    const startPage = d.pages.find((p) => p.p === '/start')?.v || 0;
    if (startPage > 20) L.push(`"/start" পাতায় ${nf(startPage)} জন এসেছে, ফ্রি শুরু করেছে ${nf(d.funnel.start)} জন — পাতাটা আরও সহজ করলে (কম ঘর, বড় বোতাম) বেশি মানুষ শুরু করবে।`);
    if (d.funnel.cart > d.funnel.order) L.push(`${nf(d.funnel.cart)} জন কার্টে রেখেছে কিন্তু ${nf(d.funnel.order)} জন অর্ডার দিয়েছে — এদের মনে করিয়ে দেওয়া যায়।`);
    if (series.length > 2 && series[peak]) L.push(`সবচেয়ে বেশি এসেছে ${series[peak].t} (${nf(series[peak].v)} জন) — ওই সময়ের পোস্ট/অ্যাড আবার চালানোর মতো।`);
    const ph = d.devices.find((x) => x.d === 'phone')?.v || 0;
    if (ph / d.visitors > 0.7) L.push(`${bn(Math.round((ph / d.visitors) * 100))}% ফোন থেকে — ফোনে দ্রুত খোলাই সবচেয়ে জরুরি।`);
    const fo = d.cities.find((x) => x.c === 'বিদেশ')?.v || 0;
    if (fo) L.push(`বিদেশ থেকে ${nf(fo)} জন — বেশিরভাগই যন্ত্র (বট), আসল কাস্টমার না।`);
    return L.slice(0, 6);
  }, [d, total, series, peak]);

  const open = (title: string, big: React.ReactNode, ...p: React.ReactNode[]) => setSheet(<><h3>{title}</h3><div className="big">{big}</div>{p.map((x, i) => <p key={i}>{x}</p>)}</>);

  return (
    <div className="adash" data-testid="admin-dashboard">
      <style>{CSS}</style>
      <div className="flex items-center gap-2">
        <div className="rng">{RANGES.map(([l, n]) => <button key={n} className={days === n ? 'on' : ''} onClick={() => { setDays(n); setBar(-1); }}>{l}</button>)}</div>
        <span className="live"><span className="dot" />এখন {bn(d?.now ?? 0)} জন</span>
      </div>
      {err && <p className="mt-2 rounded-lg bg-rose-50 p-2 text-[12px] text-rose-700">{err}</p>}
      {!d ? <p className="mt-4 text-[13px] text-slate-500">লোড হচ্ছে…</p> : (
        <>
          <button className="hero" onClick={() => open('মোট মানুষ', `${nf(d.visitors)} জন`, 'myrosebd.com আর সব দোকান মিলিয়ে। একই মানুষ বারবার এলে একবার গোনা হয়।')}>
            <p>মোট মানুষ এসেছে · myrosebd.com + সব দোকান</p><h1>{nf(d.visitors)}</h1>
            <small>{days === 0 ? 'আজ এখন পর্যন্ত' : `গত ${bn(days)} দিন`}{series[peak] && series.length > 1 ? ` · সবচেয়ে বেশি ${series[peak].t} (${nf(series[peak].v)})` : ''}</small>
            <div className="spark">{series.map((x, i) => <i key={i} style={{ height: `${Math.max(6, (x.v / max) * 100)}%` }} />)}</div>
          </button>
          <div className="kp">
            <button className="k" onClick={() => open('আজ', `${nf(d.today)} জন`, `গতকাল এসেছিল ${nf(d.yesterday)} জন।`)}><div className="ic" style={{ background: '#eff6ff' }}>👀</div><p>আজ</p><b>{nf(d.today)}</b><span className={d.today >= d.yesterday ? 'up' : 'dn'}>গতকাল {nf(d.yesterday)}</span></button>
            <button className="k" onClick={() => open('ডিজাইন খুলেছে', nf(d.funnel.shop_open), 'myrosebd.com থেকে কোনো ডেমো দোকানে ঢুকেছে।')}><div className="ic" style={{ background: '#f5f3ff' }}>🏪</div><p>ডিজাইন খুলেছে</p><b>{nf(d.funnel.shop_open)}</b><span className="up">ডেমো দোকান</span></button>
            <button className="k" onClick={() => open('WhatsApp চাপ', nf(d.funnel.wa), 'সাইটের WhatsApp বোতামে চাপ দিয়েছে — এরা কথা বলতে চায়।')}><div className="ic" style={{ background: '#ecfdf5' }}>💬</div><p>WhatsApp চাপ</p><b>{nf(d.funnel.wa)}</b><span>কথা বলতে চায়</span></button>
            <button className="k" onClick={() => { open('ফ্রি শুরু', nf(d.funnel.start), '"১৫ দিন ফ্রি" চেপে শুরু করেছে। এদের তালিকা ও মেসেজ: Customers পাতা।'); }}><div className="ic" style={{ background: '#fff1f2' }}>🚀</div><p>ফ্রি শুরু</p><b>{nf(d.funnel.start)}</b><span className="dn">{nf(d.visitors)} জনে {nf(d.funnel.start)}</span></button>
            <button className="k" onClick={() => open('অ্যাড থেকে', `${nf(d.sources.reduce((a, x) => a + x.ad, 0))} জন`, 'অ্যাডে চাপ দিয়ে এসেছে। খরচ, কতজন দেখেছে আর মেসেজ — Meta-র অনুমতি পেলে এখানে আসবে।')}><div className="ic" style={{ background: '#fffbeb' }}>📣</div><p>অ্যাড থেকে এসেছে</p><b>{nf(d.sources.reduce((a, x) => a + x.ad, 0))}</b><span>খরচ: Meta সংযোগে</span></button>
          </div>

          <div className="grid">
            <div>
              <div className="card"><h2>🌐 কোথা থেকে আসছে <em>চাপ দিন</em></h2><div className="tip">রঙে বা নামে চাপ দিলে বিস্তারিত</div>
                <div className="src">
                  <svg className="donut" viewBox="0 0 42 42">
                    <circle cx="21" cy="21" r="15.9" fill="none" stroke="#f1f5f9" strokeWidth="6" />
                    {(() => { let off = 25; return d.sources.map((x) => { const p = (x.v / total) * 100; const el = <circle key={x.s} cx="21" cy="21" r="15.9" fill="none" stroke={srcColor(x.s)} strokeWidth="6" strokeDasharray={`${Math.max(p, 0.8)} ${100 - Math.max(p, 0.8)}`} strokeDashoffset={off} />; off -= p; return el; }); })()}
                    <text x="21" y="20" textAnchor="middle" fontSize="6" fontWeight="700" fill="#0f172a">{nf(total)}</text><text x="21" y="26" textAnchor="middle" fontSize="3" fill="#64748b">মানুষ</text>
                  </svg>
                  <div className="sl">{(d.sources.length ? d.sources : [{ s: 'direct', v: 0, ad: 0 }]).map((x) => (
                    <button key={x.s} onClick={() => open(`${srcName(x.s)} থেকে`, `${nf(x.v)} জন`, `মোটের ${bn(Math.round((x.v / total) * 100))}%${x.ad ? ` · এর মধ্যে ${nf(x.ad)} জন অ্যাড থেকে` : ''}।`, SRC_INFO[x.s] || '')}>
                      <i style={{ background: srcColor(x.s) }} />{srcName(x.s)}<b>{nf(x.v)}</b><small>{bn(Math.round((x.v / total) * 100))}%</small>
                    </button>))}
                    {!d.sources.some((x) => x.s === 'youtube') && <button onClick={() => open('YouTube থেকে', '০ জন', 'ভিডিওর নিচে myrosebd.com লিংক দিলে এখানে আসবে।')}><i style={{ background: '#ff0000' }} />YouTube<b>০</b><small>০%</small></button>}
                    {!d.sources.some((x) => x.s === 'tiktok') && <button onClick={() => open('TikTok থেকে', '০ জন', 'TikTok প্রোফাইলে লিংক দিলে এখানে আসবে।')}><i style={{ background: '#111827' }} />TikTok<b>০</b><small>০%</small></button>}
                  </div>
                </div>
              </div>
              <div className="card"><h2>📈 {days === 0 ? 'আজ ঘণ্টায় ঘণ্টায়' : 'প্রতিদিন কতজন'} <em>বারে চাপ দিন</em></h2>
                <div className="bars">{series.map((x, i) => <button key={i} className={(bar < 0 ? peak : bar) === i ? 'on' : ''} style={{ height: `${Math.max(3, (x.v / max) * 100)}%` }} onClick={() => setBar(i)} />)}</div>
                <div className="xl">{series.map((x, i) => <span key={i}>{x.l}</span>)}</div>
                {series.length > 0 && <div className="bub">{series[bar < 0 ? peak : bar].t}: {nf(series[bar < 0 ? peak : bar].v)} জন</div>}
              </div>
              <div className="card"><h2>🛒 এসে কী করল <em>ধাপে চাপ দিন</em></h2>
                <div className="fun">{([['এসেছে', d.funnel.visit, '#2563eb', 'সাইট বা কোনো দোকান খুলেছে।'], ['পণ্য দেখেছে', d.funnel.product, '#7c3aed', 'কোনো পণ্যের পাতা খুলেছে।'], ['কার্টে রেখেছে', d.funnel.cart, '#d97706', 'কিনতে চেয়ে কার্টে রেখেছে — এদের মনে করিয়ে দেওয়া যায়।'], ['অর্ডার', d.funnel.order, '#059669', 'অর্ডার শেষ করেছে।']] as [string, number, string, string][]).map((f, i, arr) => (
                  <button key={f[0]} style={{ background: f[2], width: `${Math.max(48, 100 - i * 16)}%` }} onClick={() => open(f[0], `${nf(f[1])} জন`, f[3], i ? `আগের ধাপের ${bn(arr[i - 1][1] ? Math.round((f[1] / arr[i - 1][1]) * 100) : 0)}% এই ধাপে এসেছে।` : '')}>{f[0]}<b>{nf(f[1])}</b></button>))}
                </div>
              </div>
            </div>
            <div>
              <div className="card"><h2>⚡ এখন যা হচ্ছে <em>LIVE · ৩০ সেকেন্ডে নতুন</em></h2>
                {d.live.slice(0, 8).map((e, i) => { const k = EV[e.ev] || ['•', e.ev]; return (
                  <div key={i} className="fi"><div className="em">{k[0]}</div><div><b>{e.shop || 'myrosebd.com'} — {k[1]}</b><div className="tip">{srcName(e.src)} · {e.city || '—'} · {e.dev === 'phone' ? 'ফোন' : 'কম্পিউটার'}</div></div><small>{clock(e.at)}</small></div>); })}
              </div>
              <div className="card"><h2>🎬 আমাদের ভিডিও <em>সংযোগ বাকি</em></h2>
                <div className="vt">
                  <div><p>▶ YouTube</p><b>Google চাবিতে YouTube চালু করলে</b></div>
                  <div><p>f Facebook</p><b>Meta অনুমতি পেলে</b></div>
                  <div><p>♪ TikTok</p><b>TikTok অনুমোদনের পর</b></div>
                </div>
                <div className="tip" style={{ marginTop: 8 }}>সংযোগ হলে প্রতিটায়: মোট ভিউ, সেরা ৩ ভিডিও, কতজন ভিডিও থেকে সাইটে এসেছে।</div>
              </div>
              <div className="mini">
                <div className="card"><h2>📱 ডিভাইস</h2>{d.devices.map((x) => <div key={x.d} className="row"><span>{x.d === 'phone' ? 'ফোন' : x.d === 'computer' ? 'কম্পিউটার' : 'অন্য'}</span><s><u style={{ width: `${(x.v / Math.max(1, d.visitors)) * 100}%`, background: '#0ea5e9' }} /></s><b>{nf(x.v)}</b></div>)}</div>
                <div className="card"><h2>📍 জায়গা</h2>{d.cities.map((x) => <div key={x.c} className="row"><span>{x.c}</span><s><u style={{ width: `${(x.v / Math.max(1, d.cities[0]?.v || 1)) * 100}%`, background: '#f59e0b' }} /></s><b>{nf(x.v)}</b></div>)}{!d.cities.length && <div className="tip">শুধু দোকানের ভিজিটরের জায়গা জানা যায়</div>}</div>
              </div>
              <div className="mini">
                <div className="card"><h2>🏪 দোকান</h2>{d.shops.map((x) => <div key={x.name} className="row"><span>{x.name}</span><s><u style={{ width: `${(x.v / Math.max(1, d.shops[0]?.v || 1)) * 100}%`, background: '#8b5cf6' }} /></s><b>{nf(x.v)}</b></div>)}</div>
                <div className="card"><h2>📄 পাতা</h2>{d.pages.map((x) => <div key={x.p} className="row"><span>{x.p}</span><s><u style={{ width: `${(x.v / Math.max(1, d.pages[0]?.v || 1)) * 100}%`, background: '#14b8a6' }} /></s><b>{nf(x.v)}</b></div>)}</div>
              </div>
            </div>
          </div>

          <div className="card rose"><h2>🌹 ROSE-এর বিশ্লেষণ</h2>
            {roseOn ? <ul>{insights.map((x, i) => <li key={i}>{x}</li>)}</ul> : <div className="tip" style={{ color: '#fecdd3' }}>বোতামে চাপ দিন — ROSE এই ড্যাশবোর্ড পড়ে বাংলায় বলবে।</div>}
            <div className="rb"><button className="w" onClick={() => setRoseOn(true)}>ROSE, বিশ্লেষণ করো</button><button className="o" onClick={() => open('মুখে জিজ্ঞেস — শীঘ্রই', '🎤', 'পরের ধাপে: "রোজ, আজ কতজন এসেছে?" বললে ROSE এই হিসাব দেখে মুখে উত্তর দেবে।')}>🎤 মুখে জিজ্ঞেস (শীঘ্রই)</button></div>
          </div>

          <div className="card"><button className="flex w-full items-center text-left" onClick={() => setBiz(!biz)} data-testid="dash-business"><h2 style={{ flex: 1 }}>💰 ব্যবসা — দোকান, আয়, প্ল্যান</h2><span className="text-[12px] font-bold text-slate-500">{biz ? 'বন্ধ ▲' : 'খুলুন ▼'}</span></button>
            {biz && <div className="mt-3"><AdminHome onOpen={onOpen} /></div>}
          </div>
        </>
      )}
      {sheet && <div className="sheet" onClick={(e) => { if (e.target === e.currentTarget) setSheet(null); }}><div className="sh"><div className="gr" />{sheet}<button className="x" onClick={() => setSheet(null)}>বন্ধ করুন</button></div></div>}
    </div>
  );
};
