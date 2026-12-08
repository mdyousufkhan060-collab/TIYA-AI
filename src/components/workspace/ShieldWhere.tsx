/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 8 2026 13:05 — his approved mockup, circled part):
 * CHECK A CUSTOMER › WHERE IS THIS ORDER COMING FROM. Own file; ShieldLookup uses it (ORDER SHIELD, order EDIT › FRAUD CHECK,
 * demo admin, every shop's admin, the admin inside ROSE).
 *   map (ordered-from dot → deliver-to dot) · INTERNET LOCATION (IP) city + company · DELIVERY ADDRESS · DEVICE + screen ·
 *   CAME FROM (Facebook / ad / campaign, visits) · TIME ON SITE (products seen, form time) · SAME DEVICE / IP · one warning line
 * Dec 8 2026 13:20 (owner): tap the small map → a real Google map opens IN THE SAME BOX (no new page):
 *   pin on the full delivery address (📦 DELIVER TO) or the ordered-from city (📶 ORDERED FROM), zoom / move inside; ✕ back.
 * Data: store-shield keeps it with each order check; RPC shield_lookup_detail returns it (shop team only).
 * Anything not known is shown as "—" (never made up).
 */
import React, { useState } from 'react';

export type Where = {
  ip: string; country: string | null; device: string | null; at: string; order_no: number | null;
  same_ip_numbers: number; same_device_numbers?: number;
  city?: string | null; isp?: string | null; screen?: string | null; ua?: string | null; vpn?: boolean;
  source?: string | null; ad?: boolean; campaign?: string | null; form_secs?: number | null;
  time_on_site_secs?: number | null; products_viewed?: number | null; visits?: number | null;
  address?: string | null; area?: string | null; upazila?: string | null; district?: string | null;
};

// approximate centre of each district (lat, lng) — only to place the two dots on the small map
const D: Record<string, [number, number]> = {
  dhaka: [23.81, 90.41], narayanganj: [23.62, 90.5], gazipur: [24.0, 90.42], narsingdi: [23.92, 90.72], munshiganj: [23.54, 90.53],
  manikganj: [23.86, 90.0], tangail: [24.25, 89.92], faridpur: [23.61, 89.84], gopalganj: [23.0, 89.83], madaripur: [23.17, 90.2],
  shariatpur: [23.24, 90.43], rajbari: [23.76, 89.64], kishoreganj: [24.44, 90.78], mymensingh: [24.75, 90.41], jamalpur: [24.92, 89.95],
  sherpur: [25.02, 90.02], netrokona: [24.88, 90.73], chattogram: [22.36, 91.78], chittagong: [22.36, 91.78], "cox's bazar": [21.43, 92.01],
  coxs: [21.43, 92.01], cumilla: [23.46, 91.18], comilla: [23.46, 91.18], feni: [23.02, 91.4], noakhali: [22.87, 91.1], lakshmipur: [22.94, 90.83],
  chandpur: [23.23, 90.67], brahmanbaria: [23.96, 91.11], rangamati: [22.65, 92.17], khagrachari: [23.12, 91.98], bandarban: [22.2, 92.22],
  sylhet: [24.89, 91.87], moulvibazar: [24.48, 91.78], habiganj: [24.37, 91.42], sunamganj: [25.07, 91.4], rajshahi: [24.37, 88.6],
  natore: [24.42, 89.0], naogaon: [24.81, 88.93], chapainawabganj: [24.6, 88.27], pabna: [24.0, 89.24], sirajganj: [24.45, 89.7],
  bogura: [24.85, 89.37], bogra: [24.85, 89.37], joypurhat: [25.1, 89.02], khulna: [22.82, 89.55], jashore: [23.17, 89.21], jessore: [23.17, 89.21],
  satkhira: [22.72, 89.07], bagerhat: [22.65, 89.79], kushtia: [23.9, 89.12], jhenaidah: [23.54, 89.17], magura: [23.49, 89.42],
  narail: [23.17, 89.5], chuadanga: [23.64, 88.84], meherpur: [23.76, 88.63], barishal: [22.7, 90.37], barisal: [22.7, 90.37],
  patuakhali: [22.36, 90.33], bhola: [22.69, 90.65], pirojpur: [22.58, 89.97], jhalokathi: [22.64, 90.2], barguna: [22.15, 90.12],
  rangpur: [25.75, 89.25], dinajpur: [25.63, 88.64], thakurgaon: [26.03, 88.46], panchagarh: [26.34, 88.55], nilphamari: [25.93, 88.86],
  lalmonirhat: [25.92, 89.45], kurigram: [25.81, 89.64], gaibandha: [25.33, 89.53], savar: [23.86, 90.27], tongi: [23.89, 90.4],
};
const DHAKA_AREAS = /(mirpur|uttara|dhanmondi|gulshan|banani|mohammadpur|motijheel|badda|rampura|jatrabari|demra|khilgaon|tejgaon|bashundhara|keraniganj|wari|lalbagh|shyamoli|farmgate|malibagh|mugda|kadamtali|shonir akhra|signboard)/;
const place = (s: string | null | undefined): [number, number] | null => {
  const t = String(s || '').toLowerCase();
  if (!t) return null;
  for (const k of Object.keys(D)) if (t.includes(k)) return D[k];
  if (DHAKA_AREAS.test(t)) return D.dhaka;
  return null;
};
const nameOf = (s: string | null | undefined) => String(s || '').split(',')[0].trim();

// a simple outline of Bangladesh (lng, lat)
const BD: Array<[number, number]> = [[88.1, 26.4], [88.55, 26.6], [89.05, 26.2], [89.8, 26.0], [89.85, 25.3], [90.4, 25.2], [91.2, 25.2], [92.0, 25.1], [92.4, 24.9], [92.1, 24.4],
  [91.9, 24.1], [91.4, 24.1], [91.3, 23.6], [91.6, 23.0], [91.8, 23.4], [92.3, 23.7], [92.6, 22.9], [92.5, 22.0], [92.3, 21.1], [92.0, 21.2], [91.8, 22.2], [91.4, 22.7],
  [90.8, 22.4], [90.5, 21.9], [90.0, 21.9], [89.5, 21.8], [89.05, 21.8], [88.95, 22.5], [88.7, 23.2], [88.6, 23.7], [88.7, 24.2], [88.1, 24.5], [88.4, 25.0], [88.5, 25.4], [88.1, 25.8]];
const X = (lng: number) => ((lng - 87.9) / 4.9) * 300;
const Y = (lat: number) => ((26.7 - lat) / 5.7) * 280;

const BdMap: React.FC<{ from: [number, number] | null; to: [number, number] | null; fromName: string; toName: string; abroad: boolean }> = ({ from, to, fromName, toName, abroad }) => {
  // zoom in on the two dots (like the approved mockup); whole country when only one or none is known
  const pts = [from && !abroad ? from : null, to].filter(Boolean) as Array<[number, number]>;
  let vb = [0, 0, 300, 280];
  if (pts.length) {
    const xs = pts.map((p) => X(p[1])), ys = pts.map((p) => Y(p[0]));
    const span = Math.max(170, Math.max(...xs) - Math.min(...xs) + 90, (Math.max(...ys) - Math.min(...ys) + 90) * (300 / 280));
    const cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;
    const w = Math.min(300, span), h = (w * 280) / 300;
    vb = [cx - w / 2, cy - h / 2, w, h];
  }
  const k = vb[2] / 300; // keeps text and dots the same size when zoomed
  const tag = (x: number, y: number, text: string, color: string, key: string) => {
    const wv = (text.length * 6.3 + 14) * k, hv = 18 * k;
    return <g key={key}><rect x={x - wv / 2} y={y - hv / 2} width={wv} height={hv} rx={4 * k} fill="#fff" stroke={color} strokeWidth={1 * k} />
      <text x={x} y={y + 4 * k} textAnchor="middle" fontSize={11 * k} fontWeight="800" fill={color}>{text}</text></g>;
  };
  const fx = from ? X(from[1]) : 0, fy = from ? Y(from[0]) : 0, tx = to ? X(to[1]) : 0, ty = to ? Y(to[0]) : 0;
  const toBelow = !from || ty >= fy;
  return (
    <svg viewBox={vb.join(' ')} className="h-[230px] w-full rounded-lg bg-sky-500/[0.06]" role="img" aria-label="map">
      <polygon points={BD.map(([a, b]) => `${X(a)},${Y(b)}`).join(' ')} fill="rgba(34,197,94,.22)" stroke="#22c55e" strokeWidth={2 * k} />
      {from && to && !abroad && <line x1={fx} y1={fy} x2={tx} y2={ty} stroke="#64748b" strokeWidth={1.5 * k} strokeDasharray={`${4 * k} ${4 * k}`} />}
      {from && !abroad && <g><circle cx={fx} cy={fy} r={12 * k} fill="rgba(37,99,235,.2)" /><circle cx={fx} cy={fy} r={6 * k} fill="#2563eb" />{tag(fx, fy - (toBelow ? 24 : -26) * k, `📶 Ordered from: ${fromName}`, '#2563eb', 'f')}</g>}
      {to && <g><circle cx={tx} cy={ty} r={6 * k} fill="#e11d48" />{tag(tx, ty + (toBelow ? 26 : -24) * k, `📦 Deliver to: ${toName}`, '#e11d48', 't')}</g>}
      {abroad && tag(vb[0] + vb[2] / 2, vb[1] + 16 * k, 'Ordered from outside Bangladesh / VPN', '#dc2626', 'a')}
    </svg>
  );
};

const os = (u: string) => (/iphone|ipad|ios/i.test(u) ? 'iPhone' : /android/i.test(u) ? 'Android phone' : /windows/i.test(u) ? 'Windows PC' : /mac os|macintosh/i.test(u) ? 'Mac' : /linux/i.test(u) ? 'Linux PC' : '');
const br = (u: string) => (/FBAN|FBAV|FB_IAB/.test(u) ? 'Facebook app' : /Instagram/.test(u) ? 'Instagram app' : /edg/i.test(u) ? 'Edge' : /chrome|crios/i.test(u) ? 'Chrome' : /firefox|fxios/i.test(u) ? 'Firefox' : /safari/i.test(u) ? 'Safari' : '');
const SRC: Record<string, string> = { facebook: 'Facebook', instagram: 'Instagram', whatsapp: 'WhatsApp', tiktok: 'TikTok', youtube: 'YouTube', google: 'Google', direct: 'Direct (typed the link)', other: 'Another website' };
const mins = (s: number) => (s >= 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s} s`);
const CN: Record<string, string> = { BD: 'Bangladesh', IN: 'India', US: 'USA', GB: 'UK', AE: 'UAE', SA: 'Saudi Arabia', MY: 'Malaysia', SG: 'Singapore', PK: 'Pakistan', NP: 'Nepal' };

export const ShieldWhere: React.FC<{ w: Where; fallbackPlace?: string; box: string; head: string }> = ({ w, fallbackPlace, box, head }) => {
  const country = w.country ? CN[w.country] || w.country : '';
  const abroad = !!w.vpn || (!!w.country && w.country !== 'BD');
  const deliv = [w.upazila, w.district].filter(Boolean).join(', ') || fallbackPlace || '';
  const fromP = place(w.city);
  const toP = place(deliv) || place(w.address);
  const ua = w.ua || '';
  const dev = ua ? [os(ua), br(ua)].filter(Boolean).join(' · ') || 'Browser' : w.device ? 'Saved device' : '—';
  const many = Math.max(w.same_ip_numbers || 0, w.same_device_numbers || 0);
  const cameFrom = w.source ? `${SRC[w.source] || w.source}${w.ad ? ' ad' : ''}` : '—';
  const cameSub = [w.campaign ? `"${w.campaign}" campaign` : '', w.visits ? `${w.visits} visit${w.visits === 1 ? '' : 's'} before ordering` : ''].filter(Boolean).join(' · ');
  const time = w.time_on_site_secs != null && w.time_on_site_secs > 0 ? mins(w.time_on_site_secs) : '—';
  const timeSub = [w.products_viewed ? `looked at ${w.products_viewed} product${w.products_viewed === 1 ? '' : 's'}` : '', w.form_secs ? `form filled in ${w.form_secs} s` : ''].filter(Boolean).join(' · ');
  const fromName = nameOf(w.city) || (country === 'Bangladesh' ? 'Bangladesh' : country);
  const toName = nameOf(w.district || w.upazila || deliv);
  const inOut = w.area ? (/out/i.test(w.area) ? 'Outside Dhaka' : /in/i.test(w.area) ? 'Inside Dhaka' : w.area) : '';
  const same = fromP && toP && fromP[0] === toP[0] && fromP[1] === toP[1];
  const note: [string, string] | null = abroad
    ? [`⚠ Ordered from ${w.vpn ? 'a VPN / hidden internet' : `outside Bangladesh (${country})`} — call and take an advance before sending.`, 'rose']
    : many >= 3 ? [`⚠ ${many} different numbers ordered from this same internet / device today — call before sending.`, 'rose']
      : fromP && toP && !same ? [`⚠ Ordered from ${fromName}, delivery to ${toName} — usually fine (office / family). A different country or a VPN shows in red here.`, 'amber']
        : fromP && toP ? [`✓ Ordered from the same area as the delivery (${toName}).`, 'green'] : null;
  const tone = { rose: 'border-rose-500/40 bg-rose-500/10 text-rose-400', amber: 'border-amber-500/40 bg-amber-500/10 text-amber-500', green: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-500' };
  const [big, setBig] = useState(false);
  // Google map inside the box (no key needed): a pin on the full delivery address; one tap switches to the ordered-from city
  const [pin, setPin] = useState<'to' | 'from'>('to');
  const dest = [w.address, w.upazila, w.district].filter(Boolean).join(', ') || deliv;
  const orig = !abroad && w.city ? nameOf(w.city) : '';
  const q = pin === 'from' && orig ? `${orig}, Bangladesh` : dest ? `${dest}, Bangladesh` : '';
  const mapSrc = q ? `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=${pin === 'from' ? 11 : 14}&output=embed` : '';
  const cells: Array<[string, string, string, React.ReactNode?]> = [
    ['📶 INTERNET LOCATION (IP)', [nameOf(w.city), country].filter(Boolean).join(', ') || '—', [w.ip, w.isp].filter(Boolean).join(' · ')],
    ['📦 DELIVERY ADDRESS', deliv || '—', [w.address, inOut ? `Inside/outside: ${inOut}` : ''].filter(Boolean).join(' · ') || 'from the order form'],
    ['📱 DEVICE', dev, w.screen ? `screen ${w.screen.replace('x', '×')}` : new Date(w.at).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })],
    ['📣 CAME FROM', cameFrom, cameSub],
    ['⏱ TIME ON SITE', time, timeSub],
    ['🔁 SAME DEVICE / IP', `${Math.max(many, 1)} number${many > 1 ? 's' : ''} · today`, '', <span key="p" className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10.5px] font-extrabold ${many >= 3 ? 'bg-rose-500/15 text-rose-500' : 'bg-emerald-500/15 text-emerald-600'}`}>{many >= 3 ? 'CAREFUL' : 'NORMAL'}</span>],
  ];
  return (
    <div className={box} data-testid="shield-where">
      <p className={head}>📍 WHERE IS THIS ORDER COMING FROM{w.order_no ? ` · order #${w.order_no}` : ''}</p>
      <div className="grid gap-2 lg:grid-cols-[minmax(220px,300px)_minmax(0,1fr)]">
        {big && mapSrc ? (
          <div className="relative h-[230px] overflow-hidden rounded-lg" data-testid="shield-map-live">
            <iframe title="map" src={mapSrc} className="h-full w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            <div className="absolute left-1.5 top-1.5 flex gap-1">
              <button type="button" onClick={() => setPin('to')} className={`rounded-md px-2 py-1 text-[11px] font-extrabold text-[#fff] shadow ${pin === 'to' ? 'bg-[#e11d48]' : 'bg-[#64748b]'}`}>📦 DELIVERY</button>
              {orig && <button type="button" onClick={() => setPin('from')} className={`rounded-md px-2 py-1 text-[11px] font-extrabold text-[#fff] shadow ${pin === 'from' ? 'bg-[#2563eb]' : 'bg-[#64748b]'}`}>📶 FROM</button>}
            </div>
            <button type="button" onClick={() => setBig(false)} className="absolute right-1.5 top-1.5 rounded-md bg-[#0f172a] px-2 py-1 text-[11px] font-extrabold text-[#fff] shadow" title="Back to the small map">✕</button>
          </div>
        ) : (
          <button type="button" onClick={() => { if (mapSrc) { setPin('to'); setBig(true); } }} className="relative block w-full text-left leading-[0]" data-testid="shield-map-open" title="Open the map here">
            <BdMap from={fromP} to={toP} fromName={fromName} toName={toName} abroad={abroad} />
            {mapSrc && <span className="absolute bottom-1.5 right-1.5 rounded-md bg-[#2563eb] px-2 py-1 text-[11px] font-extrabold text-[#fff] shadow">🗺 TAP TO OPEN MAP</span>}
          </button>
        )}
        <div className="min-w-0">
          <div className="grid gap-2 sm:grid-cols-2">
            {cells.map(([l, v, s, extra]) => (
              <div key={l} className="rounded-lg border border-white/[0.08] p-2.5">
                <small className="block text-[9.5px] font-extrabold tracking-wider text-slate-400">{l}</small>
                <b className="block text-[13.5px] text-white">{v}</b>
                {s && <span className="text-[11px] text-slate-400">{s}</span>}
                {extra}
              </div>
            ))}
          </div>
          {note && <p className={`mt-2 rounded-lg border px-3 py-2 text-[12.5px] font-bold ${tone[note[1] as keyof typeof tone]}`}>{note[0]}</p>}
        </div>
      </div>
    </div>
  );
};
