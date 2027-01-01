/**
 * 🔒 Dec 18 2026 (owner MD YOUSUF KHAN OK, Admin-connections-mockup): main admin › Customers.
 *  - In the list: small logo row under a business Gmail — lit = connected (admin_channels_summary, one call for all).
 *  - On the Gmail's page: 06 CONNECTIONS — the 7 places with the companies' own logos, last message, this month,
 *    no-reply count (admin_customer_channels) and OPEN THIS SHOP'S INBOX (their INBOX, read only for the admin).
 * Read only. Both functions are SECURITY DEFINER + is_admin(); no token ever leaves the server. Own file.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { BrandLogo } from '../brand/BrandLogo';
import { BusinessInbox } from '../workspace/BusinessInbox';
import { shopSite } from '../../lib/shopSite'; // Jan 1 2027: the address that really opens

type Sum = { fb: boolean; wa: boolean; ms: boolean; ig: boolean; em: boolean };
let sumP: Promise<Map<string, Sum>> | null = null;
let sumAt = 0;
function loadSummary(): Promise<Map<string, Sum>> {
  if (sumP && Date.now() - sumAt < 60000) return sumP;
  sumAt = Date.now();
  sumP = Promise.resolve(supabase.rpc('admin_channels_summary')).then(({ data }: { data: Array<Sum & { user_id: string }> | null }) => {
    const m = new Map<string, Sum>();
    for (const r of data || []) {
      const o = m.get(r.user_id) || { fb: false, wa: false, ms: false, ig: false, em: false };
      m.set(r.user_id, { fb: o.fb || r.fb, wa: o.wa || r.wa, ms: o.ms || r.ms, ig: o.ig || r.ig, em: o.em || r.em });
    }
    return m;
  }).catch(() => new Map<string, Sum>());
  return sumP;
}

/** the small logo row in the Customers list */
export const ChannelMini: React.FC<{ userId: string }> = ({ userId }) => {
  const [s, setS] = useState<Sum | null>(null);
  useEffect(() => { let live = true; void loadSummary().then((m) => { if (live) setS(m.get(userId) || { fb: false, wa: false, ms: false, ig: false, em: false }); }); return () => { live = false; }; }, [userId]);
  if (!s) return null;
  const items: Array<[string, boolean]> = [['whatsapp', s.wa], ['facebook', s.fb], ['messenger', s.ms], ['instagram', s.ig], ['youtube', false]];
  return (
    <span className="flex items-center gap-1 rounded-full bg-slate-100 px-1.5 py-0.5" data-testid="cust-channels-mini" title="Connected places">
      {items.map(([k, on]) => <span key={k} style={{ opacity: on ? 1 : 0.28, filter: on ? undefined : 'grayscale(1)', display: 'inline-flex' }}><BrandLogo k={k} size={15} style={{ background: '#fff' }} /></span>)}
    </span>
  );
};

type Det = { pages: Array<{ name: string; at: string }>; last: Record<string, string>; month: Record<string, number>; noreply: number; shops: Array<{ name: string; slug: string; domain: string | null; chats_month: number }>; business: boolean };
const bn = (n: number | string) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
const agoBn = (s?: string) => {
  if (!s) return '';
  const m = Math.max(1, Math.round((Date.now() - new Date(s).getTime()) / 60000));
  return m < 60 ? `${bn(m)} মিনিট আগে` : m < 1440 ? `${bn(Math.round(m / 60))} ঘণ্টা আগে` : `${bn(Math.round(m / 1440))} দিন আগে`;
};

export function useCustomerChannels(userId: string, enabled: boolean): Det | null {
  const [d, setD] = useState<Det | null>(null);
  useEffect(() => {
    if (!enabled) return;
    void supabase.rpc('admin_customer_channels', { p_user: userId }).then(({ data }: { data: Det | null }) => setD(data || null));
  }, [userId, enabled]);
  return d;
}
export const channelsOn = (d: Det | null) => (d ? [d.last.whatsapp, d.pages.length > 0, d.last.messenger, d.last.instagram, false, d.shops.length > 0, d.last.email].filter(Boolean).length : 0);

