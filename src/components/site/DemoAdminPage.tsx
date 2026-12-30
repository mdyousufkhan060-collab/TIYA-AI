import { demoPay } from './demoPay';
import React, { useEffect, useState } from 'react';
import { loadDemos, StorePanel } from '../workspace/StorePanel';
import { makeDemoDb } from '../../lib/demoDb';
import { demoOwn } from '../../lib/demoSeed'; // 🔒 Dec 27 2026: each product's own choices
import { demoWords } from '../../lib/demoWords'; // 🔒 Dec 27 2026: sample texts name this shop's own products

/**
 * myrosebd.com/demo-admin?s=fashionhub — the demo shop's admin.
 * It is the very same WEBSITE ADMIN that real shops and ROSE use (same code), running on sample data,
 * so the demo always looks and works exactly like the real thing. Nothing is saved.
 */
const NAMES = ['Rahim Uddin', 'Nusrat Jahan', 'Karim Ahmed', 'Sadia Islam', 'Tanvir Hasan', 'Mim Akter', 'Arif Hossain', 'Ruma Begum', 'Shakil Khan', 'Farzana Yasmin'];
const PLACES = [['Dhaka', 'Mirpur'], ['Dhaka', 'Uttara'], ['Chattogram', 'Panchlaish'], ['Gazipur', 'Tongi'], ['Sylhet', 'Zindabazar'], ['Khulna', 'Sonadanga']];

function demoShield() {
  const settings: Record<string, any> = {
    on: true, one_per_hours: 24, max_per_hour: 3, otp: 'risky', advance: true, advance_amount: 150, otp_score: 40, block_score: 80, network: true, courier: true,
    courier_min: 60, vpn: false, foreign_cod: true, max_cod: 5000, speed: true, trap: true, trusted: true,
    block_msg_bn: 'দুঃখিত, এই অর্ডারটি নেওয়া যাচ্ছে না। দোকানে কল করুন।', block_msg_en: "Sorry, this order can't be placed. Please call the shop.",
  };
  const ago = (m: number) => new Date(Date.now() - m * 60000).toISOString();
  const checks = [
    { id: 'c1', at: ago(12), phone: '01712345321', email: '', name: 'Test Asdf', ip: '103.92.84.10', device: 'd9x2k1-a7f3', country: 'BD', total: 7400, payment: 'cod', risk: 100, action: 'block', reasons: ['4 orders from this phone/device in an hour', 'name looks fake'], order_no: null, reviewed: '' },
    { id: 'c2', at: ago(45), phone: '01998765840', email: '', name: 'Rakib Hasan', ip: '37.111.200.4', device: 'd3kq81-b2c9', country: 'BD', total: 2350, payment: 'cod', risk: 61, action: 'advance', reasons: ['ROSE shops: 3 delivered, 6 returned/cancelled'], order_no: null, reviewed: '' },
    { id: 'c3', at: ago(90), phone: '01811223344', email: '', name: 'Sumaiya Akter', ip: '103.4.145.2', device: 'd71mmz-c4d1', country: 'BD', total: 1290, payment: 'cod', risk: 45, action: 'otp_ok', reasons: ['form filled too fast'], order_no: 1047, reviewed: '' },
    { id: 'c4', at: ago(160), phone: '01755501234', email: '', name: 'Jamal Uddin', ip: '45.12.1.9', device: 'd0a8f2-e9e1', country: 'US', total: 3100, payment: 'cod', risk: 75, action: 'duplicate', reasons: ['an order from this phone or Gmail is still running'], order_no: null, reviewed: '' },
  ];
  const blocks: any[] = [{ id: 'b1', kind: 'phone', value: '01700011122', reason: 'returned 4 times', shared: true, added_by: 'demo@myrosebd.com', created_at: ago(3000) }];
  return {
    shield_get: () => ({ settings, sms: { provider: 'alpha', has_key: true, key_end: 'ab12', sender_id: '' }, courier: false, today: { blocked: 7, otp: 3, advance: 2, checked: 41 }, boss: true }),
    shield_checks: (a: { p_all?: boolean }) => (a.p_all ? checks : checks.filter((c) => c.risk > 0)),
    shield_blocklist: () => blocks,
    shield_save: (a: { p_settings?: Record<string, any> }) => Object.assign(settings, a.p_settings || {}),
    shield_block: (a: Record<string, any>) => { blocks.unshift({ id: 'b' + Date.now(), kind: a.p_kind, value: a.p_value, reason: a.p_reason || '', shared: a.p_shared !== false, added_by: 'demo@myrosebd.com', created_at: new Date().toISOString() }); return { ok: true }; },
    shield_unblock: (a: { p_id?: string }) => { const i = blocks.findIndex((b) => b.id === a.p_id); if (i >= 0) blocks.splice(i, 1); return null; },
    shield_review: (a: { p_id?: string; p_mark?: string }) => { const c = checks.find((x) => x.id === a.p_id); if (c) c.reviewed = a.p_mark || ''; return null; },
    store_sms_save: null,
  };
}

