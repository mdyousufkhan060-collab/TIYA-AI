// Books a store order with the store owner's courier (Steadfast, Pathao, RedX — Dec 13 2026), and (Dec 3 2026) brings Steadfast's delivery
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
      // 🔒 Dec 18 2026 (owner): Pathao and RedX delivery status come back too (was Steadfast only)
      const { data: keys } = await admin.from('store_courier_keys').select('*').eq('store_id', store).in('courier', ['steadfast', 'pathao', 'redx']);
      const map = (raw: string) => {
        const ds = raw.toLowerCase().replace(/[\s-]+/g, '_');
        return /^(partial_)?deliver/.test(ds) ? 'delivered' : /return|cancel/.test(ds) ? 'returned' : /pick|transit|in_review|pending|hold|hub|assigned|on_the_way|ready_for_delivery/.test(ds) ? 'shipped' : '';
      };
      let checked = 0, changed = 0;
      for (const k of keys || []) {
        const { data: list } = await admin.from('store_orders').select('id,tracking,status').eq('store_id', store).eq('courier', k.courier)
          .in('status', ['packed', 'shipped']).neq('tracking', '').order('created_at', { ascending: false }).limit(60);
        if (!list?.length) continue;
        let look: (t: string) => Promise<string> = async () => '';
        if (k.courier === 'steadfast') {
          look = async (t) => { const r = await fetch(`${SF}/status_by_trackingcode/${encodeURIComponent(t)}`, { headers: { 'Api-Key': k.api_key, 'Secret-Key': k.secret_key } }); const j = await r.json().catch(() => ({})); return String((j as any).delivery_status || ''); };
        } else if (k.courier === 'pathao') {
          const ex = (k.extra || {}) as Record<string, string>;
          const PA = 'https://api-hermes.pathao.com/aladdin/api/v1';
          const t = await fetch(`${PA}/issue-token`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ client_id: k.api_key, client_secret: k.secret_key, grant_type: 'password', username: ex.username, password: ex.password }) }).catch(() => null);
          const token = t ? ((await t.json().catch(() => ({}))) as any).access_token : '';
          if (!token) continue;
          look = async (c) => { const r = await fetch(`${PA}/orders/${encodeURIComponent(c)}/info`, { headers: { Authorization: `Bearer ${token}` } }); const j = await r.json().catch(() => ({})); const d = (j as any).data || {}; return String(d.order_status_slug || d.order_status || ''); };
        } else {
          const RX = 'https://openapi.redx.com.bd/v1.0.0-beta';
          const tok = /^bearer /i.test(k.api_key) ? k.api_key : `Bearer ${k.api_key}`;
          look = async (t) => { const r = await fetch(`${RX}/parcel/info/${encodeURIComponent(t)}`, { headers: { 'API-ACCESS-TOKEN': tok } }); const j = await r.json().catch(() => ({})); return String((j as any).parcel?.status || (j as any).status || ''); };
        }
        for (const o of list) {
          checked++;
          const to = map(await look(o.tracking).catch(() => ''));
          if (to && to !== o.status) {
            await admin.from('store_orders').update({ status: to, updated_at: new Date().toISOString() }).eq('id', o.id);
            changed++;
          }
        }
      }
      return out({ ok: true, checked, changed });
    }

    // 🔒 Dec 13 2026 15:09 (owner OK, courier-mockup): Steadfast, Pathao and RedX all book for real. ARIN's server job
    // (courier-arin) calls this with the service key for shops whose owner chose "Always send" (internal:true).
    const { order_id, note = '' } = body;
    if (!order_id) return out({ error: 'order_id is needed' }, 400);
    const internal = auth === `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`;
    // RLS: the caller sees the order only if they own the store or work there.
    const { data: o, error } = await (internal ? admin : user).from('store_orders').select('*').eq('id', order_id).maybeSingle();
    if (error || !o) return out({ error: 'Order not found' }, 404);
    // only the owner or staff allowed to change orders (MANAGER) may book a courier
    if (!internal && !(await allowed(o.store_id))) return out({ error: 'Your role cannot book a courier' }, 403);
    if (o.tracking) return out({ error: 'Already booked: ' + o.tracking }, 409);
    // 🔒 Dec 28 2026 23:29 (owner): a partner shop's order of MY ROSE FASHION goes only with MY ROSE FASHION's courier
    const { data: theirs } = await admin.rpc('fashion_parcel', { p_order: order_id });
    if (theirs === true) return out({ error: 'This order was sent to MY ROSE FASHION. They give it to the courier.' }, 409);
    let courier = String(body.courier || '');
    if (!courier) { // no courier named → the shop's DEFAULT one
      const { data: d } = await admin.from('store_courier_keys').select('courier').eq('store_id', o.store_id).order('is_default', { ascending: false }).limit(1).maybeSingle();
      courier = (d as { courier?: string } | null)?.courier || 'steadfast';
    }
    const { data: k } = await admin.from('store_courier_keys').select('*').eq('store_id', o.store_id).eq('courier', courier).maybeSingle();
    if (!k) return out({ error: 'Connect ' + courier + ' first in DELIVERY & COURIER' }, 400);
    if (!['steadfast', 'pathao', 'redx'].includes(courier)) return out({ error: courier + ' booking comes next. Use Steadfast, Pathao or RedX.' }, 400);
    // Dec 3 2026: the courier collects only what is still unpaid (an advance / paid order is not charged twice)
    const total = Number(o.total) || 0;
    const cod = o.payment_status === 'paid' ? 0 : Math.max(0, Math.round(total - (Number(o.paid_amount) || 0)));
    const address = [o.address, o.upazila, o.district].filter(Boolean).join(', ').slice(0, 220);
    const invoice = String(o.order_no) + '-' + String(o.id).slice(0, 6);
    const items = Array.isArray(o.items) ? o.items as Array<{ name?: string; q?: number }> : [];
    const qty = Math.max(1, items.reduce((n, i) => n + (Number(i.q) || 1), 0));
    const kg = Math.min(10, Math.max(0.5, Number(o.weight_kg) || 0.5));
    const what = items.map((i) => `${i.name || ''}${Number(i.q) > 1 ? ' x' + i.q : ''}`).join(', ').slice(0, 200);
    const ex = (k.extra || {}) as Record<string, string>;
    // 🔒 Dec 29 2026 00:14 (owner, every shop): the customer looks at the product while the delivery man waits
    const word = ('Let the customer check the product before receiving. ' + String(note || o.note || '')).slice(0, 200);
    let tracking = '', consignment = '';
    if (courier === 'steadfast') {
      const r = await fetch(`${SF}/create_order`, {
        method: 'POST',
        headers: { 'Api-Key': k.api_key, 'Secret-Key': k.secret_key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ invoice, recipient_name: o.customer_name, recipient_phone: o.phone, recipient_address: address, cod_amount: cod, note: word }),
      });
      const j = await r.json().catch(() => ({}));
      const c = (j && (j as any).consignment) || {};
      if (!r.ok || !c.tracking_code) return out({ error: (j as any).message || 'Steadfast did not accept the parcel' }, 502);
      tracking = String(c.tracking_code); consignment = String(c.consignment_id || '');
    } else if (courier === 'pathao') {
      // Pathao merchant API: token from the shop's own Client ID / Secret + merchant login, then the order.
      // City / zone / area are left out: Pathao finds them from the address.
      if (!ex.username || !ex.password || !ex.store_id) return out({ error: 'Pathao: fill Merchant email, password and Store ID in DELIVERY & COURIER' }, 400);
      const PA = 'https://api-hermes.pathao.com/aladdin/api/v1';
      const t = await fetch(`${PA}/issue-token`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ client_id: k.api_key, client_secret: k.secret_key, grant_type: 'password', username: ex.username, password: ex.password }) });
      const tj = await t.json().catch(() => ({}));
      const token = (tj as any).access_token;
      if (!t.ok || !token) return out({ error: 'Pathao login failed — check the Pathao keys in DELIVERY & COURIER' }, 502);
      const r = await fetch(`${PA}/orders`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ store_id: Number(ex.store_id), merchant_order_id: invoice, recipient_name: String(o.customer_name || '').slice(0, 100),
          recipient_phone: String(o.phone || '').replace(/\D/g, '').replace(/^88/, ''), recipient_address: address.length >= 10 ? address : address + ', Bangladesh',
          delivery_type: 48, item_type: 2, item_quantity: qty, item_weight: kg, amount_to_collect: cod, item_description: what, special_instruction: word }),
      });
      const j = await r.json().catch(() => ({}));
      const d = (j as any).data || {};
      if (!r.ok || !d.consignment_id) return out({ error: (j as any).message || 'Pathao did not accept the parcel' }, 502);
      tracking = String(d.consignment_id); consignment = tracking;
    } else {
      // RedX open API: the delivery area id comes from RedX's own area list for the order's district (thana name matched).
      const RX = 'https://openapi.redx.com.bd/v1.0.0-beta';
      const tok = /^bearer /i.test(k.api_key) ? k.api_key : `Bearer ${k.api_key}`;
      const h = { 'API-ACCESS-TOKEN': tok, 'Content-Type': 'application/json' };
      const dist = String(o.district || '').trim();
      if (!dist) return out({ error: 'RedX needs the district — set it on the order first' }, 400);
      const ar = await fetch(`${RX}/areas?district_name=${encodeURIComponent(dist)}`, { headers: h });
      const aj = await ar.json().catch(() => ({}));
      const areas = ((aj as any).areas || []) as Array<{ id: number; name: string }>;
      if (!areas.length) return out({ error: `RedX has no area list for ${dist}` }, 502);
      const up = String(o.upazila || '').toLowerCase().replace(/[^a-z]/g, '');
      const area = (up && areas.find((a) => a.name.toLowerCase().replace(/[^a-z]/g, '').includes(up))) || areas[0];
      const r = await fetch(`${RX}/parcel`, {
        method: 'POST', headers: h,
        body: JSON.stringify({ customer_name: o.customer_name, customer_phone: String(o.phone || '').replace(/\D/g, '').replace(/^88/, ''), delivery_area: area.name, delivery_area_id: area.id,
          customer_address: address, merchant_invoice_id: invoice, cash_collection_amount: String(cod), parcel_weight: Math.round(kg * 1000), instruction: word,
          value: Math.round(total), ...(ex.pickup_store_id ? { pickup_store_id: Number(ex.pickup_store_id) } : {}) }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !(j as any).tracking_id) return out({ error: (j as any).message || 'RedX did not accept the parcel' }, 502);
      tracking = String((j as any).tracking_id); consignment = tracking;
    }
    await admin.from('store_orders').update({ courier, tracking, status: o.status === 'new' || o.status === 'confirmed' ? 'packed' : o.status, updated_at: new Date().toISOString() }).eq('id', o.id);
    return out({ ok: true, courier, tracking, consignment_id: consignment, cod });
  } catch (e) {
    return out({ error: String((e as Error).message || e) }, 500);
  }
});
