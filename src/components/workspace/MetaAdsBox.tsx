/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 4 2026 10:02 AM, mockup "PIXELS · ADS · ANALYTICS"): META BUSINESS & ADS on the Pixels page,
 * under the Pixel IDs (everything for ads in one place). CONNECT ADS = the same Facebook connect as PAGE INBOX (fb-page),
 * which now also keeps his ad accounts. Here: pick the ad account, see the Business ID, and read the ad report
 * (spend, reach, clicks, CTR, CPC, messages, purchases). Read only here. Dec 5 2026 (owner OK): + NEW VIDEO AD (NewVideoAd.tsx):
 * ROSE builds a new ad PAUSED and starts it only after his YES; existing ads are never started, stopped or changed.
 * Own file; used by StorePanel › Pixels. Same in demo admin, customer admin and ROSE admin.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { startFbConnect } from '../../lib/fbConnect';
import { NewVideoAd } from './NewVideoAd';
import { CompetitorAds } from './CompetitorAds'; // 🔒 Dec 22 2026 (owner OK)

type Acc = { id: string; name: string; status: number; currency: string; business_id: string | null; business: string | null };
type Row = { campaign: string; spend: number; impressions: number; reach: number; clicks: number; ctr: number; cpc: number; messages: number; purchases: number; add_to_cart: number };
type Camp = { name: string; status: string; objective: string; daily_budget: number | null };

const call = async (body: Record<string, unknown>) => {
  const { data, error } = await supabase.functions.invoke('fb-page', { body });
  if (error) {
    try { return (await (error as { context?: { json?: () => Promise<unknown> } }).context?.json?.()) as any; } catch { return { ok: false, message: 'Facebook server did not answer.' }; }
  }
  return data as any;
};
const n = (x: number, d = 0) => (Number.isFinite(x) ? x.toLocaleString('en-IN', { maximumFractionDigits: d }) : '0');