/** Dec 7 2026 22:58 (owner: no picture may be missing in the demo admin): a demo photo id → full Unsplash link */
const demoImg = (id: string, w: number) => (/^(https?:|data:|\/)/.test(id) ? id : `https://images.unsplash.com/${id}?auto=format&fit=crop&q=70&w=${w}`);

/** Dec 7 2026 22:58 (owner: the demo REVIEWS page was empty): sample buyer reviews, nothing is saved */
const DEMO_REVIEWS: Array<[string, number, string, string]> = [
  ['Rahim Uddin', 5, 'জিনিসের মান খুব ভালো, ছবির মতোই পেয়েছি। ডেলিভারিও দ্রুত।', 'ধন্যবাদ! আবার আসবেন।'],
  ['Nusrat Jahan', 4, 'যা চেয়েছি ঠিক তাই পেয়েছি, দাম একটু কম হলে ভালো হতো।', ''],
  ['Karim Ahmed', 5, 'দামের তুলনায় অনেক ভালো। দ্বিতীয়বার অর্ডার করলাম।', ''],
  ['Sadia Islam', 3, 'প্যাকেজিং আরও ভালো হতে পারত, তবে পণ্য ঠিক আছে।', 'পরামর্শের জন্য ধন্যবাদ, ঠিক করে নিচ্ছি।'],
  ['Tanvir Hasan', 5, 'Good product and fast delivery. Recommended!', ''],
  ['Mitu Akter', 2, 'প্যাকেটের এক কোণ চাপ খেয়েছিল।', ''],
  ['Jahid Hossain', 5, 'অসাধারণ! সবাইকে বলব।', ''],
  ['Farhana Rahman', 4, 'ভালো, তবে ডেলিভারিতে একদিন দেরি হয়েছে।', ''],
];

/** Dec 7 2026 23:06: sample website chats (visitor, minutes ago, lines) and INBOX messages for the demo admin */
const DEMO_CHAT: Array<[string, number, Array<['customer' | 'rose' | 'owner', string]>]> = [
  ['v-rahim-01r', 3, [['customer', '{0} কি পাওয়া যাবে?'], ['rose', 'জি, আছে। দাম {৳0} টাকা।'], ['customer', 'ঢাকায় কবে পাবো?']]],
  ['v-visitor-42a', 12, [['customer', 'ক্যাশ অন ডেলিভারি আছে?'], ['rose', 'জি, সারা দেশে ক্যাশ অন ডেলিভারি আছে।']]],
  ['v-farhana-9f', 70, [['customer', 'ঢাকার বাইরে কতদিন লাগে?'], ['owner', '২–৩ দিন লাগে আপা।'], ['customer', 'ঠিক আছে, অর্ডার দিচ্ছি']]],
];
const DEMO_INBOX: Array<['whatsapp' | 'messenger' | 'email', string, string, number, boolean]> = [
  ['whatsapp', 'Rahim Uddin', 'ভাই, {1} আছে?', 2, true],
  ['whatsapp', 'Nusrat', 'ডেলিভারি কবে পাবো?', 15, true],
  ['whatsapp', 'Karim', 'ধন্যবাদ, পেয়েছি 👍', 60, false],
  ['messenger', 'Sadia Islam', 'Price koto?', 5, true],
  ['messenger', 'Tanvir', 'ঢাকার বাইরে ডেলিভারি চার্জ কত?', 40, false],
  ['email', 'Jahid Traders · jahid@example.com', 'Wholesale price list please', 180, true],
  ['email', 'Mitu · mitu@example.com', 'Return request for order #1031', 1440, false],
];

