// Books a store order with the store owner's courier (Steadfast now), and (Dec 3 2026) brings Steadfast's delivery
// status back to the shop's orders (action "sync"). Courier keys never leave the server: the app cannot read
// store_courier_keys.
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const out = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const SF = 'https://portal.packzy.com/api/v1';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return out({ error: 'POST only' }, 405);
  try {
    const auth = req.headers.get('Authorization') || '';
    const url = Deno.env.get('SUPABASE_URL')!;
    const user = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } } });
    const body = await req.json();
    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const allowed = async (store: string) => {
      const [{ data: own }, { data: can }] = await Promise.all([
        user.rpc('is_store_owner', { p_store: store }),
        user.rpc('store_can', { p_store: store, p_area: 'orders_write' }),
      ]);
      return Boolean(own || can);
    };

    // Dec 3 2026 5:08 PM (owner): delivery status from Steadfast → the shop's orders (delivered / returned)
    if (body.action === 'sync') {
      const store = String(body.store_id || '');
      if (!store || !(await allowed(store))) return out({ error: 'Your role cannot do this' }, 403);
      const { data: k } = await admin.from('store_courier_keys').select('*').eq('store_id', store).eq('courier', 'steadfast').maybeSingle();
      if (!k) return out({ ok: true, checked: 0, changed: 0 });
      const { data: list } = await admin.from('store_orders').select('id,tracking,status').eq('store_id', store).eq('courier', 'steadfast')
        .in('status', ['packed', 'shipped']).neq('tracking', '').order('created_at', { ascending: false }).limit(60);
      let changed = 0;
      for (const o of list || []) {
        const r = await fetch(`${SF}/status_by_trackingcode/${encodeURIComponent(o.tracking)}`, { headers: { 'Api-Key': k.api_key, 'Secret-Key': k.secret_key } });
        const j = await r.json().catch(() => ({}));
        const ds = String((j as { delivery_status?: string }).delivery_status || '').toLowerCase();
        const to = /^(delivered|partial_delivered)/.test(ds) ? 'delivered' : /^cancelled/.test(ds) ? 'returned' : /in_review|pending|hold/.test(ds) ? 'shipped' : '';
        if (to && to !== o.status) {
          await admin.from('store_orders').update({ status: to, updated_at: new Date().toISOString() }).eq('id', o.id);
          changed++;
        }
      }
      return out({ ok: true, checked: (list || []).length, changed });
    }

    const { order_id, courier = 'steadfast', note = '' } = body;
    if (!order_id) return out({ error: 'order_id is needed' }, 400);
    // RLS: the caller sees the order only if they own the store or work there.
    const { data: o, error } = await user.from('store_orders').select('*').eq('id', order_id).maybeSingle();
    if (error || !o) return out({ error: 'Order not found' }, 404);
    // only the owner or staff allowed to change orders (MANAGER) may book a courier
    if (!(await allowed(o.store_id))) return out({ error: 'Your role cannot book a courier' }, 403);
    if (o.tracking) return out({ error: 'Already booked: ' + o.tracking }, 409);
    const { data: k } = await admin.from('store_courier_keys').select('*').eq('store_id', o.store_id).eq('courier', courier).maybeSingle();
    if (!k) return out({ error: 'Connect ' + courier + ' first in DELIVERY & COURIER' }, 400);
    if (courier !== 'steadfast') return out({ error: 'Only Steadfast booking works now. Others come next.' }, 400);
    // Dec 3 2026: the courier collects only what is still unpaid (an advance / paid order is not charged twice)
    const total = Number(o.total) || 0;
    const cod = o.payment_status === 'paid' ? 0 : Math.max(0, Math.round(total - (Number(o.paid_amount) || 0)));
    const address = [o.address, o.upazila, o.district].filter(Boolean).join(', ').slice(0, 250);
    const r = await fetch(`${SF}/create_order`, {
      method: 'POST',
      headers: { 'Api-Key': k.api_key, 'Secret-Key': k.secret_key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ invoice: String(o.order_no) + '-' + String(o.id).slice(0, 6), recipient_name: o.customer_name, recipient_phone: o.phone, recipient_address: address, cod_amount: cod, note: String(note || o.note || '').slice(0, 200) }),
    });
    const j = await r.json().catch(() => ({}));
    const c = (j && (j as any).consignment) || {};
    if (!r.ok || !c.tracking_code) return out({ error: (j as any).message || 'Steadfast did not accept the parcel' }, 502);
    const tracking = String(c.tracking_code);
    await admin.from('store_orders').update({ courier: 'steadfast', tracking, status: o.status === 'new' || o.status === 'confirmed' ? 'packed' : o.status, updated_at: new Date().toISOString() }).eq('id', o.id);
    return out({ ok: true, courier: 'steadfast', tracking, consignment_id: c.consignment_id, cod });
  } catch (e) {
    return out({ error: String((e as Error).message || e) }, 500);
  }
});