export const MetaAdsBox: React.FC<{ box: string; input: string; btn: string; link?: string }> = ({ box, input, btn, link = '' }) => {
  const [st, setSt] = useState<{ connected: boolean; accounts: Acc[]; ad_account_id: string | null; business_id: string | null } | null>(null);
  const [pick, setPick] = useState('');
  const [days, setDays] = useState(7);
  const [rep, setRep] = useState<{ campaigns: Camp[]; results: Row[]; accounts?: Array<{ id: string; name: string; currency: string; error?: string; results: Row[]; ads: Array<{ name: string; status: string; rejected?: string; issues?: string }> }> } | null>(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState('');

  const load = async () => {
    const r = await call({ action: 'ads_status' });
    if (r?.ok) { setSt(r); setPick(r.ad_account_id || ''); }
  };
  useEffect(() => { void load(); }, []);

  const save = async () => {
    setBusy('save');
    const r = await call({ action: 'ads_pick', ad_account_id: pick });
    setBusy('');
    setMsg(r?.ok ? 'Saved.' : r?.message || 'Not saved.');
    if (r?.ok) void load();
  };
  const report = async () => {
    setBusy('rep'); setMsg('');
    const r = await call({ action: 'ads_report', days });
    setBusy('');
    if (!r?.ok) { setRep(null); setMsg(r?.message || 'Report not found.'); return; }
    setRep({ campaigns: r.campaigns || [], results: r.results || [], accounts: r.accounts || [] });
  };
  const acc = st?.accounts.find((a) => a.id === pick);
  const total = (rep?.results || []).reduce((t, r) => ({ spend: t.spend + r.spend, reach: t.reach + r.reach, clicks: t.clicks + r.clicks, messages: t.messages + r.messages, purchases: t.purchases + r.purchases }), { spend: 0, reach: 0, clicks: 0, messages: 0, purchases: 0 });

  return (
    <div data-testid="meta-ads-box" className={box + ' space-y-2 border-teal-500/60'}>
      <p className="text-[11px] font-bold tracking-wider text-teal-300">META BUSINESS &amp; ADS {st?.connected ? <span className="text-emerald-300">· CONNECTED</span> : <span className="text-amber-300">· NOT CONNECTED</span>}
        {/* Dec 5 2026 22:40 (owner): connect again to add a new Business / ad account / page, without a second bar */}
</p>
      {!st?.connected || !st.accounts.length ? (
        <>
          <p className="text-[11px] text-slate-300">Connect your Facebook once. ROSE then reads your ad results and MIRA answers Messenger chats (also from click-to-Messenger ads).</p>
          <button type="button" onClick={() => void startFbConnect().then((e) => e && setMsg(e))} className={btn + ' w-full'}>CONNECT ADS</button>
        </>
      ) : (
        <>
          <p className="text-[10.5px] font-bold text-slate-300">AD ACCOUNT</p>
          <div className="flex gap-1.5">
            <select value={pick} onChange={(e) => setPick(e.target.value)} className={input + ' min-w-0 flex-1'}>
              {st.accounts.map((a) => <option key={a.id} value={a.id}>{a.name} · {a.id}{a.status !== 1 ? ' (not active)' : ''}</option>)}
            </select>
            <button type="button" disabled={busy === 'save'} onClick={() => void save()} className={btn}>SAVE</button>
          </div>
          {/* Dec 5 2026 22:45 (owner): a clear button to connect again and add another Business / ad account / page */}
          <button type="button" data-testid="meta-reconnect" onClick={() => void startFbConnect().then((e) => e && setMsg(e))} className={btn + ' w-full'}>+ ADD ACCOUNT / RECONNECT</button>
          <p className="text-[11px] text-slate-300">BUSINESS ID: <b className="text-white">{acc?.business_id || st.business_id || '—'}</b>{acc?.business ? ` · ${acc.business}` : ''} · {acc?.currency || ''}</p>
          <div className="flex flex-wrap items-center gap-1.5">
            {[1, 7, 30].map((d) => (
              <button key={d} type="button" onClick={() => setDays(d)} className={`px-2 py-1 text-[11px] font-bold ${days === d ? 'bg-teal-600 text-white' : 'border border-white/15 text-slate-300'}`}>{d === 1 ? 'TODAY' : `${d} DAYS`}</button>
            ))}
            <button type="button" disabled={busy === 'rep'} onClick={() => void report()} className={btn + ' ml-auto'}>{busy === 'rep' ? '…' : 'AD REPORT'}</button>
          </div>
          {rep && (
            <div className="space-y-1.5">
              <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                {[['SPEND', `${n(total.spend, 2)} ${acc?.currency || ''}`], ['REACH', n(total.reach)], ['CLICKS', n(total.clicks)], ['MESSAGES', n(total.messages)], ['PURCHASES', n(total.purchases)], ['CAMPAIGNS', String(rep.campaigns.length)]].map(([k, v]) => (
                  <div key={k} className="bg-black/25 px-2 py-1.5"><p className="text-slate-400">{k}</p><p className="text-[14px] font-extrabold text-white">{v}</p></div>
                ))}
              </div>
              {rep.results.map((r) => (
                <div key={r.campaign} className="border border-white/10 px-2 py-1.5 text-[11px] text-slate-300">
                  <b className="text-white">{r.campaign}</b>
                  <p>{n(r.spend, 2)} spent · {n(r.reach)} reach · {n(r.clicks)} clicks · CTR {n(r.ctr, 2)}% · CPC {n(r.cpc, 2)} · {n(r.messages)} msgs · {n(r.purchases)} buys</p>
                </div>
              ))}
              {!rep.results.length && <p className="text-[11px] text-slate-400">No ad ran in this time.</p>}
              {/* Dec 5 2026 21:40 (owner): every connected ad account + each ad's state (review / rejected / running) */}
              {(rep.accounts || []).map((A) => (
                <div key={A.id} className="border border-white/10 px-2 py-1.5 text-[11px] text-slate-300">
                  <b className="text-white">{A.name || A.id}</b> · {A.currency} · {A.error ? A.error : `${n(A.results.reduce((t, r) => t + r.spend, 0), 2)} spent`}
                  {(A.ads || []).filter((x) => !/ARCHIVED|DELETED/.test(x.status)).slice(0, 8).map((x) => (
                    <p key={x.name}>• {x.name}: <span className={/DISAPPROVED|ISSUES|BILLING/.test(x.status) ? 'text-amber-300' : 'text-emerald-300'}>{x.status}</span>{x.rejected ? ` — ${x.rejected}` : ''}{x.issues ? ` — ${x.issues}` : ''}</p>
                  ))}
                </div>
              ))}
              {rep.campaigns.filter((c) => /ACTIVE/.test(c.status)).length > 0 && (
                <p className="text-[10.5px] text-slate-400">Running now: {rep.campaigns.filter((c) => /ACTIVE/.test(c.status)).map((c) => c.name).join(', ')}</p>
              )}
            </div>
          )}
          {/* Dec 5 2026 9:04 PM (owner OK): NEW VIDEO AD — ROSE makes the whole ad, starts only after his YES (NewVideoAd.tsx) */}
          <NewVideoAd input={input} btn={btn} link={link} />
          <p className="text-[10.5px] text-slate-400">Run ads: ROSE shows a plan and budget first and never starts, stops or changes an ad without your YES. You can also ask ROSE: "আমার অ্যাডের অবস্থা কী?"</p>
        </>
      )}
      {msg && <p className="text-[11.5px] text-teal-200">{msg}</p>}
      {/* 🔒 Dec 22 2026 (owner OK): COMPETITOR ADS · ARIN — works without a Facebook connection (CompetitorAds.tsx) */}
      <CompetitorAds input={input} btn={btn} />
    </div>
  );
};