export default function DemoAdminPage() {
  const key = (new URLSearchParams(window.location.search).get('s') || 'fashionhub').replace(/[^a-z0-9-]/gi, '');
  const [ready, setReady] = useState<'' | 'ok' | 'missing'>('');
  // 🔒 Dec 9 2026 (owner): ?tour=1 → the admin shows itself bar by bar and scrolls (adminAutoTour.ts; ROSE on the PC opens it so)
  useEffect(() => {
    if (ready !== 'ok' || new URLSearchParams(window.location.search).get('tour') !== '1') return;
    let end: (() => void) | undefined;
    void import('../../lib/adminAutoTour').then((m) => { end = m.startAdminAutoTour(); });
    return () => end?.();
  }, [ready]);
  // 🔒 Dec 9 2026 17:20 (owner): ?go=<bar> → ROSE opens only the bar he asked for (adminViews.ts), &scroll=1 scrolls it
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const go = sp.get('go');
    if (ready !== 'ok' || !go) return;
    void import('../../lib/adminViews').then((m) => m.openAdminView(go, sp.get('scroll') === '1'));
  }, [ready]);
  useEffect(() => {
    const out = () => { window.location.href = '/demos'; };
    window.addEventListener('rose-admin-exit', out);
    return () => window.removeEventListener('rose-admin-exit', out);
  }, []);
  useEffect(() => {
    void loadDemos().then((all) => {
      const d = all[key];
      if (!d) return setReady('missing');
      const store = {
        id: 'demo-store', owner_id: 'demo-owner', slug: key, name: d.name, tagline: d.tagline, logo: d.logo, logo_url: '', color: d.color, accent: d.accent, template: key,
        city: 'Dhaka', phone: '01700000000', email: 'demo@myrosebd.com', address: 'Dhaka, Bangladesh', licence: '', note: d.note, whatsapp: '01700000000',
        delivery_inside: 60, delivery_outside: 120, delivery_kg_inside: 15, delivery_kg_outside: 20, banners: (d.banners || []).map((b: any) => (b && b.img ? { ...b, img: demoImg(String(b.img), 1200) } : b)), trust: d.trust, offer_banners: [],
        pay_numbers: { bkash: '01700000000', nagad: '01700000000' }, published: true, suspended: false, print_settings: { courier: 'steadfast' }, subdomain_ready: true, custom_domain: null, domain_ready: false, seo: {},
        created_at: new Date(Date.now() - 90 * 864e5).toISOString(),
      };
      const cats = d.categories.map((c, i) => ({ id: `cat-${i}`, store_id: store.id, name: c[0], icon: c[1], sort: i }));
      const prods = d.products.map((p, i) => ({
        id: `prod-${i}`, store_id: store.id, name: p[0], category_id: cats.find((c) => c.name === p[1])?.id || null, emoji: p[2], price: p[3], old_price: p[4] > p[3] ? p[4] : null,
        stock: [40, 25, 4, 0, 60, 12, 3, 30][i % 8], rx: p[5] === 'rx', ...demoOwn(p[0], d.options), sort: i,
        // Dec 7 2026 22:58 (owner): full picture links so every admin picture shows
        // Dec 8 fix: the fields below had slipped into that comment (Total Products showed 0, active was missing)
        images: p[6] ? [demoImg(String(p[6]), 600)] : [], description: '', short_description: '', active: true, sku: '', seo: {}, cost_price: Math.round(p[3] * 0.58),
        created_at: new Date(Date.now() - (90 - i) * 864e5).toISOString(),
      }));
      // sample orders over the last 60 days, so the dashboard and reports have something to show
      // 🔒 Dec 24 2026: ~3 months of them, at real shopping hours, so the new dashboard's charts and Best Time to Sell have something to show
      const HOUR = [20, 21, 19, 12, 18, 11, 20, 22, 13, 21, 17, 10, 19, 16, 20, 9, 21, 23, 14, 20];
      const orderAt = (i: number) => { const d = new Date(Date.now() - (0.15 * i + 0.0002 * i * i) * 864e5); d.setHours(HOUR[(i * 7) % HOUR.length], (i * 13) % 60); return d.getTime() > Date.now() ? new Date(d.getTime() - 864e5) : d; };
      const orders = Array.from({ length: 400 }, (_, i) => {
        const p1 = prods[(i * 7) % prods.length];
        const p2 = i % 3 === 0 ? prods[(i * 11 + 3) % prods.length] : null;
        const items = [{ name: p1.name, q: 1 + (i % 2), price: p1.price }, ...(p2 ? [{ name: p2.name, q: 1, price: p2.price }] : [])];
        const subtotal = items.reduce((a, x) => a + x.q * x.price, 0);
        const [district, upazila] = PLACES[i % PLACES.length];
        const delivery = district === 'Dhaka' ? 60 : 120;
        return {
          id: `ord-${i}`, store_id: store.id, order_no: 1048 - i, customer_name: NAMES[i % NAMES.length], phone: `0171${String(1000000 + i * 7919).slice(-7)}`,
          email: '', address: `House ${10 + i}, Road ${1 + (i % 9)}`, area: upazila, division: district, district, upazila, items, subtotal, delivery, total: subtotal + delivery - (i === 0 ? 20 : i === 1 ? 15 : 0),
          // Nov 28 11:30 PM: sample discounts (a ROSE chat code and a shop coupon) so the demo admin shows them too
          discount: i === 0 ? 20 : i === 1 ? 15 : 0, coupon: i === 0 ? 'ROSE-4821' : i === 1 ? 'EID15' : '',
          ...demoPay(i, subtotal + delivery - (i === 0 ? 20 : i === 1 ? 15 : 0), orderAt(i)), status: i < 6 ? 'new' : i < 18 ? ['confirmed', 'packed', 'shipped'][i % 3] : i % 17 === 0 ? 'returned' : i % 23 === 0 ? 'cancelled' : 'delivered', courier_cost: i < 6 || (i < 18 && i % 3 !== 2) || (i % 17 !== 0 && i % 23 === 0) ? 0 : 55, courier: '', tracking: '', note: '',
          created_at: orderAt(i).toISOString(),
        };
      }).sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
      const demoCouriers: Array<{ courier: string; is_default: boolean; connected_at: string; filled: string[] }> = [{ courier: 'steadfast', is_default: true, connected_at: new Date().toISOString(), filled: [] }];
      const demoKeys: Record<string, { courier: string; api_key: string; secret_key: string; extra: Record<string, string> }> = { steadfast: { courier: 'steadfast', api_key: 'demo7k2q9sample4x8wn0yo', secret_key: 'demo3vb81samplestrh', extra: {} } };
      (window as any).__roseDemoDb = makeDemoDb(
        { stores: [store], store_categories: cats, store_customers: [], store_products: prods, store_orders: orders,
          // 🔒 Dec 21 2026 (owner): sample 3.2 INCOMPLETE ORDERS (IncompleteOrders.tsx) — kept in memory only
          store_checkout_drafts: [
            { n: 'Rahim Uddin', ph: '01712345678', em: 'rahim.uddin@gmail.com', gm: 'rahim.uddin@gmail.com', ad: 'House 12, Road 3, Mirpur 10', di: 'Dhaka', pi: [0, 2], m: 12 },
            { n: '', ph: '01819552210', em: '', gm: '', ad: '', di: '', pi: [1], m: 65 },
            { n: 'Sumaiya Akter', ph: '01611908877', em: '', gm: '', ad: 'Agrabad C/A', di: 'Chattogram', pi: [3, 4], m: 22 * 60 },
            { n: 'Karim Hossain', ph: '01555123409', em: 'karim.bd@gmail.com', gm: '', ad: '', di: 'Sylhet', pi: [5], m: 50 * 60 },
          ].map((x, i) => {
            const items = x.pi.map((k, j) => { const p = prods[k % prods.length]; return { name: p.name, q: j ? 2 : 1, opt: '', price: Number(p.price) || 0 }; });
            const at = new Date(Date.now() - x.m * 60e3).toISOString();
            return { id: `draft-${i}`, store_id: store.id, phone: x.ph, name: x.n, email: x.em, gmail: x.gm, district: x.di, address: x.ad, items, total: items.reduce((a, it) => a + it.q * it.price, 0), contacted_at: i === 3 ? at : null, created_at: at, updated_at: at };
          }),
          // 🔒 Dec 24 2026: sample plans for the Dashboard CALENDAR (kept in memory only)
          store_plans: ([['নতুন পণ্যের পোস্ট', 'post', 0, 20.5], ['কুরিয়ার আসবে', 'courier', 0, 16], ['শুক্রবারের অফার পোস্ট', 'offer', 1, 19], ['নতুন স্টক আসবে', 'stock', -1, 11], ['কাস্টমারের রিভিউ পোস্ট', 'post', 2, 20]] as Array<[string, string, number, number]>).map(([title, kind, d, h], i) => ({ id: `plan-${i}`, store_id: store.id, title, kind, done: d < 0, at: new Date(new Date().setHours(Math.floor(h), (h % 1) * 60, 0, 0) + d * 864e5).toISOString(), created_at: new Date().toISOString() })),
          site_settings: [], store_staff: [], store_reviews: DEMO_REVIEWS.map(([name, stars, body, reply], i) => ({
            id: `rv-${i}`, store_id: store.id, product_id: prods[(i * 3) % prods.length]?.id || null, name, stars, body, reply, approved: i !== 1 && i !== 5,
            created_at: new Date(Date.now() - (i * 2 + 1) * 864e5).toISOString(), order_no: 1040 - i * 3, source: i % 3 === 0 ? 'account' : 'order',
            photos: i === 0 || i === 4 ? [prods[(i * 3) % prods.length]?.images?.[0]].filter(Boolean) : [] })), store_coupons: [{ id: 'cp-rose', store_id: store.id, code: 'ROSE-4821', kind: 'tk', value: 20, min_total: 0, max_uses: 1, used: 1, active: true, ends_at: new Date(Date.now() + 864e5).toISOString(), source: 'rose', created_at: new Date().toISOString() }], store_expenses: [],
          // AUTO-PILOT (BUSINESS PREMIUM) sample: two rules and three discount asks
          store_autopilot: [{ id: 'ap-1', store_id: store.id, discount_on: true, wait_min: 5, email_on: true, owner_whatsapp: '' }],
          store_discount_rules: prods.slice(0, 2).map((p, i) => ({ id: `dr-${i}`, store_id: store.id, product_id: p.id, max_pct: i ? null : 5, max_tk: i ? 50 : null })),
          store_discount_requests: prods.slice(0, 3).map((p, i) => {
            const pr = Number(p.price) || 0;
            return { id: `dq-${i}`, store_id: store.id, product_id: p.id, product_name: p.name, price: pr, asked_price: Math.round(pr * (i === 2 ? 0.7 : 0.85)), limit_price: i < 2 ? pr - (i ? 50 : Math.floor(pr * 0.05)) : null, status: i === 1 ? 'approved' : 'pending', answer_price: i === 1 ? Math.round(pr * 0.85) : null, decided_via: i === 1 ? 'app' : null, emailed_at: null, created_at: new Date(Date.now() - (i + 1) * 9e5).toISOString() };
          }),
          // Dec 7 2026 23:06 (owner OK): sample LIVE CHAT and INBOX so both pages show how they work
          rose_chat: DEMO_CHAT.flatMap(([visitor, mins, lines]) => lines.map(([sender, body], j) => ({ id: `rc-${visitor}-${j}`, store_id: store.id, visitor, sender, body: demoWords(body, prods), created_at: new Date(Date.now() - (mins - j) * 60e3).toISOString() }))),
          businesses: [{ id: 'demo-biz', owner_id: 'demo-owner', name: d.name }],
          business_messages: DEMO_INBOX.map(([channel, customer_name, body, mins, fresh], i) => ({ id: `bm-${i}`, business_id: 'demo-biz', direction: 'in', channel, customer_name, body: demoWords(body, prods), status: fresh ? 'new' : 'seen', created_at: new Date(Date.now() - mins * 60e3).toISOString() })) },
        {
          store_owners: { mine: true, max: 3, list: [{ email: 'demo@myrosebd.com', name: 'Demo owner', main: true, came: true, gemini: true, groq: true }] }, // 🔒 Dec 30 2026: three owners (OwnersBox.tsx)
          is_admin: false, draft_mark_contacted: (x: any, t: any) => { const r = (t.store_checkout_drafts || []).find((d: any) => d.id === x.p_id); const v = x.p_on ? new Date().toISOString() : null; if (r) r.contacted_at = v; return v; }, my_staff_stores: [], store_staff_list: [], store_staff_premium_list: [], set_staff_premium: null, my_shared_premium: false, courier_status: () => demoCouriers.map((c) => ({ courier: c.courier, connected_at: c.connected_at })),
          // Dec 8 2026: courier tabs in the demo — Steadfast shown connected + default; saving works in memory only
          courier_status2: () => demoCouriers.map((c) => ({ ...c })),
          // Dec 8 2026 (owner): demo shows sample saved keys (masked, 👁 to see) — sample values only, never real keys
          courier_keys_view: () => demoCouriers.map((c) => demoKeys[c.courier] || { courier: c.courier, api_key: 'demoKEY0000sample', secret_key: 'demoSECRET0000sample', extra: {} }),
          save_courier_fields: (x: any) => { const o = demoKeys[x.p_courier] || { courier: x.p_courier, api_key: '', secret_key: '', extra: {} }; const ex = { ...(o.extra || {}) }; Object.entries(x.p_extra || {}).forEach(([k, v]) => { if (String(v || '').trim()) ex[k] = String(v).trim(); }); demoKeys[x.p_courier] = { courier: x.p_courier, api_key: String(x.p_key || '').trim() || o.api_key, secret_key: String(x.p_secret || '').trim() || o.secret_key, extra: ex };
            const i = demoCouriers.findIndex((c) => c.courier === x.p_courier); if (x.p_default) demoCouriers.forEach((c) => { c.is_default = false; }); const row = { courier: x.p_courier, is_default: !!x.p_default, connected_at: new Date().toISOString(), filled: [] }; if (i >= 0) demoCouriers[i] = row; else demoCouriers.push(row); return null; },
          set_default_courier: (x: any) => { demoCouriers.forEach((c) => { c.is_default = c.courier === x.p_courier; }); return null; },
          save_courier_keys: (x: any) => { if (!x.p_key) { const i = demoCouriers.findIndex((c) => c.courier === x.p_courier); if (i >= 0) demoCouriers.splice(i, 1); } return null; }, get_payment_info: { bkash: '01700000000' },
          // Ask ROSE in the demo: the design shows at once (nothing is saved)
          store_set_design: (x: { p_design?: Record<string, string> }) => x.p_design || {}, store_undo_design: {}, store_design_allowed: true,
          store_autopilot_allowed: true,
          store_ai_ready: true, my_inbox_email: `${key}@inbox.myrosebd.com`,
          store_rose_contact_get: { whatsapp: '', email: '' },
          store_rose_contact_save: (x: { p_whatsapp?: string; p_email?: string }) => ({ whatsapp: x.p_whatsapp || '', email: x.p_email || '' }),
          store_answer_discount: (x: { p_id?: string; p_decision?: string }, t: Record<string, any[]>) => {
            const r = (t.store_discount_requests || []).find((y) => y.id === x.p_id);
            if (!r || r.status !== 'pending') return { ok: false, message: 'Already answered' };
            r.status = x.p_decision === 'yes' ? 'approved' : x.p_decision === 'limit' ? 'limit' : 'rejected';
            r.answer_price = x.p_decision === 'yes' ? r.asked_price : x.p_decision === 'limit' ? r.limit_price : r.price;
            r.decided_via = 'app';
            return { ok: true, status: r.status, price: r.answer_price };
          },
          // ADD ORDER in the demo: the order shows in the list (nothing is saved)
          admin_add_store_order: (x: Record<string, any>, t: Record<string, any[]>) => {
            const items = (x.p_items || []).map((it: any) => { const p = t.store_products.find((y) => y.id === it.id) || {}; return { id: it.id, name: p.name, price: Number(p.price) || 0, q: it.q, opt: it.opt, img: (p.images || [])[0] || '' }; });
            const sub = items.reduce((a: number, i: any) => a + i.price * i.q, 0);
            const del = x.p_area === 'pickup' ? 0 : x.p_area === 'outside' ? 120 : 60;
            const no = 2000 + t.store_orders.length;
            t.store_orders.unshift({ id: `ord-${no}`, store_id: 'demo-store', order_no: no, customer_name: x.p_name, phone: x.p_phone, address: x.p_address, district: x.p_district, upazila: x.p_upazila, area: x.p_area === 'outside' ? 'outside' : 'inside', items, subtotal: sub, delivery: del, total: sub + del - (Number(x.p_discount) || 0), discount: Number(x.p_discount) || 0, payment_method: x.p_payment, trx_id: x.p_trx || '', status: 'new', note: 'Added by admin', created_at: new Date().toISOString(), email: '', payment_status: x.p_paid ? 'paid' : 'none' });
            return { order_no: no };
          },
          // LOCKED (Nov 30): VISITORS sample board (demo admin has no real visitors)
          store_visitor_stats: (a: { p_days?: number }, t: Record<string, any[]>) => {
            const d = Math.max(1, Number(a.p_days) || 7), k = d === 1 ? 0.15 : d / 7;
            const r = (n: number) => Math.round(n * k);
            const names = (t.store_products || []).slice(0, 5).map((p: any) => p.name);
            const now = Date.now();
            return {
              full: true, days: d, now: 14,
              visitors: r(3482), views: r(9120), carts: r(412), orders: r(96), signups: r(58), logins: r(211),
              prev: { visitors: r(2950), views: r(7480), carts: r(378), orders: r(73), sl: r(240) },
              funnel: { visited: r(3482), product: r(2190), cart: r(412), ordered: r(96) },
              // Dec 7 2026 22:51 (owner photo: VISITORS stayed loading in the demo): Array.from gives no 3rd argument → own length
              daily: Array.from({ length: d === 1 ? 1 : Math.min(d, 30) }, (_, i) => {
                const len = d === 1 ? 1 : Math.min(d, 30);
                const day = new Date(now - (len - 1 - i) * 864e5).toISOString().slice(0, 10);
                const v = 380 + ((i * 97) % 260) + (i === len - 1 ? 240 : 0);
                return { day, v, ad: i === len - 1 ? 260 : (i % 3) * 40 };
              }),
              sources: [{ s: 'facebook', n: r(2124), ad: true }, { s: 'google', n: r(627), ad: false }, { s: 'whatsapp', n: r(453), ad: false }, { s: 'direct', n: r(278), ad: false }],
              top: names.map((n: string, i: number) => ({ name: n, n: r(1240 - i * 190) })),
              live: [
                { ev: 'product', name: names[0] || 'Product', amount: null, city: 'Dhaka', device: 'phone', source: 'facebook', ad: true, at: new Date(now - 20e3).toISOString() },
                { ev: 'cart', name: names[1] || 'Product', amount: null, city: 'Chattogram', device: 'computer', source: 'google', ad: false, at: new Date(now - 70e3).toISOString() },
                { ev: 'view', name: null, amount: null, city: 'Sylhet', device: 'phone', source: 'facebook', ad: true, at: new Date(now - 130e3).toISOString() },
                { ev: 'order', name: null, amount: 3450, city: 'Rajshahi', device: 'phone', source: 'whatsapp', ad: false, at: new Date(now - 190e3).toISOString() },
              ],
              devices: [{ d: 'phone', n: 82 }, { d: 'computer', n: 18 }],
              cities: [{ c: 'Dhaka', n: r(1610) }, { c: 'Chattogram', n: r(540) }, { c: 'Sylhet', n: r(260) }, { c: 'Rajshahi', n: r(210) }],
            };
          },
          // REPORTS: worked out from the sample orders the same way the server does it
          store_report: (a: { p_from?: string; p_to?: string }, t: Record<string, any[]>) => {
            const from = a.p_from || '0000', to = a.p_to || '9999';
            const os = (t.store_orders || []).filter((o) => o.created_at >= from && o.created_at <= to + 'T23:59:59');
            const ok = os.filter((o) => o.status !== 'cancelled' && o.status !== 'returned');
            const by: Record<string, number> = {};
            os.forEach((o) => { by[o.status] = (by[o.status] || 0) + 1; });
            const got = os.filter((o) => o.status === 'delivered'); // Dec 24 2026: like the server, money counts when delivered
            const sales = got.reduce((x, o) => x + o.subtotal, 0);
            const ps = t.store_products || [];
            const months: Record<string, { mon: string; orders: number; sales: number; gross: number }> = {};
            ok.forEach((o) => { const m = o.created_at.slice(0, 7); months[m] = months[m] || { mon: m, orders: 0, sales: 0, gross: 0 }; months[m].orders++; months[m].sales += o.subtotal; months[m].gross += Math.round(o.subtotal * 0.3); });
            return {
              orders: os.length, by_status: by, sales, discounts: got.reduce((x, o) => x + Math.max(0, o.subtotal + o.delivery - o.total), 0), delivery_collected: got.reduce((x, o) => x + o.delivery, 0),
              cod_collected: ok.filter((o) => o.status === 'delivered').reduce((x, o) => x + o.total, 0), cod_waiting: ok.filter((o) => o.status !== 'delivered').reduce((x, o) => x + o.total, 0),
              pipeline: ok.filter((o) => o.status !== 'delivered').length, cogs: got.reduce((x, o) => x + o.items.reduce((c: number, i: { name: string; q: number }) => c + i.q * Number((t.store_products || []).find((p) => p.name === i.name)?.cost_price || 0), 0), 0), courier_cost: os.reduce((x, o) => x + (o.status === 'cancelled' ? 0 : Number(o.courier_cost || 0)), 0), return_loss: got.length ? os.reduce((x, o) => x + (o.status === 'returned' ? Number(o.courier_cost || 0) : 0), 0) : 0, ...(() => { const e: Record<string, number> = {}; (t.store_expenses || []).filter((x) => x.spent_on >= from && x.spent_on <= to).forEach((x) => { e[x.kind] = (e[x.kind] || 0) + Number(x.amount || 0); }); return { expenses: e, expenses_total: Object.values(e).reduce((x, y) => x + y, 0) }; })(),
              products: ps.length, stock: ps.reduce((x, p) => x + Number(p.stock || 0), 0), stock_value: ps.reduce((x, p) => x + Number(p.stock || 0) * Number(p.price || 0), 0), missing_cost: 0,
              months: Object.values(months).sort((x, y) => (x.mon < y.mon ? -1 : 1)),
            };
          },
          // ORDER SHIELD in the demo: sample risky orders and a blocklist (nothing is saved)
          ...demoShield(),
          my_website_access: { email: 'demo@myrosebd.com', plan: 'business', ends_at: new Date(Date.now() + 365 * 864e5).toISOString(), products_limit: 1000, staff_limit: 5, stores_limit: 1 },
        },
      );
      // Dec 8 2026 (owner OK, shield_full): CHECK A CUSTOMER shows a full sample in the demo (courier record + lists)
      { const ddb = (window as any).__roseDemoDb; const inv0 = ddb.functions.invoke;
        ddb.functions.invoke = async (name: string, o?: any) => {
          // 🔒 Dec 14 2026: INBOX › MIRA DRAFT in the demo — a sample reply from the demo shop's own first product (nothing is sent)
          if (name === 'mira-draft') { const p0: any = prods[0] || {}; return { data: { draft: `জি, ${p0.name || 'পণ্যটা'} স্টকে আছে, দাম ${p0.price || ''} টাকা। ঢাকার ভেতরে ডেলিভারি ${store.delivery_inside ?? 60} টাকা। ঠিকানা দিলে অর্ডার নিয়ে নিচ্ছি।`, naira: { status: 'ok', why: '' } }, error: null }; }
          if (name !== 'shield-lookup') return inv0(name, o);
          const ph = String(o?.body?.phone || '').replace(/^88/, ''); const mine = orders.filter((x) => x.phone === ph);
          const k = Number(ph.slice(-2)) || 7;
          return { data: { ok: true, phone: ph, shop: { orders: mine.length, delivered: mine.filter((x) => x.status === 'delivered').length, returned: mine.filter((x) => /returned|cancelled/.test(x.status)).length, blocked: false },
            network: { orders: 3 + (k % 4), delivered: 2 + (k % 4), returned: 1, warned: false }, courier: { source: 'shop', total: 9 + (k % 9), delivered: 8 + (k % 9) - (k % 2), cancelled: 1 + (k % 2) },
            couriers: [{ id: 'pathao', total: 8, delivered: 6, cancelled: 2 }, { id: 'redx', total: 5, delivered: 4, cancelled: 1 }, { id: 'carrybee', total: 2, delivered: 1, cancelled: 1 }, { id: 'paperfly', total: 0, delivered: 0, cancelled: 0 }] }, error: null };
        };
        const rp = ddb.rpc;
        ddb.rpc = async (name: string, a?: any) => {
          if (name !== 'shield_lookup_detail') return rp(name, a);
          const ph = String(a?.p_phone || '').replace(/^88/, ''); const mine = orders.filter((x) => x.phone === ph);
          // Dec 8 2026 17:26 (owner OK): the sample check agrees with RISKY & BLOCKED ORDERS for the same number
          const ck = (((await rp('shield_checks', { p_all: true }).catch(() => null)) as any)?.data || []).filter((c: any) => c.phone === ph && Date.now() - new Date(c.at || c.created_at).getTime() < 864e5);
          const recent = { blocked: ck.filter((c: any) => c.action === 'block' && c.reviewed !== 'real').length, risky: ck.filter((c: any) => Number(c.risk) >= 50 && c.reviewed !== 'real').length, attempts: ck.length, last_name: ck[0]?.name || null, reasons: ck[0]?.reasons || null };
          return { data: { ok: true, name: mine[0]?.customer_name || ck[0]?.name || 'Sample customer (demo)', recent,
            mine: mine.map((x) => ({ order_no: x.order_no, created_at: x.created_at, total: x.total, payment_method: x.payment_method, courier: x.status === 'delivered' || x.status === 'shipped' ? 'steadfast' : null, tracking: null, status: x.status, place: `${x.upazila}, ${x.district}`, products: x.items.map((i: any) => `${i.name} ×${i.q}`).join(', ') })),
            others: !(ck.length || mine.length) ? [] : [{ created_at: new Date(Date.now() - 20 * 864e5).toISOString(), total: 1250, courier: 'redx', status: 'returned', district: 'Dhaka' }, { created_at: new Date(Date.now() - 41 * 864e5).toISOString(), total: 690, courier: 'steadfast', status: 'delivered', district: 'Dhaka' }],
            // Dec 8 2026 17:32 (owner): the sample report shows only for the demo's own sample numbers, never for a real number typed in
            reports: ck.length || mine.length ? [{ reason: 'Did not receive, phone off', created_at: new Date(Date.now() - 20 * 864e5).toISOString() }] : [],
            where: { ip: '103.92.84.10', country: 'BD', device: 'dk3x9-demo', at: mine[0]?.created_at || new Date().toISOString(), order_no: mine[0]?.order_no || null, same_ip_numbers: 1, same_device_numbers: 1,
              city: 'Dhaka', isp: 'Grameenphone mobile data', screen: '412x915', ua: 'Mozilla/5.0 (Linux; Android 14) Chrome/131 Mobile', vpn: false,
              source: 'facebook', ad: true, campaign: demoWords('{0}', prods), form_secs: 52, time_on_site_secs: 260, products_viewed: 5, visits: 3,
              address: 'House 12, Road 5', area: 'outside', upazila: 'Narayanganj Sadar', district: 'Narayanganj' } }, error: null };
        };
      }
      setReady('ok');
    });
  }, [key]);
  return (
    <div className="min-h-[100dvh] bg-[#05070B]">
      <div className="fixed inset-x-0 bottom-[62px] z-[65] flex flex-wrap items-center justify-center lg:bottom-0 gap-x-3 gap-y-1 bg-yellow-400 px-3 py-1.5 text-center text-[12px] font-bold text-black">
        <span>DEMO ADMIN · sample data · changes are not saved</span>
        <a href={`/demos/store.html?s=${key}`} className="underline">Open demo store</a>
        <a href={`/start?d=${key}`} className="rounded bg-black px-2 py-0.5 text-white">Start 15-day free trial</a>
      </div>
      <div className="mx-auto max-w-[760px] px-1 pt-2">
        {ready === 'ok' && <StorePanel userId="demo-owner" forceStoreId="demo-store" />}
        {ready === '' && <p className="p-4 text-sm text-slate-400">Loading…</p>}
        {ready === 'missing' && <p className="p-4 text-sm text-slate-300">This demo was not found. <a className="underline" href="/demos">See all demos</a></p>}
      </div>
    </div>
  );
}
