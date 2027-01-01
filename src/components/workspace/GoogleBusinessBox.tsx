/**
 * LOCKED (owner OK, Dec 10 2026 · shop_admin_seo_google_checklist_mockup): the "Google Business Profile" step inside
 * the shop admin's 04 Website › SEO checklist. The shop's own facts are filled in with COPY buttons, MAKE 3 PHOTOS
 * draws a cover, a logo square and a product photo from the shop's own logo and products (downloaded to the device),
 * OPEN GOOGLE opens business.google.com/create, and I'M DONE ✓ marks the step (stores.seo.gbp_done).
 * The profile itself must be the owner's (Google sends the code to his phone); we only make it a 10-minute job.
 * Same in the demo admin, customers' own admin and the admin inside ROSE (one AdminFrame). Own file.
 */
import React, { useState } from 'react';
import { shopSite } from '../../lib/shopSite'; // Jan 1 2027: the address that really opens

type Shop = {
  name: string; tagline: string; logo_url: string; color: string; city: string; phone: string; whatsapp?: string;
  address: string; template: string; slug: string; custom_domain?: string | null; domain_ready?: boolean;
};

const CATEGORY: Array<[RegExp, string]> = [
  [/fashion|cloth|dress|shirt|saree|pant|hoodie|পোশাক/i, 'Clothing store'],
  [/food|restaurant|kitchen|খাবার/i, 'Food products supplier'],
  [/cake|bakery|gift|কেক/i, 'Cake shop'],
  [/grocery|sodai|bazar|sotadari|বাজার/i, 'Grocery store'],
  [/furniture|home|nest|ফার্নিচার/i, 'Furniture store'],
  [/pharma|medi|ফার্মেসি/i, 'Pharmacy'],
  [/print|pack/i, 'Printing service'],
  [/beauty|glow|cosmetic|বিউটি/i, 'Beauty supply store'],
  [/gadget|electronic|mobile|গ্যাজেট/i, 'Electronics store'],
  [/islam|noor|ইসলাম/i, 'Islamic goods store'],
  [/book|boi|বই/i, 'Book store'],
  [/tour|travel|ট্যুর/i, 'Travel agency'],
];

export function siteOf(s: Shop): string {
  return s.custom_domain && s.domain_ready ? `https://${s.custom_domain}` : `https://${shopSite(s)}`;
}

function categoryOf(s: Shop): string {
  const t = `${s.template} ${s.name} ${s.tagline}`;
  return CATEGORY.find(([re]) => re.test(t))?.[1] || 'Online shop';
}

function descOf(s: Shop): string {
  const what = s.tagline ? `${s.tagline}. ` : '';
  return `${s.name} is an online shop in ${s.city || 'Bangladesh'}. ${what}Order on our website or by call / WhatsApp, with home delivery across Bangladesh and cash on delivery.`.slice(0, 740);
}

function loadImg(src: string): Promise<HTMLImageElement | null> {
  return new Promise((res) => {
    if (!src) return res(null);
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.onload = () => res(im);
    im.onerror = () => res(null);
    im.src = src;
  });
}

function save(cv: HTMLCanvasElement, name: string) {
  try {
    const a = document.createElement('a');
    a.href = cv.toDataURL('image/jpeg', 0.92);
    a.download = name;
    a.click();
  } catch { /* a photo from another site blocked the download: skip it */ }
}

function fitText(g: CanvasRenderingContext2D, t: string, max: number, size: number, weight = 800): number {
  let s = size;
  do { g.font = `${weight} ${s}px Poppins, Arial, sans-serif`; s -= 2; } while (g.measureText(t).width > max && s > 20);
  return s;
}

