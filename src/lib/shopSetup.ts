/**
 * 🔒 Dec 18 2026 (owner: "আরো ইন্টেলিজেন্ট"): shop_control action setup_status — ROSE looks at the owner's REAL shop before
 * teaching, so she never asks what she can see and never makes them repeat: what is done and what is left (publish, free
 * address, own domain, logo, products, payment numbers, delivery charge, courier). Owner's own shop only (RLS). Own file.
 */
import { ownPicture } from './agentRead'; // 🔒 Dec 31 2026 11:59: samples are not his work
import { supabase } from './supabase';

type S = {
  id: string; name: string; slug: string; published: boolean; suspended: boolean; subdomain_ready?: boolean; custom_domain?: string | null; domain_ready?: boolean;
  logo_url?: string | null; pay_numbers?: Record<string, unknown> | null; delivery_inside?: number | null; delivery_outside?: number | null; phone?: string | null; banners?: Array<{ img?: string }> | null;
};

export async function shopSetupStatus(storeId: string): Promise<Record<string, unknown>> {
  const { data } = await supabase.from('stores').select('id,name,slug,published,suspended,subdomain_ready,custom_domain,domain_ready,logo_url,pay_numbers,delivery_inside,delivery_outside,phone,banners').eq('id', storeId).maybeSingle();
  const s = data as S | null;
  if (!s) return { ok: false, instruction: 'Say the shop could not be read right now.' };
  const [{ data: pr }, { data: cr }, { count: orders }] = await Promise.all([
    supabase.from('store_products').select('images').eq('store_id', s.id).eq('active', true).limit(1000),
    supabase.rpc('courier_status', { p_store: s.id }),
    supabase.from('store_orders').select('id', { count: 'exact', head: true }).eq('store_id', s.id),
  ]);
  const pays = Object.entries(s.pay_numbers || {}).filter(([, v]) => v && String(typeof v === 'object' ? JSON.stringify(v) : v).replace(/[^0-9]/g, '').length >= 5).map(([k]) => k);
  const domain = !s.custom_domain ? 'none' : s.domain_ready ? `LIVE https://${s.custom_domain}` : `WAITING ${s.custom_domain} (records not seen yet — 5.2 DOMAIN › CHECK)`;
  const status = {
    shop: s.name,
    published: s.published,
    paused: s.suspended,
    free_address: s.subdomain_ready ? `${s.slug}.myrosebd.com (on)` : s.published ? 'turning on' : `${s.slug}.myrosebd.com after PUBLISH`,
    own_domain: domain,
    logo: Boolean(s.logo_url),
    products: (pr || []).length,
    products_he_put_in_himself: (pr || []).filter((x) => ownPicture((x as { images?: string[] | null }).images?.[0])).length,
    ready_made_sample_products: (pr || []).filter((x) => !ownPicture((x as { images?: string[] | null }).images?.[0])).length,
    own_banner: (Array.isArray(s.banners) ? s.banners : []).some((b) => ownPicture(b?.img)),
    payment_numbers: pays.length ? pays : 'none yet (cash on delivery works)',
    delivery_charge: s.delivery_inside != null || s.delivery_outside != null,
    courier: ((cr as Array<{ courier: string }>) || []).map((x) => x.courier),
    orders_so_far: orders ?? 0,
  };
  return {
    ok: true,
    status,
    instruction: 'Sample products came with the shop: never say he uploaded them. This is what is really set in his shop now. Do not read it out as a list. Use it to know where he is: skip what is done (you may praise it in a few words), and help with what he asked; if he asked what is left, name only the next one or two things and offer to open that bar.',
  };
}