export const ConnectionsBody: React.FC<{ d: Det | null; userId: string }> = ({ d, userId }) => {
  const [inbox, setInbox] = useState(false);
  if (!d) return <p className="p-3 text-[12px] text-slate-500">loading…</p>;
  const total = Object.values(d.month || {}).reduce((a, b) => a + Number(b || 0), 0) + d.shops.reduce((a, s) => a + Number(s.chats_month || 0), 0);
  const pill = (t: string, bg: string, c: string) => <span className="shrink-0 rounded-full px-2 py-0.5 text-[8.5px] font-extrabold" style={{ background: bg, color: c }}>{t}</span>;
  const ok = pill('● CONNECTED', '#dcfce7', '#15803d'), no = pill('NOT ADDED', '#f1f5f9', '#64748b');
  const msgLine = (k: string) => (d.last[k] ? `শেষ মেসেজ ${agoBn(d.last[k])} · এ মাসে ${bn(d.month[k] || 0)}টা` : 'লাগানো নেই');
  const shop = d.shops[0];
  const rows: Array<[React.ReactNode, string, string, React.ReactNode]> = [
    [<BrandLogo key="w" k="whatsapp" size={26} />, 'WhatsApp Business', msgLine('whatsapp'), d.last.whatsapp ? ok : no],
    [<BrandLogo key="f" k="facebook" size={26} />, 'Facebook Page', d.pages.length ? `${d.pages.map((p) => p.name).join(', ')}${d.month.facebook_comment ? ` · এ মাসে ${bn(d.month.facebook_comment)}টা কমেন্ট` : ''}` : 'লাগানো নেই', d.pages.length ? ok : no],
    [<BrandLogo key="m" k="messenger" size={26} />, 'Messenger', d.last.messenger ? msgLine('messenger') : 'Meta যাচাইয়ের পর', d.last.messenger ? ok : pill('⏳ AFTER META', '#fef3c7', '#b45309')],
    [<BrandLogo key="i" k="instagram" size={26} />, 'Instagram', d.last.instagram ? msgLine('instagram') : 'লাগানো নেই', d.last.instagram ? ok : no],
    [<BrandLogo key="y" k="youtube" size={26} />, 'YouTube', 'শীঘ্রই', pill('SOON', '#f1f5f9', '#64748b')],
    [<BrandLogo key="s" k="website" size={26} />, 'Website chat', shop ? `${shop.domain || `${shopSite(shop)}`} · এ মাসে ${bn(shop.chats_month)}টা চ্যাট` : 'দোকান নেই', shop ? pill('AUTO ON', '#e0e7ff', '#4338ca') : no],
    [<BrandLogo key="e" k="email" size={26} />, 'Email', msgLine('email'), d.last.email ? ok : no],
  ];
  return (
    <div className="space-y-2 p-1" data-testid="cust-connections">
      <div className="grid grid-cols-3 gap-1.5">
        {[['CONNECTED', `${bn(channelsOn(d))}/৭`, '#0f172a'], ['THIS MONTH', bn(total), '#0f172a'], ['NO REPLY', bn(d.noreply), d.noreply ? '#dc2626' : '#0f172a']].map(([a, b, c]) => (
          <div key={a} className="rounded-xl bg-white px-2.5 py-1.5 shadow-sm"><p className="text-[8.5px] font-extrabold text-slate-400">{a}</p><b className="text-[15px]" style={{ color: c }}>{b}</b></div>
        ))}
      </div>
      <div className="rounded-2xl bg-white px-2">
        {rows.map(([logo, t, s, p], i) => (
          <div key={t} className="flex items-center gap-2.5 py-2" style={{ borderTop: i ? '1px solid #f1f5f9' : undefined }}>
            {logo}<span className="min-w-0 flex-1"><b className="block text-[12px] text-slate-900">{t}</b><span className="block truncate font-['Hind_Siliguri'] text-[10.5px] text-slate-500">{s}</span></span>{p}
          </div>
        ))}
      </div>
      {d.business && (
        <button type="button" onClick={() => setInbox(!inbox)} data-testid="cust-open-inbox" className="w-full rounded-xl py-2.5 text-[11.5px] font-extrabold text-white" style={{ background: 'linear-gradient(135deg,#ec4899,#8b5cf6 55%,#3b82f6)' }}>
          {inbox ? 'CLOSE INBOX' : "OPEN THIS SHOP'S INBOX ›"}
        </button>
      )}
      <p className="text-center font-['Hind_Siliguri'] text-[10.5px] text-slate-400">শুধু দেখা — অ্যাডমিন কিছু পাঠায় না, কোনো টোকেন দেখা যায় না</p>
      {/* Dec 18 2026 (owner: "সাদার ভিতরে কালো কেন"): this card is white, so the INBOX inside uses its light look */}
      {inbox && <div className="light-zone rounded-2xl bg-slate-50 p-1"><BusinessInbox ownerId={userId} admin /></div>}
    </div>
  );
};