/** cover 1600×900 · logo 800×800 · product photo 1200×900, from the shop's own logo and products */
async function makePhotos(s: Shop, productImgs: string[]): Promise<number> {
  const color = s.color || '#7c3aed';
  const logo = await loadImg(s.logo_url);
  let made = 0;
  // cover
  {
    const cv = document.createElement('canvas'); cv.width = 1600; cv.height = 900;
    const g = cv.getContext('2d')!;
    const gr = g.createLinearGradient(0, 0, 1600, 900); gr.addColorStop(0, '#0b1638'); gr.addColorStop(1, color);
    g.fillStyle = gr; g.fillRect(0, 0, 1600, 900);
    let x = 120;
    if (logo) { g.save(); g.beginPath(); g.arc(270, 450, 150, 0, 7); g.fillStyle = '#fff'; g.fill(); g.clip(); g.drawImage(logo, 130, 310, 280, 280); g.restore(); x = 480; }
    g.fillStyle = '#fff'; fitText(g, s.name, 1600 - x - 100, 110); g.fillText(s.name, x, 430);
    g.fillStyle = '#e2e8f0'; fitText(g, s.tagline || 'Online shop', 1600 - x - 100, 46, 600); g.fillText(s.tagline || 'Online shop', x, 510);
    g.fillStyle = '#7dd3fc'; g.font = '600 40px Poppins, Arial, sans-serif'; g.fillText(`${siteOf(s).replace('https://', '')}${s.phone ? '  ·  ' + s.phone : ''}`, x, 590);
    save(cv, `1-${s.slug}-cover.jpg`); made++;
  }
  // logo
  if (logo) {
    const cv = document.createElement('canvas'); cv.width = 800; cv.height = 800;
    const g = cv.getContext('2d')!; g.fillStyle = '#ffffff'; g.fillRect(0, 0, 800, 800);
    const r = Math.min(640 / logo.width, 640 / logo.height); const w = logo.width * r, h = logo.height * r;
    g.drawImage(logo, (800 - w) / 2, (800 - h) / 2, w, h);
    save(cv, `2-${s.slug}-logo.jpg`); made++;
  }
  // products
  const pics = (await Promise.all(productImgs.slice(0, 4).map(loadImg))).filter(Boolean) as HTMLImageElement[];
  if (pics.length) {
    const cv = document.createElement('canvas'); cv.width = 1200; cv.height = 900;
    const g = cv.getContext('2d')!; g.fillStyle = '#f8fafc'; g.fillRect(0, 0, 1200, 900);
    const cells = pics.length === 1 ? [[0, 0, 1200, 760]] : [[0, 0, 600, 380], [600, 0, 600, 380], [0, 380, 600, 380], [600, 380, 600, 380]];
    pics.slice(0, cells.length).forEach((im, i) => {
      const [cx, cy, cw, ch] = cells[i];
      const r = Math.max(cw / im.width, ch / im.height); const w = im.width * r, h = im.height * r;
      g.save(); g.beginPath(); g.rect(cx + 6, cy + 6, cw - 12, ch - 12); g.clip(); g.drawImage(im, cx + (cw - w) / 2, cy + (ch - h) / 2, w, h); g.restore();
    });
    g.fillStyle = color; g.fillRect(0, 760, 1200, 140);
    g.fillStyle = '#fff'; fitText(g, s.name, 700, 54); g.fillText(s.name, 40, 845);
    g.font = '600 34px Poppins, Arial, sans-serif'; g.textAlign = 'right'; g.fillText(siteOf(s).replace('https://', ''), 1160, 845);
    save(cv, `3-${s.slug}-products.jpg`); made++;
  }
  return made;
}

export const GoogleBusinessBox: React.FC<{ shop: Shop; productImgs: string[]; done: boolean; onDone: (v: boolean) => void }> = ({ shop, productImgs, done, onDone }) => {
  const [copied, setCopied] = useState('');
  const [msg, setMsg] = useState('');
  const phone = shop.whatsapp || shop.phone || '';
  const rows: Array<[string, string]> = [
    ['Business name', shop.name],
    ['Category', categoryOf(shop)],
    ['Phone', phone],
    ['Website', siteOf(shop)],
    ['WhatsApp link', phone ? `https://wa.me/88${phone.replace(/\D/g, '').replace(/^88/, '')}` : ''],
    ['Service area', shop.city || 'Bangladesh'],
    ['Description', descOf(shop)],
  ];
  const copy = (k: string, v: string) => {
    void navigator.clipboard?.writeText(v).then(() => { setCopied(k); window.setTimeout(() => setCopied(''), 1400); });
  };
  return (
    <div className="mt-2 space-y-1.5 rounded-lg border border-white/10 bg-black/30 p-2.5">
      <p className="text-[11px] text-slate-400">1 · copy these &nbsp;2 · open Google &nbsp;3 · enter the code Google sends to your phone</p>
      {rows.filter(([, v]) => v).map(([k, v]) => (
        <div key={k} className="flex items-center gap-2">
          <span className="min-w-0 flex-1 text-[12px] text-slate-200"><span className="text-slate-400">{k}: </span><span className="line-clamp-2">{v}</span></span>
          <button type="button" onClick={() => copy(k, v)} className="shrink-0 rounded-md border border-white/20 px-2 py-1 text-[10.5px] font-bold text-white">{copied === k ? 'COPIED' : 'COPY'}</button>
        </div>
      ))}
      <div className="grid grid-cols-2 gap-1.5 pt-1">
        <button type="button" onClick={() => void makePhotos(shop, productImgs).then((n) => setMsg(n ? `${n} photos saved to your Downloads. Use 1 as cover, 2 as logo, 3 in Add photos.` : 'Could not make the photos here.'))} className="h-9 rounded-lg border border-white/20 text-[11px] font-bold text-white">MAKE 3 PHOTOS</button>
        <a href="https://business.google.com/create" target="_blank" rel="noreferrer" className="flex h-9 items-center justify-center rounded-lg bg-blue-600 text-[11px] font-bold text-white">OPEN GOOGLE ↗</a>
      </div>
      <button type="button" onClick={() => onDone(!done)} className={`h-9 w-full rounded-lg text-[11px] font-bold text-white ${done ? 'bg-slate-600' : 'bg-emerald-600'}`}>{done ? 'DONE ✓ (tap to undo)' : "I'M DONE ✓"}</button>
      {msg && <p className="text-[11.5px] text-teal-200">{msg}</p>}
      <p className="text-[10.5px] text-slate-500">Google asks: a place customers visit? → No (online shop). Verify → code by SMS to your phone. It can take up to 5 days.</p>
    </div>
  );
};
