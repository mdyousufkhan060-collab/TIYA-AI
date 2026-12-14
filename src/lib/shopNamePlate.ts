/**
 * 🔒 Dec 14 2026 (owner OK, mockup shop_link_name_plate_mockup): every shop's LINK NAME PLATE — the picture Facebook,
 * WhatsApp, Messenger and Telegram show when the shop's link is shared: logo, shop name, tagline, ✓ Verified shop (only
 * when verified), what it sells, "Cash on delivery" and the address, in the shop's own colour. 1200×630 JPEG (WhatsApp
 * shows JPEG reliably; WebP often not). Made by itself in the owner's / staff's browser when the shop admin opens, and
 * made again only when name, tagline, logo, colour, verified or categories change. Saved in store-media/<shop>/ and in
 * stores.seo.og_plate; api/shop.js uses it for the home link (product links keep the product photo). Own file.
 */
import { supabase } from './supabase';

type S = { id: string; name: string; slug: string; tagline?: string | null; logo_url?: string | null; color?: string | null; verified?: boolean | null;
  custom_domain?: string | null; domain_ready?: boolean | null; seo?: Record<string, unknown> | null };

const busy = new Set<string>();

function hash(t: string): string { let h = 5381; for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
function loadImg(u: string): Promise<HTMLImageElement | null> {
  return new Promise((ok) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = () => ok(null); i.src = u; setTimeout(() => ok(null), 8000); });
}
function fit(x: CanvasRenderingContext2D, t: string, max: number, size: number, weight = 800): number {
  let s = size; do { x.font = `${weight} ${s}px "Plus Jakarta Sans", "Noto Sans Bengali", system-ui, Arial, sans-serif`; if (x.measureText(t).width <= max) break; s -= 4; } while (s > 28);
  return s;
}

export async function ensureNamePlate(s: S): Promise<void> {
  // Dec 14 2026 20:36 (owner: first banner = link picture): the SERVER (og-plates, hourly) now makes every shop's picture,
  // so the browser no longer makes one (two makers would fight). Kept for reference.
  if (s || !s) return;
  if (!s?.id || busy.has(s.id)) return;
  busy.add(s.id);
  try {
    const { data: cats } = await supabase.from('store_categories').select('name,parent_id').eq('store_id', s.id).is('parent_id', null).order('sort').limit(3);
    const sells = ((cats as Array<{ name: string }>) || []).map((c) => c.name).filter(Boolean).join(' · ');
    const host = s.custom_domain && s.domain_ready ? s.custom_domain : `${s.slug}.myrosebd.com`;
    const color = /^#[0-9a-f]{6}$/i.test(String(s.color || '')) ? String(s.color) : '#0f172a';
    const key = hash([s.name, s.tagline, s.logo_url, color, s.verified ? 1 : 0, sells, host, 'v1'].join('|'));
    const seo = (s.seo || {}) as Record<string, unknown>;
    if (seo.og_plate && seo.og_plate_key === key) return;

    const c = document.createElement('canvas'); c.width = 1200; c.height = 630;
    const x = c.getContext('2d')!;
    // background: the shop colour, darker at the bottom
    const g = x.createLinearGradient(0, 0, 1200, 630); g.addColorStop(0, color); g.addColorStop(1, '#0b0b10');
    x.fillStyle = g; x.fillRect(0, 0, 1200, 630);
    x.fillStyle = 'rgba(255,255,255,0.06)'; x.beginPath(); x.arc(1080, 80, 260, 0, Math.PI * 2); x.fill();
    // logo tile
    const L = 190, lx = 90, ly = 150;
    x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(lx, ly, L, L, 36); x.fill();
    const logo = s.logo_url ? await loadImg(s.logo_url) : null;
    if (logo) { const k = Math.min((L - 30) / logo.width, (L - 30) / logo.height); const w = logo.width * k, h = logo.height * k; x.drawImage(logo, lx + (L - w) / 2, ly + (L - h) / 2, w, h); }
    else { x.fillStyle = color; x.font = '800 84px system-ui, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s.name.slice(0, 2).toUpperCase(), lx + L / 2, ly + L / 2 + 4); x.textAlign = 'left'; }
    // name, verified, tagline
    const tx = lx + L + 50, tw = 1200 - tx - 70;
    x.fillStyle = '#ffffff'; x.textBaseline = 'alphabetic';
    const ns = fit(x, s.name, tw, 92); x.fillText(s.name, tx, ly + 70 + ns * 0.1);
    let y = ly + 120;
    if (s.verified) {
      x.font = '700 30px system-ui, Arial'; const t = '✓ Verified shop', w = x.measureText(t).width + 36;
      x.fillStyle = '#16a34a'; x.beginPath(); x.roundRect(tx, y - 4, w, 46, 23); x.fill(); x.fillStyle = '#fff'; x.fillText(t, tx + 18, y + 30); y += 70;
    } else y += 20;
    if (s.tagline) { x.fillStyle = 'rgba(255,255,255,0.85)'; fit(x, s.tagline, tw, 40, 600); x.fillText(s.tagline, tx, y + 22); }
    // bottom line: what it sells · cash on delivery, and the address
    x.fillStyle = 'rgba(255,255,255,0.75)'; const line = `🛒 ${sells ? sells + ' · ' : ''}Cash on delivery`; fit(x, line, 760, 32, 600); x.fillText(line, 90, 545);
    x.fillStyle = '#ffffff'; fit(x, host, 360, 32, 700); x.textAlign = 'right'; x.fillText(host, 1130, 545); x.textAlign = 'left';

    const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/jpeg', 0.88));
    if (!blob) return;
    const path = `${s.id}/og-plate-${key}.jpg`;
    const { error } = await supabase.storage.from('store-media').upload(path, blob, { contentType: 'image/jpeg', upsert: true, cacheControl: '31536000' });
    if (error) return;
    const url = supabase.storage.from('store-media').getPublicUrl(path).data.publicUrl;
    const { data: fresh } = await supabase.from('stores').select('seo').eq('id', s.id).maybeSingle();
    await supabase.from('stores').update({ seo: { ...(((fresh as { seo?: Record<string, unknown> } | null)?.seo) || {}), og_plate: url, og_plate_key: key } }).eq('id', s.id);
  } catch { /* never block the admin */ } finally { busy.delete(s.id); }
}
