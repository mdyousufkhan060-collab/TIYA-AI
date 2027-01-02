// Dec 8 2026 (owner OK): the shop app, moved out of store.html so every shop page is ~75% smaller and the
// code is cached once for all shops. Runs as a classic script at the same place, so the order is unchanged. LOCKED.

var SB_URL = 'https://ukgwipazzjstjkdfaozg.supabase.co', SB_KEY = 'sb_publishable_CRMgURG899vqIqUIsADWgw_p90ZliES';
function sb(path, body, tok) {
  return fetch(SB_URL + '/rest/v1/' + path, {
    method: body ? 'POST' : 'GET',
    headers: { apikey: SB_KEY, Authorization: 'Bearer ' + (tok || SB_KEY), 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.message || 'Error'); return j; }); });
}

var SV = function (d, extra) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '>' + d + '</svg>'; };
var IC = {
  home: SV('<path class="f" d="M3 10.6 12 3.2l9 7.4V20a1 1 0 0 1-1 1h-5.2v-6.2H9.2V21H4a1 1 0 0 1-1-1z"/>'),
  grid: SV('<rect class="f" x="3.5" y="3.5" width="7" height="7" rx="2"/><rect class="f" x="13.5" y="3.5" width="7" height="7" rx="2"/><rect class="f" x="3.5" y="13.5" width="7" height="7" rx="2"/><rect class="f" x="13.5" y="13.5" width="7" height="7" rx="2"/>'),
  cart: SV('<path d="M2.5 3.5h2.3l2.5 11.3a1.6 1.6 0 0 0 1.6 1.3h8.4a1.6 1.6 0 0 0 1.6-1.2L21 7.5H6"/><circle cx="9.5" cy="20" r="1.4"/><circle cx="17.5" cy="20" r="1.4"/>'),
  heart: SV('<path class="f" d="M12 20.3s-7.6-4.6-9.3-9.5C1.5 7.4 3.7 4.2 7 4.2c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.3 0 5.5 3.2 4.3 6.6-1.7 4.9-9.3 9.5-9.3 9.5z"/>'),
  user: SV('<circle class="f" cx="12" cy="8" r="4"/><path class="f" d="M4 21c0-4.2 3.6-7 8-7s8 2.8 8 7z"/>'),
  search: SV('<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.3-4.3"/>', ' stroke-width="2.3"'),
  cam: SV('<path d="M4 8h3l1.6-2.5h6.8L17 8h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.6"/>'),
  pin: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a7.5 7.5 0 0 0-7.5 7.5C4.5 15.2 12 22 12 22s7.5-6.8 7.5-12.5A7.5 7.5 0 0 0 12 2zm0 10.3a2.8 2.8 0 1 1 0-5.6 2.8 2.8 0 0 1 0 5.6z"/></svg>',
  down: SV('<path d="m6 9 6 6 6-6"/>', ' class="dn"'),
  bell: SV('<path d="M6 16.5V11a6 6 0 1 1 12 0v5.5l1.8 1.8H4.2z"/><path d="M10 20.5a2.1 2.1 0 0 0 4 0"/>'),
  bolt: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M13.5 2 4 13.5h6.5L9.5 22 20 9.5h-6.6z"/></svg>',
  more: '<svg viewBox="0 0 24 24"><g fill="currentColor"><circle cx="7" cy="7" r="3.2"/><circle cx="17" cy="7" r="3.2"/><circle cx="7" cy="17" r="3.2"/><circle cx="17" cy="17" r="3.2"/></g></svg>',
  truck: SV('<path d="M2 6h11v10H2z"/><path d="M13 9.5h4.5L21 13v3h-8"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>'),
  shield: SV('<path d="M12 2.8 4.5 5.6v6c0 4.6 3.2 8.3 7.5 9.6 4.3-1.3 7.5-5 7.5-9.6v-6z"/><path d="m8.6 12 2.4 2.4 4.6-4.8"/>'),
  headset: SV('<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13.5" width="4" height="6" rx="1.5"/><rect x="17" y="13.5" width="4" height="6" rx="1.5"/><path d="M19 19.5c0 1.2-1.6 2-4 2h-2"/>'),
  ret: SV('<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/>'),
  check: SV('<circle cx="12" cy="12" r="9"/><path d="m8 12 2.8 2.8L16.5 9"/>'),
  arrow: SV('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  globe: SV('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.9 5.6 3.9 9s-1.3 6.4-3.9 9c-2.6-2.6-3.9-5.6-3.9-9S9.4 5.6 12 3z"/>'),
  tag: SV('<path class="f" d="M3 12.5V4a1 1 0 0 1 1-1h8.5l8.2 8.2a1.4 1.4 0 0 1 0 2l-7.5 7.5a1.4 1.4 0 0 1-2 0z"/><circle cx="7.6" cy="7.6" r="1.5" fill="#fff"/>'),
  trash: SV('<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>'),
};
function trustIcon(t) { t = t.toLowerCase(); return /deliver|ship|same day|fitting/.test(t) ? IC.truck : /return/.test(t) ? IC.ret : /support|chat|pharmacist|showroom/.test(t) ? IC.headset : /pay|emi|secure/.test(t) ? IC.shield : IC.check; }
// ---- Bangladesh places: 8 divisions, 64 districts (built in); upazilas load from a public dataset ----
var BD = [
  ['Dhaka', 'ঢাকা', [['Dhaka','ঢাকা'],['Gazipur','গাজীপুর'],['Narayanganj','নারায়ণগঞ্জ'],['Narsingdi','নরসিংদী'],['Manikganj','মানিকগঞ্জ'],['Munshiganj','মুন্সিগঞ্জ'],['Tangail','টাঙ্গাইল'],['Kishoreganj','কিশোরগঞ্জ'],['Faridpur','ফরিদপুর'],['Gopalganj','গোপালগঞ্জ'],['Madaripur','মাদারীপুর'],['Rajbari','রাজবাড়ী'],['Shariatpur','শরীয়তপুর']]],
  ['Chattogram', 'চট্টগ্রাম', [['Chattogram','চট্টগ্রাম'],["Cox's Bazar",'কক্সবাজার'],['Cumilla','কুমিল্লা'],['Brahmanbaria','ব্রাহ্মণবাড়িয়া'],['Chandpur','চাঁদপুর'],['Feni','ফেনী'],['Noakhali','নোয়াখালী'],['Lakshmipur','লক্ষ্মীপুর'],['Khagrachhari','খাগড়াছড়ি'],['Rangamati','রাঙ্গামাটি'],['Bandarban','বান্দরবান']]],
  ['Rajshahi', 'রাজশাহী', [['Rajshahi','রাজশাহী'],['Bogura','বগুড়া'],['Pabna','পাবনা'],['Sirajganj','সিরাজগঞ্জ'],['Natore','নাটোর'],['Naogaon','নওগাঁ'],['Chapainawabganj','চাঁপাইনবাবগঞ্জ'],['Joypurhat','জয়পুরহাট']]],
  ['Khulna', 'খুলনা', [['Khulna','খুলনা'],['Jashore','যশোর'],['Satkhira','সাতক্ষীরা'],['Bagerhat','বাগেরহাট'],['Narail','নড়াইল'],['Magura','মাগুরা'],['Jhenaidah','ঝিনাইদহ'],['Kushtia','কুষ্টিয়া'],['Chuadanga','চুয়াডাঙ্গা'],['Meherpur','মেহেরপুর']]],
  ['Barishal', 'বরিশাল', [['Barishal','বরিশাল'],['Patuakhali','পটুয়াখালী'],['Bhola','ভোলা'],['Pirojpur','পিরোজপুর'],['Jhalokati','ঝালকাঠি'],['Barguna','বরগুনা']]],
  ['Sylhet', 'সিলেট', [['Sylhet','সিলেট'],['Moulvibazar','মৌলভীবাজার'],['Habiganj','হবিগঞ্জ'],['Sunamganj','সুনামগঞ্জ']]],
  ['Rangpur', 'রংপুর', [['Rangpur','রংপুর'],['Dinajpur','দিনাজপুর'],['Gaibandha','গাইবান্ধা'],['Kurigram','কুড়িগ্রাম'],['Lalmonirhat','লালমনিরহাট'],['Nilphamari','নীলফামারী'],['Panchagarh','পঞ্চগড়'],['Thakurgaon','ঠাকুরগাঁও']]],
  ['Mymensingh', 'ময়মনসিংহ', [['Mymensingh','ময়মনসিংহ'],['Jamalpur','জামালপুর'],['Netrokona','নেত্রকোণা'],['Sherpur','শেরপুর']]],
];
var DHAKA_AREAS = [['Adabor','আদাবর'],['Airport (Biman Bandar)','বিমানবন্দর'],['Badda','বাড্ডা'],['Banani','বনানী'],['Bangshal','বংশাল'],['Bhashantek','ভাষানটেক'],['Bhatara','ভাটারা'],['Cantonment','ক্যান্টনমেন্ট'],['Chawkbazar','চকবাজার'],['Dakshinkhan','দক্ষিণখান'],['Darus Salam','দারুস সালাম'],['Demra','ডেমরা'],['Dhanmondi','ধানমন্ডি'],['Gendaria','গেন্ডারিয়া'],['Gulshan','গুলশান'],['Hatirjheel','হাতিরঝিল'],['Hazaribagh','হাজারীবাগ'],['Jatrabari','যাত্রাবাড়ী'],['Kadamtali','কদমতলী'],['Kafrul','কাফরুল'],['Kalabagan','কলাবাগান'],['Kamrangirchar','কামরাঙ্গীরচর'],['Khilgaon','খিলগাঁও'],['Khilkhet','খিলক্ষেত'],['Kotwali','কোতোয়ালি'],['Lalbagh','লালবাগ'],['Mirpur','মিরপুর'],['Mohammadpur','মোহাম্মদপুর'],['Motijheel','মতিঝিল'],['Mugda','মুগদা'],['New Market','নিউ মার্কেট'],['Pallabi','পল্লবী'],['Paltan','পল্টন'],['Ramna','রমনা'],['Rampura','রামপুরা'],['Rupnagar','রূপনগর'],['Sabujbagh','সবুজবাগ'],['Shah Ali','শাহ আলী'],['Shahbagh','শাহবাগ'],['Shahjahanpur','শাহজাহানপুর'],['Sher-e-Bangla Nagar','শেরেবাংলা নগর'],['Shyampur','শ্যামপুর'],['Sutrapur','সূত্রাপুর'],['Tejgaon','তেজগাঁও'],['Turag','তুরাগ'],['Uttara','উত্তরা'],['Uttarkhan','উত্তরখান'],['Wari','ওয়ারী'],['Savar','সাভার'],['Dhamrai','ধামরাই'],['Keraniganj','কেরানীগঞ্জ'],['Nawabganj','নবাবগঞ্জ'],['Dohar','দোহার']];
var UPZ = null, UPZ_LOADING = null;
var ALIAS = { comilla: 'cumilla', chittagong: 'chattogram', barisal: 'barishal', bogra: 'bogura', jessore: 'jashore', 'chapai nawabganj': 'chapainawabganj', 'nawabganj': 'chapainawabganj', jhalakathi: 'jhalokati', jhalokathi: 'jhalokati', netrakona: 'netrokona', 'coxsbazar': "cox's bazar", "cox's bazar": "cox's bazar", maulvibazar: 'moulvibazar', khagrachari: 'khagrachhari', laxmipur: 'lakshmipur', brahamanbaria: 'brahmanbaria' };
function normDist(n) { n = String(n || '').toLowerCase().trim(); return ALIAS[n] || n; }
function rowsOf(json) { var out = []; (json || []).forEach(function (x) { if (x && Array.isArray(x.data)) out = out.concat(x.data); else if (x && (x.id || x.name)) out.push(x); }); return out; }
function loadUpazilas() {
  if (UPZ) return Promise.resolve(UPZ);
  if (UPZ_LOADING) return UPZ_LOADING;
  try { var c = JSON.parse(localStorage.getItem('rose_bd_upz') || 'null'); if (c && c.v === 1) { UPZ = c.m; return Promise.resolve(UPZ); } } catch (e) {}
  var base = 'https://cdn.jsdelivr.net/gh/nuhil/bangladesh-geocode@master/';
  UPZ_LOADING = Promise.all([fetch(base + 'districts/districts.json').then(function (r) { return r.json(); }), fetch(base + 'upazilas/upazilas.json').then(function (r) { return r.json(); })]).then(function (x) {
    var dById = {}, m = {};
    rowsOf(x[0]).forEach(function (d) { if (d.division_id) dById[d.id] = normDist(d.name); });
    rowsOf(x[1]).forEach(function (u) { var d = dById[u.district_id]; if (!d || !u.name) return; (m[d] = m[d] || []).push([u.name, u.bn_name || '']); });
    if (Object.keys(m).length < 40) throw new Error('bad data');
    Object.keys(m).forEach(function (k) { m[k].sort(function (a, b) { return a[0].localeCompare(b[0]); }); });
    UPZ = m; try { localStorage.setItem('rose_bd_upz', JSON.stringify({ v: 1, m: m })); } catch (e) {}
    return m;
  }).catch(function () { UPZ_LOADING = null; return null; });
  return UPZ_LOADING;
}
var fullImg = function (u, w) { return !u ? '' : /^https?:/.test(u) ? (window.__fit ? window.__fit(u, w || 600) : u) : window.ROSE_IMG(u, w); }; /* 🔒 Dec 17 2026: linked photos at the size needed (imgfit.js) */
var qs = new URLSearchParams(location.search);
function ownerSignIn() {
  try { var t = JSON.parse(localStorage.getItem('rose_shop_tok')); if (t && t.at && t.exp > Date.now()) return t.at; } catch (e) {}
  try { var a = JSON.parse(localStorage.getItem('sb-ukgwipazzjstjkdfaozg-auth-token')); if (a && a.access_token && (!a.expires_at || a.expires_at * 1000 > Date.now())) return a.access_token; } catch (e) {}
  return '';
}
// The owner's sign-in lasts 1 hour; after that (e.g. pull-down refresh later) renew it with the refresh token,
// so an unpublished store keeps opening for its owner instead of "not open yet".
function ownerSignInFresh() {
  var now = Date.now() + 60000;
  var refresh = function (rt) {
    return fetch(SB_URL + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: rt }) })
      .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  };
  var t = null, a = null;
  try { t = JSON.parse(localStorage.getItem('rose_shop_tok')); } catch (e) {}
  try { a = JSON.parse(localStorage.getItem('sb-ukgwipazzjstjkdfaozg-auth-token')); } catch (e) {}
  if (t && t.at && t.exp > now) return Promise.resolve(t.at);
  if (a && a.access_token && (!a.expires_at || a.expires_at * 1000 > now)) return Promise.resolve(a.access_token);
  if (t && t.rt) return refresh(t.rt).then(function (j) {
    if (!j || !j.access_token) return '';
    try { localStorage.setItem('rose_shop_tok', JSON.stringify(Object.assign({}, t, { at: j.access_token, rt: j.refresh_token || t.rt, exp: Date.now() + (j.expires_in || 3600) * 1000 }))); } catch (e) {}
    return j.access_token;
  });
  // Nov 30 2026 8:10 PM: ROSE's own sign-in (sb-…) is NEVER renewed here — renewing it beside ROSE used the same
  // refresh token twice and logged the owner out of ROSE. ROSE renews it itself; this page just reads it.
  return Promise.resolve('');
}
// a weak connection right after pull-down refresh: try again before giving up
function sbRetry(path, body, tok, n) {
  return sb(path, body, tok).catch(function (e) {
    if ((n || 0) >= 2 || !/fetch|network|load failed|Failed/i.test(String(e && e.message))) throw e;
    return new Promise(function (r) { setTimeout(r, 900); }).then(function () { return sbRetry(path, body, tok, (n || 0) + 1); });
  });
}
var PREVIEW_TOK = '';
// 🔒 Dec 24 2026 security: a shop's icon / emoji / background goes into the page as it is, so it may hold no code: signs that can open
// a tag, a quote or a command are taken out (the database takes them out too, trigger _clean_icons)
var ICO = function (t, d) { return String(t || '').replace(/[<>"'&`\\;(){}=\/]/g, '').slice(0, 16) || d; };
var CSSV = function (t) { return String(t || '').replace(/[<>"'`\\;{}]/g, '').replace(/url\s*\(|expression|javascript:/gi, ''); };
// Store address: yourshop.myrosebd.com (subdomain), /shop/yourshop, or ?store=yourshop
var hostSub = ((location.hostname.match(/^([a-z0-9-]+)\.myrosebd\.com$/) || [])[1]) || '';
if (hostSub === 'www') hostSub = '';
if (hostSub && window.ROSE_STORES[hostSub] && !qs.get('s')) qs.set('s', hostSub);
var liveSlug = qs.get('store') || ((location.pathname.match(/^\/shop\/([a-z0-9-]+)/) || [])[1]) || (hostSub && !window.ROSE_STORES[hostSub] ? hostSub : '');
// Own domain (e.g. tajumar.com): find the store by its domain
var ownDomain = !liveSlug && !/(^|\.)myrosebd\.com$|\.vercel\.app$|^localhost$|^127\.0\.0\.1$/.test(location.hostname) ? location.hostname.replace(/^www\./, '') : '';
if (liveSlug || ownDomain) {
  if (!document.querySelector('#view h1')) document.getElementById('view').innerHTML = '<div class="panel" style="text-align:center;padding:40px">Loading…</div>';
  // Dec 4 2026 (LOCKED): the server already wrote this shop's rows into the page (api/shop.js) → open at once
  var EMB = window.__SHOP_DATA;
  if (!(EMB && EMB.r && Math.abs(Date.now() - EMB.t) < 180000 && (ownDomain ? EMB.domain === ownDomain : EMB.slug === liveSlug) && !qs.get('design'))) EMB = null;
  (EMB ? Promise.resolve([EMB.r]) : sbRetry(ownDomain ? 'stores?select=*&custom_domain=eq.' + encodeURIComponent(ownDomain) : 'stores?select=*&slug=eq.' + encodeURIComponent(liveSlug))).then(function (st) {
    var r = st[0];
    if (!r) return ownerSignInFresh().then(function (ot) {
      if (!ot) return st;
      return sbRetry(ownDomain ? 'stores?select=*&custom_domain=eq.' + encodeURIComponent(ownDomain) : 'stores?select=*&slug=eq.' + encodeURIComponent(liveSlug), null, ot).then(function (s2) {
        if (s2 && s2[0]) { PREVIEW_TOK = ot; return [s2[0]]; }
        return [];
      }, function () { return []; });
    });
    return st;
  }).then(function (st) {
    var r = st[0];
    // 🔒 Dec 25 2026: this phone's own new shop got its real name → its new address (go.html)
    if (!r) { try { var ms = JSON.parse(localStorage.getItem('rose_my_shop') || 'null'); if (ms && ms.id && ms.slug === liveSlug) { localStorage.removeItem('rose_my_shop'); location.replace('/go.html?s=' + encodeURIComponent(ms.id)); return new Promise(function () {}); } } catch (e) {} }
    // 🔒 Dec 14 2026 (owner OK, shop_plan_expiry_mockup): a paused shop says so in Bangla, with the shop's own WhatsApp
    if (!r) return sb('rpc/store_status', ownDomain ? { p_domain: ownDomain } : { p_slug: liveSlug }).then(function (x) {
      if (x !== 'paused') throw new Error('This store is not open yet.');
      return sb('rpc/store_paused_info', ownDomain ? { p_domain: ownDomain } : { p_slug: liveSlug }).then(function (i) { var e = new Error('paused'); e.paused = i || {}; throw e; }, function () { var e = new Error('paused'); e.paused = {}; throw e; });
    }, function (e) { if (e && e.paused) throw e; throw new Error('This store is not open yet.'); });
    return (EMB && EMB.r.id === r.id ? Promise.resolve([EMB.cats, EMB.prods]) : Promise.all([sb('store_categories?select=*&store_id=eq.' + r.id + '&order=sort', null, PREVIEW_TOK), sb('store_products?select=id,category_id,name,description,price,old_price,stock,sku,emoji,images,options_label,options,rx,active,sort,short_description,specs,on_offer,weight_kg,seo,videos,size_kg,option_prices,return_days,return_note&store_id=eq.' + r.id + '&active=eq.true&order=sort', null, PREVIEW_TOK)])).then(function (x) {
      var cats = x[0], prods = x[1], byId = {}, subOf = {}, idx = {};
      cats.forEach(function (c) { idx[c.id] = c; });
      // subcategories (Clothing › Shirt): products of a subcategory belong to the main category too
      var tops = cats.filter(function (c) { return !c.parent_id || !idx[c.parent_id]; });
      cats.forEach(function (c) { var t = c.parent_id && idx[c.parent_id]; byId[c.id] = t ? t.name : c.name; if (t) subOf[c.id] = c.name; });
      var subs = {}, cdesc = {};
      tops.forEach(function (t) { cdesc[t.name] = t.description || ''; subs[t.name] = cats.filter(function (c) { return c.parent_id === t.id; }).map(function (c) { cdesc[t.name + '/' + c.name] = c.description || ''; return [c.name, ICO(c.icon, '🏷️'), c.banner_url || '', c.logo_url || '']; }); });
      // 🔒 Jan 1 2027 19:47 (owner): only the shop's own banners; an empty one is left out, and no made-up second banner is added to a shop that has one
      var own = (r.banners || []).filter(function (b) { return b && (b.img || b.title || b.h); });
      var banners = (own.length ? own : [{ title: r.name, badge: r.tagline || 'Shop now', icon: r.logo }]).map(function (b) {
        return { title: b.title, badge: b.badge, h: b.h || '', sub: b.sub || '', icon: ICO(b.icon || r.logo, '🛍️'), img: b.img || '', bg: b.bg ? CSSV(b.bg) : 'linear-gradient(120deg,#ffffff,' + r.color + ')' };
      });
      if (!own.length) banners.push({ title: 'Best Quality, Best Price', badge: 'Order now', icon: ICO(r.logo, '🛍️'), bg: 'linear-gradient(120deg,#fef3c7,' + r.accent + ')' });
      var S = {
        live: true, id: r.id, seo: r.seo || {}, slug: r.slug, template: r.template, logoUrl: r.logo_url || '', logoFoot: r.logo_footer_url || '', name: r.name, tagline: r.tagline || '', logo: ICO(r.logo, '🛍️'), type: 'Store', color: CSSV(r.color), accent: CSSV(r.accent),
        city: r.city || 'Dhaka', phone: r.phone, email: r.email, address: r.address, licence: r.licence, verified: !!r.verified, verifiedDoc: r.verified_doc || '', nameBn: r.name_bn || '', email2: r.email2 || '', whatsapp: r.whatsapp || '', phone2: r.phone2 || '',
        pharmacy: r.template === 'medicare' && prods.some(function (p) { return p.rx; }), banners: banners,
        trust: r.trust && r.trust.length ? r.trust : ['🚚 Home delivery', '✅ Quality products', '💬 Live chat', '💳 Easy payment'],
        design: r.design || {}, studio: r.studio || null,
        categories: tops.map(function (c) { return [c.name, ICO(c.icon, '🏷️'), c.banner_url || '', c.logo_url || '']; }), subs: subs, catDesc: cdesc, sectionTitle: 'Popular Products',
        note: r.note || ('Delivery: ' + r.delivery_inside + ' Tk inside Dhaka, ' + r.delivery_outside + ' Tk outside.'),
        delIn: r.delivery_inside, delOut: r.delivery_outside, delKgIn: r.delivery_kg_inside, delKgOut: r.delivery_kg_outside, payNumbers: r.pay_numbers || {}, pixels: r.pixels || {}, social: r.social || {}, policies: r.policies || {}, rewards: r.rewards || {}, hideRose: !!r.hide_rose, offerBanners: (r.offer_banners || []).filter(function (b) { return b && b.img; }),
      };
      var P = prods.map(function (p, i) {
        return { id: i, uuid: p.id, name: p.name, cat: byId[p.category_id] || 'Others', sub: subOf[p.category_id] || '', e: ICO(p.emoji, '📦'), img: fullImg((p.images || [])[0], 600), imgs: (p.images || []).map(function (u) { return fullImg(u, 900); }),
          price: +p.price, old: +(p.old_price || p.price), rx: p.rx, desc: p.description || '', short: p.short_description || '', long: p.description || '', specs: p.specs || {}, stock: p.stock, optLabel: p.options_label, opts: p.options || [],
          rating: (4 + ((i * 7) % 10) / 10).toFixed(1), sold: 0, of: !!p.on_offer, kg: +p.weight_kg || 0, sku: p.sku || '', seo: p.seo || {}, vids: p.videos || [], sizeKg: p.size_kg || {}, optPrice: p.option_prices || {}, ret: p.return_days == null ? null : +p.return_days, retNote: p.return_note || '', lite: !!p.lite };
      });
      if (P.some(function (p) { return p.cat === 'Others'; }) && !S.categories.some(function (c) { return c[0] === 'Others'; })) S.categories.push(['Others', '🏷️']);
      // 🔒 Jan 1 2027 20:37 (owner: the sample categories stayed after the samples were gone): a real shop shows only categories that have a product
      if (P.length) { var hasP = S.categories.filter(function (c) { return P.some(function (p) { return p.cat === c[0]; }); }); if (hasP.length) S.categories = hasP; }
      start(S, P, r.slug);
    });
  }).catch(function (e) {
    var dbar = document.getElementById('demoBar'); if (dbar) dbar.style.display = 'none';
    var ft0 = document.querySelector('footer'); if (ft0) ft0.style.display = 'none';
    var net = /fetch|network|load failed|Failed/i.test(String(e && e.message));
    if (e && e.paused) {
      var pw = String(e.paused.whatsapp || '').replace(/\D/g, ''); if (/^01\d{9}$/.test(pw)) pw = '88' + pw;
      var pn = String(e.paused.name || '').replace(/[<>&"]/g, '');
      document.getElementById('view').innerHTML = '<div class="panel" style="text-align:center;padding:40px">🛍️<h3>' + (pn ? pn + ' — ' : '') + 'দোকানটি সাময়িক বন্ধ আছে</h3><p style="color:#64748b;font-size:14px">অর্ডার বা খোঁজখবরের জন্য দোকানে সরাসরি যোগাযোগ করুন।</p>' +
        (pw ? '<a class="btn" style="display:inline-block;width:auto;padding:10px 18px;background:#0f6e56;color:#fff;text-decoration:none" href="https://wa.me/' + pw + '" target="_blank" rel="noopener">WHATSAPP THE SHOP</a>' : '') +
        '<p style="margin-top:14px;font-size:13px;color:#64748b">Store owner? <a style="color:var(--c);font-weight:700" href="https://www.myrosebd.com/shop-door?open=store">Open your admin</a> to renew.</p></div>';
      return;
    }
    document.getElementById('view').innerHTML = '<div class="panel" style="text-align:center;padding:40px">🛍️<h3>' + (net ? 'Could not load the store. Check the internet and try again.' : (e.message || 'Store not found')) + '</h3>' +
      '<button class="btn" style="display:inline-block;width:auto;padding:10px 18px" onclick="location.reload()">Try again</button>' +
      (net ? '' : '<p style="margin-top:14px;font-size:13px;color:#64748b">Store owner? <a style="color:var(--c);font-weight:700" href="https://www.myrosebd.com/shop-door?open=store">Open your admin</a> to preview or publish.</p>') + '</div>';
  });
} else {
  var demoId = qs.get('s') || 'foodbazaar';
  var DS = window.ROSE_STORES[demoId] || window.ROSE_STORES.foodbazaar;
  start(DS, DS.products.map(function (p, i) {
    return { id: i, name: p[0], cat: p[1], e: p[2], price: p[3], old: p[4], rx: p[5] === 'rx', img: p[6] ? window.ROSE_IMG(p[6]) : '', imgs: p[6] ? [window.ROSE_IMG(p[6], 900)] : [], rating: (4 + ((i * 7) % 10) / 10).toFixed(1), sold: 0 };
  }), '');
}

// ROSE design: only safe values (colours, a few shapes, themes) change this one store's look
function applyDesign(d, preview) {
  d = d || {};
  var THEMES = {
    birthday: { bg: '#fff1f7', ribbon: '🎈 🎉 🎂 🎁 🎈' }, eid: { bg: '#f0fdf4', ribbon: '🌙 ✨ Eid Mubarak ✨ 🌙' }, ramadan: { bg: '#f5f3ff', ribbon: '🌙 Ramadan Kareem 🌙' },
    winter: { bg: '#eff6ff', ribbon: '❄️ Winter collection ❄️' }, valentine: { bg: '#fff1f2', ribbon: '❤️ 💝 ❤️' }, pohela: { bg: '#fff7ed', ribbon: '🌼 শুভ নববর্ষ 🌼' },
    victory: { bg: '#f0fdf4', ribbon: '🇧🇩 Victory Day 🇧🇩' }, sale: { bg: '#fefce8', ribbon: '🔥 BIG SALE 🔥' }, wedding: { bg: '#fffbeb', ribbon: '💍 ✨ 💐' },
  };

  var hex = function (v) { return /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(v || '') ? v : ''; };
  var th = THEMES[d.theme] || null;
  var R = { square: '4px', soft: '10px', round: '16px', pill: '999px' }[d.radius] || '';
  var F = { rounded: '"Nunito","Varela Round",system-ui,sans-serif', serif: 'Georgia,"Times New Roman",serif', bold: '"Arial Black",system-ui,sans-serif' }[d.font] || '';
  var c = [];
  if (hex(d.btn)) c.push('.btn,.pill{background:' + d.btn + '!important}');
  if (hex(d.btn_text)) c.push('.btn{color:' + d.btn_text + '!important}');
  if (R) c.push('.btn{border-radius:' + R + '!important}.card{border-radius:' + (d.radius === 'pill' ? '22px' : R) + '!important}');
  var bg = hex(d.bg) || (th && th.bg); if (bg) c.push('html,body{background:' + bg + '!important}');
  if (hex(d.card)) c.push('.card,.panel{background:' + d.card + '!important}');
  if (hex(d.header)) c.push('header.top{background:' + d.header + '!important}');
  if (hex(d.price)) c.push('.price b{color:' + d.price + '!important}');
  if (hex(d.ink)) c.push('body{color:' + d.ink + '}');
  if (hex(d.accent)) document.documentElement.style.setProperty('--c', d.accent);
  if (F) c.push('body{font-family:' + F + '}');
  var st = document.getElementById('roseDesign'); if (!st) { st = document.createElement('style'); st.id = 'roseDesign'; document.head.appendChild(st); }
  st.textContent = c.join('\n');
  var rib = String(d.ribbon || (th && th.ribbon) || '').replace(/[<>{}]/g, '').slice(0, 80);
  var old = document.getElementById('roseRibbon'); if (old) old.remove();
  if (rib) { var rb = document.createElement('div'); rb.id = 'roseRibbon'; rb.style.cssText = 'text-align:center;padding:6px 10px;font:600 13px/1.4 system-ui,sans-serif;background:' + (hex(d.btn) || 'var(--c)') + ';color:' + (hex(d.btn_text) || '#fff'); rb.textContent = rib; var hd = document.querySelector('header.top'); if (hd) hd.parentNode.insertBefore(rb, hd); }
  if (preview) { var pb = document.createElement('div'); pb.style.cssText = 'position:fixed;left:50%;bottom:84px;transform:translateX(-50%);z-index:95;background:#111;color:#fff;font:600 12px system-ui;padding:6px 12px;border-radius:999px'; pb.textContent = 'ROSE design preview · not saved yet'; document.body.appendChild(pb); }
}
function start(S, P, liveId) {
  var id = liveId || (qs.get('s') || 'foodbazaar');
  if (liveId) {
    var db = document.getElementById('demoBar'); if (db) db.style.display = 'none';
    if (PREVIEW_TOK) { var pv = document.createElement('div'); pv.style.cssText = 'display:block;width:100%;box-sizing:border-box;background:#f59e0b;color:#111;font:700 12px/1.35 system-ui,sans-serif;text-align:center;padding:6px 10px'; pv.textContent = 'PREVIEW · Only you see this. Tap PUBLISH in admin.'; document.body.insertBefore(pv, document.body.firstChild); }
  }
  else { var al = document.getElementById('adminLink'); if (al) al.href = '/demos/admin.html?s=' + encodeURIComponent(id); document.body.classList.add('demoshop'); /* 🔒 Dec 20 2026: header sits under the black demo bar */ }
  var root = document.documentElement;
  root.style.setProperty('--c', S.color);
  root.style.setProperty('--a', S.accent);
  // the owner's own look (made with ROSE): ?design=… shows a preview only, nothing is saved
  var dz = S.design || {};
  try { var dq = qs.get('design'); if (dq) dz = JSON.parse(decodeURIComponent(escape(atob(dq)))); } catch (e) {}
  applyDesign(dz, !!qs.get('design'));
  // LOCKED (Nov 29 2026): the admin's big changes for this one shop (27 SITE STUDIO, studio.js)
  if (window.ROSE_STUDIO) window.ROSE_STUDIO.fromStore(S.studio);
  var spt = (S.studio || {}).paint || {}; window.__btnOwn = !!(dz.btn || dz.btn_text || spt.add_to_cart || spt.order_now || spt.all_buttons || spt.second_buttons); // 🔒 Jan 2 2027: own button colours stay (cartbtn.js)
  document.title = S.live ? ((S.seo && S.seo.title) || (S.name + (S.tagline ? ' · ' + S.tagline : ''))) : S.name + ' · ' + S.tagline + ' (Demo)';
  (function () { var md = document.querySelector('meta[name="description"]'); if (md) md.setAttribute('content', S.live ? ((S.seo && S.seo.description) || (S.name + ': ' + (S.tagline || 'online shop') + '. Home delivery, ' + (S.city || 'Bangladesh') + '.')) : 'Demo online store made with ROSE Store Builder.'); })();

  var tk = function (n) { return '৳ ' + n.toLocaleString('en-IN'); };
  var off = function (p) { return p.old > p.price ? Math.round((1 - p.price / p.old) * 100) : 0; };
  var bimg = function (u) { return /^https?:/.test(u) ? (window.__fit ? window.__fit(u, 900) : u) : window.ROSE_IMG(u, 900); }; /* 🔒 Dec 17 2026: same 900 as the server's first banner → one download (imgfit.js) */
  // 🔒 Dec 12 2026 (owner: photos small and fast, never broken): cards use the photo's SMALL COPY (name-s.webp, 480 px);
  // if a shop's small copy is not made yet, the big photo loads instead, then the emoji. LOCKED.
  var sm = window.ROSE_SM = function (u) { u = String(u || ''); return /\/storage\/v1\/object\/public\/store-media\/[0-9a-f-]{36}\/[^?#]+\.(webp|jpe?g)$/i.test(u) && !/-s\.webp$/i.test(u) ? u.replace(/\.(webp|jpe?g)$/i, '-s.webp') : u; };
  window.__imgf = function (el, e) { var o = el.getAttribute('data-o'); if (o && el.src.indexOf(o) < 0) { el.removeAttribute('data-o'); el.src = o; } else el.parentNode.textContent = e; };
  var pic = function (p, big) { if (!p.img) return p.e; var s = sm(p.img); return '<img src="' + esc(s) + '"' + (s !== p.img ? ' data-o="' + esc(p.img) + '"' : '') + ' alt="' + esc(p.name) + '" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:cover;font-size:12px" onerror="__imgf(this,\'' + p.e + '\')">'; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  // 🔒 Dec 12 2026 (owner OK, return-mockup): a product's return window — its own (ReturnRule.tsx) or the shop's rule;
  // null when the shop never set one. Shown as a short line near the price, in the Return row and on checkout. LOCKED.
  var retOf = function (p) { var d = p && p.ret != null ? +p.ret : (S.policies && S.policies.return_days != null && S.policies.return_days !== '' ? +S.policies.return_days : null); return isFinite(d) ? d : null; };
  var bnNum = function (n) { return LANG === 'bn' ? String(n).replace(/\d/g, function (x) { return '০১২৩৪৫৬৭৮৯'[+x]; }) : String(n); };
  var retLine = function (d) { return d == null ? '' : d > 0 ? (LANG === 'bn' ? bnNum(d) + ' দিনে ফেরত' : d + '-day returns') : (LANG === 'bn' ? 'ফেরত নেওয়া হয় না' : 'No returns'); };

  var KIND = window.ROSE_KINDS[window.ROSE_KIND_OF[S.template || id] || 'fashion'] || window.ROSE_KINDS.fashion;
  // 🔒 Dec 25 2026: a product of the all-products shop shows the details of its own kind (stores.js, specs._kind)
  if (!S.live && window.ROSE_CRAFT_DEMO) P.forEach(function (p) { var h = window.ROSE_CRAFT_DEMO[p.name]; if (h) { p.specs = h.specs; p.optLabel = h.label; p.opts = h.opts; p.kg = h.kg; } }); // 🔒 Dec 25 2026 14:22: handmade pieces (stores.js)
  function prodKind(p) { return window.ROSE_KINDS[p.specs && p.specs._kind] || KIND; }
  var DIN = S.delIn != null ? +S.delIn : 70, DOUT = S.delOut != null ? +S.delOut : 130;
  var DKIN = S.delKgIn != null ? +S.delKgIn : 15, DKOUT = S.delKgOut != null ? +S.delKgOut : 25;
  // Weight: demo products get a weight from the name ("Potatoes 1kg") or a normal weight for the shop kind
  var KINDKEY = window.ROSE_KIND_OF[S.template || id] || 'fashion';
  P.forEach(function (p) { if (p.kg == null) p.kg = window.ROSE_KG(p.name) || window.ROSE_DEMO_KG[KINDKEY] || 0.5; });
  var kgT = window.ROSE_KG_TEXT;
  // weight of one piece: the option's weight ("5kg", "1 L") or the product's weight
  // Dec 4 2026 (owner OK, LOCKED): extra price of an option (Black +50) → the price of one piece
  function optX(p, opt) { var v = p && p.optPrice ? +p.optPrice[opt] || +p.optPrice[String(opt || '').split(' · ')[0]] || 0 : 0; /* Dec 28 2026: "size · colour" (pdp2.js) */ return v > 0 ? v : 0; }
  function upr(c) { var p = P[c.id]; return p ? p.price + optX(p, c.opt) : 0; }
  // Dec 4 2026 (owner OK, LOCKED): promo codes the owner shows on the shop (store_public_coupons) — product page box,
  // a tag on cards, tap-to-use at checkout and Account › My Coupons. The server still checks every code.
  var CPN = [];
  function cpFor(p) { if (!p || !p.uuid) return null; for (var i = 0; i < CPN.length; i++) { var c = CPN[i]; if (!c.products || !c.products.length || c.products.indexOf(p.uuid) >= 0) return c; } return null; }
  function cpOff(c) { return c.kind === 'pct' ? (+c.value) + '%' : tk(+c.value); }
  function cpTag(p) { var c = cpFor(p); return c ? '<span class="cptag">🏷️ ' + esc(c.code) + '</span>' : ''; }
  function cpBox(p) { var c = cpFor(p); if (!c) return ''; return '<div class="cpbox"><span style="font-size:20px">🏷️</span><div style="flex:1;min-width:0"><small>' + (LANG === 'bn' ? 'প্রোমো কোড · আরও ' + cpOff(c) + ' ছাড়' : 'Promo code · extra ' + cpOff(c) + ' off') + (c.min > 0 ? ' · min ' + tk(+c.min) : '') + '</small><b>' + esc(c.code) + '</b></div><button class="btn" style="width:auto;padding:8px 14px;background:#16a34a" onclick="__roseCp.cpCopy(\'' + esc(c.code) + '\',this)">' + (LANG === 'bn' ? 'কপি' : 'COPY') + '</button></div>'; }
  window.__roseCp = {};
  window.__roseCp.cpCopy = function (code, b) { try { navigator.clipboard.writeText(code); } catch (e) {} try { localStorage.setItem('rose_cp_pick_' + (S.slug || id), code); } catch (e) {} if (b) b.textContent = '✓'; };
  window.__roseCp.cpUse = function (code) { var f = document.getElementById('fCoupon'); if (f) { f.value = code; if (window.applyCoupon) window.applyCoupon(); } };
  if (S.live && S.slug && window.__roseRw) window.__roseRw.catchRef(S, S.slug || id); // Dec 12 2026: refer link (rewards.js)
  if (S.live && S.slug) sb('rpc/store_public_coupons', { p_slug: S.slug }).then(function (r) { CPN = Array.isArray(r) ? r : []; if (CPN.length && typeof route === 'function') { try { route(); } catch (e) {} } }, function () {});
  function itemKg(pid, opt) { var k = window.ROSE_KG(opt); return k != null ? k : (P[pid] ? +P[pid].kg || 0 : 0); }
  function cartKg() { return Math.round(st.cart.reduce(function (a, c) { return a + itemKg(c.id, c.opt) * c.q; }, 0) * 1000) / 1000; }
  function delFor(zone, kg) { return zone === 'inside' ? window.ROSE_DEL(DIN, DKIN, kg) : window.ROSE_DEL(DOUT, DKOUT, kg); }
  var PAYS = [['cod', '💵 Cash on Delivery'], ['bkash', 'bKash'], ['nagad', 'Nagad'], ['rocket', 'Rocket']].concat(S.live ? [] : [['card', '💳 Card (VISA/Master)'], ['bank', '🏦 Bank transfer']]);
  // cart + wishlist (memory, with storage when allowed)
  var KEY = 'rose_demo_' + id;
  var st = { cart: [], wish: [] };
  try { st = JSON.parse(localStorage.getItem(KEY)) || st; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} counts(); }
  function counts() {
    var c = st.cart.reduce(function (a, x) { return a + x.q; }, 0);
    var cc = document.getElementById('cCount'); cc.hidden = !c; cc.textContent = c;
    var w = document.getElementById('wCount'); w.hidden = !st.wish.length; w.textContent = st.wish.length;
    renderNav();
  }
  function toast(t) { var el = document.getElementById('toast'); el.textContent = t; el.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(function () { el.style.display = 'none'; }, 1800); }
  // ---- Facebook Pixel / Google Analytics 4 / TikTok Pixel (IDs set by the owner in 12 PIXELS & ANALYTICS)
  var TRK = { on: false };
  // Dec 6 2026 (owner: buyers abroad too, LOCKED): visitors outside Bangladesh are asked once before the shop's
  // Facebook / Google / TikTok tracking loads (cookie consent). Visitors in Bangladesh see nothing new.
  function loadPixels(px) {
    if (!px || !(px.fb || px.ga4 || px.tiktok)) return;
    var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    var ok = null; try { ok = localStorage.getItem('rose_cookie_ok'); } catch (e) {}
    if (tz === 'Asia/Dhaka' || ok === '1') return loadPixelsNow(px);
    if (ok === '0') return;
    var b = document.createElement('div'); b.id = 'cookieBar';
    b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Cookies');
    b.style.cssText = 'position:fixed;left:10px;right:10px;bottom:calc(74px + env(safe-area-inset-bottom));z-index:9999;max-width:520px;margin:0 auto;background:#0f172a;color:#f8fafc;border-radius:14px;padding:12px 14px;font-size:13px;line-height:1.4;box-shadow:0 8px 30px rgba(0,0,0,.25);display:flex;gap:10px;align-items:center;flex-wrap:wrap';
    b.innerHTML = '<span style="flex:1;min-width:180px">This shop uses cookies to measure visits and ads. <a href="https://www.myrosebd.com/privacy.html" target="_blank" rel="noopener" style="color:#93c5fd">Privacy</a></span>' +
      '<button type="button" id="ckNo" style="background:transparent;color:#e2e8f0;border:1px solid #475569;border-radius:10px;padding:7px 12px;font-size:13px">Decline</button>' +
      '<button type="button" id="ckYes" style="background:#16a34a;color:#fff;border:0;border-radius:10px;padding:7px 14px;font-size:13px;font-weight:700">Accept</button>';
    document.body.appendChild(b);
    var done = function (v) { try { localStorage.setItem('rose_cookie_ok', v); } catch (e) {} b.remove(); if (v === '1') loadPixelsNow(px); };
    document.getElementById('ckYes').onclick = function () { done('1'); };
    document.getElementById('ckNo').onclick = function () { done('0'); };
  }
  function loadPixelsNow(px) {
    if (!px) return;
    var fb = /^\d{10,20}$/.test(px.fb || '') ? px.fb : '', ga = /^G-[A-Z0-9]{4,15}$/.test(px.ga4 || '') ? px.ga4 : '', tt = /^[A-Z0-9]{10,30}$/.test(px.tiktok || '') ? px.tiktok : '';
    var add = function (src) { var e = document.createElement('script'); e.async = true; e.src = src; document.head.appendChild(e); };
    if (fb) {
      var f = window.fbq = function () { f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments); };
      if (!window._fbq) window._fbq = f; f.push = f; f.loaded = true; f.version = '2.0'; f.queue = [];
      add('https://connect.facebook.net/en_US/fbevents.js'); window.fbq('init', fb); window.fbq('track', 'PageView'); TRK.fb = true;
    }
    if (ga) {
      window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); };
      add('https://www.googletagmanager.com/gtag/js?id=' + ga); window.gtag('js', new Date()); window.gtag('config', ga, { currency: 'BDT' }); TRK.ga = true;
    }
    if (tt) {
      var w = window, q = w.ttq = w.ttq || []; w.TiktokAnalyticsObject = 'ttq'; // Jan 1 2027: without this and _u TikTok's own script sends nothing
      q.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie'];
      q.setAndDefer = function (t, e) { t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))); }; };
      for (var i = 0; i < q.methods.length; i++) q.setAndDefer(q, q.methods[i]);
      add('https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=' + tt + '&lib=ttq'); q._i = q._i || {}; q._i[tt] = []; q._i[tt]._u = 'https://analytics.tiktok.com/i18n/pixel/events.js'; q._t = q._t || {}; q._t[tt] = +new Date(); q._o = q._o || {}; q._o[tt] = {};
      w.ttq.page(); TRK.tt = true;
    }
    TRK.on = Boolean(fb || ga || tt);
  }
  var GA_NAME = { ViewContent: 'view_item', AddToCart: 'add_to_cart', InitiateCheckout: 'begin_checkout', Purchase: 'purchase' };
  // Dec 8 2026 (owner): ad pixels run just AFTER the tap is shown, so buttons answer at once (one tap works)
  function track(ev, d) { setTimeout(function () { trackNow(ev, d); }, 60); }
  function trackNow(ev, d) {
    d = d || {};
    vlog(VEV[ev], { name: d.items && d.items[0] && d.items.length === 1 ? d.items[0].name : '', id: d.ids && d.ids[0], amount: ev === 'Purchase' || ev === 'InitiateCheckout' ? d.value : null });
    if (!TRK.on) return;
    var data = { currency: 'BDT', value: Number(d.value) || 0, content_ids: d.ids || [], content_type: 'product', contents: (d.items || []).map(function (x) { return { id: String(x.id), quantity: x.q, price: x.price }; }) };
    // 🔒 Dec 4 2026 12:36 (owner OK): the browser Purchase carries the same id the server sends ("order_<no>"), so Meta /
    // TikTok count it once; then ROSE's server sends it too (store-track) — ad blockers cannot stop that one
    var eid = ev === 'Purchase' && d.order ? 'order_' + d.order : null;
    try { if (TRK.fb) { if (eid) window.fbq('track', ev, data, { eventID: eid }); else window.fbq('track', ev, data); } } catch (e) {}
    try { if (TRK.ga) window.gtag('event', GA_NAME[ev] || ev, { currency: 'BDT', value: data.value, transaction_id: d.order || undefined, items: (d.items || []).map(function (x) { return { item_id: String(x.id), item_name: x.name, price: x.price, quantity: x.q }; }) }); } catch (e) {}
    try { if (TRK.tt) window.ttq.track(ev === 'Purchase' ? 'CompletePayment' : ev, { currency: 'BDT', value: data.value, contents: data.contents.map(function (c) { return { content_id: c.id, quantity: c.quantity, price: c.price }; }) }, eid ? { event_id: eid } : undefined); } catch (e) {}
    if (eid) serverTrack(d.order);
  }
  function serverTrack(no) {
    try {
      if (!S.live || !S.slug) return;
      var ck = function (n) { var m = document.cookie.match(new RegExp('(?:^|; )' + n + '=([^;]*)')); return m ? decodeURIComponent(m[1]) : ''; };
      var qp = new URLSearchParams(location.search);
      var fbc = ck('_fbc') || (qp.get('fbclid') ? 'fb.1.' + Date.now() + '.' + qp.get('fbclid') : '');
      var ga = (ck('_ga') || '').split('.').slice(2).join('.');
      var ttclid = qp.get('ttclid') || (function () { try { return localStorage.getItem('rose_ttclid') || ''; } catch (e) { return ''; } })();
      fetch(SB_URL + '/functions/v1/store-track?forceFunctionRegion=ap-southeast-1', { /* Dec 30 2026: Singapore, TikTok refuses India */ method: 'POST', keepalive: true, headers: { apikey: SB_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'purchase', slug: S.slug, order_no: no, fbp: ck('_fbp'), fbc: fbc, ttp: ck('_ttp'), ttclid: ttclid, cid: ga, url: location.href, ua: navigator.userAgent }) }).catch(function () {});
    } catch (e) {}
  }
  try { var _tc = new URLSearchParams(location.search).get('ttclid'); if (_tc) localStorage.setItem('rose_ttclid', _tc); } catch (e) {}
  window.roseTrack = track;
  // ---- LOCKED (owner, Nov 30): VISITORS — the shop's own visitor log (no cookies sent anywhere else). Who came, from where
  // (Facebook / Google / WhatsApp / ad), phone or computer, city, product views, carts, orders, logins. Owner sees it in VISITORS.
  var VEV = { ViewContent: 'product', AddToCart: 'cart', InitiateCheckout: 'checkout', Purchase: 'order' };
  var VIS = (function () {
    if (!S.live) return null;
    var v = {}; try { v.id = localStorage.getItem('rose_vid'); if (!v.id) { v.id = 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); localStorage.setItem('rose_vid', v.id); } } catch (e) { v.id = 'v' + Math.random().toString(36).slice(2, 12); }
    var ss = null; try { ss = JSON.parse(sessionStorage.getItem('rose_vsrc')); } catch (e) {}
    if (!ss) {
      var q = new URLSearchParams(location.search), ref = (document.referrer || '').toLowerCase(), ua = navigator.userAgent || '', us = (q.get('utm_source') || '').toLowerCase();
      var src = /facebook|fb|meta|messenger/.test(us) || q.get('fbclid') || /facebook\.com|fb\.me|fb\.com|messenger\.com/.test(ref) || /FBAN|FBAV|FB_IAB|Messenger/.test(ua) ? 'facebook'
        : /insta/.test(us) || /instagram\.com/.test(ref) || /Instagram/.test(ua) ? 'instagram'
        : /whatsapp|wa/.test(us) || /whatsapp|wa\.me/.test(ref) || /WhatsApp/.test(ua) ? 'whatsapp'
        : /tiktok/.test(us) || q.get('ttclid') || /tiktok\.com/.test(ref) || /musical_ly|BytedanceWebview|TikTok/.test(ua) ? 'tiktok'
        : /youtube/.test(us) || /youtube\.com|youtu\.be/.test(ref) ? 'youtube'
        : /google/.test(us) || q.get('gclid') || /google\./.test(ref) ? 'google'
        : !ref || ref.indexOf(location.host) >= 0 ? 'direct' : 'other';
      var ad = !!(q.get('gclid') || /cpc|paid|ads?$|ppc|boost/.test((q.get('utm_medium') || '').toLowerCase()) || q.get('utm_campaign') || q.get('ad_id') || q.get('fb_ad'));
      ss = { s: src, ad: ad, c: (q.get('utm_campaign') || '').slice(0, 80) }; try { sessionStorage.setItem('rose_vsrc', JSON.stringify(ss)); } catch (e) {}
    }
    v.src = ss.s; v.ad = ss.ad; v.camp = ss.c || ''; v.dev = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent || '') ? 'phone' : 'computer';
    try { v.city = sessionStorage.getItem('rose_vcity'); } catch (e) {}
    v.geo = v.city != null ? Promise.resolve() : fetch('/api/geo', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) { v.city = (j && j.city) || ''; try { sessionStorage.setItem('rose_vcity', v.city); } catch (e) {} }).catch(function () { v.city = ''; });
    return v;
  })();
  function vlog(ev, d) {
    if (!VIS || !ev || /[?&]as=customer(&|$)/.test(location.search)) return;
    d = d || {};
    VIS.geo.then(function () {
      fetch(SB_URL + '/rest/v1/rpc/log_store_visit', { method: 'POST', keepalive: true, headers: { apikey: SB_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_slug: S.slug, p_visitor: VIS.id, p_ev: ev, p_path: (location.hash || '#/').slice(0, 200), p_product: d.id ? String(d.id) : null, p_name: d.name || null, p_amount: d.amount != null ? Number(d.amount) || 0 : null, p_source: VIS.src, p_ad: VIS.ad, p_device: VIS.dev, p_city: VIS.city || null }) }).catch(function () {});
    });
  }
  window.roseVisit = vlog;
  var lastView = '';
  function vview() { var h = (location.hash || '#/').split('?')[0]; if (h === lastView || /access_token=/.test(h)) return; lastView = h; vlog('view'); }
  // Dec 12 2026: first page logged after ?p= / ?page= set their page, so a Google landing is counted on the right page
  setTimeout(vview, 0); window.addEventListener('hashchange', vview);
  if (S.live) loadPixels(S.pixels);
  if (S.hideRose) { var hr = document.createElement('style'); hr.textContent = '.made-rose{display:none!important}'; document.head.appendChild(hr); }
  function addCart(pid, opt, q) {
    // 🔒 Dec 18 2026 (owner: "check carefully"): never more than the stock in the cart (the server refuses it too)
    var sk = S.live && P[pid] && typeof P[pid].stock === 'number' ? P[pid].stock : null;
    if (sk !== null) {
      var inCart = st.cart.reduce(function (a, x) { return a + (x.id === pid ? x.q : 0); }, 0);
      if (sk <= 0) return toast(LANG === 'bn' ? 'স্টকে নেই' : 'Out of stock');
      if (inCart + (q || 1) > sk) { q = sk - inCart; if (q <= 0) return toast(LANG === 'bn' ? 'মাত্র ' + String(sk).replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[+d]; }) + 'টি আছে' : 'Only ' + sk + ' left'); }
    }
    var ex = st.cart.find(function (x) { return x.id === pid && x.opt === (opt || ''); });
    if (ex) ex.q += q || 1; else st.cart.push({ id: pid, opt: opt || '', q: q || 1 });
    save(); toast('Added to cart');
    var tp = P[pid]; if (tp) track('AddToCart', { value: tp.price * (q || 1), ids: [String(pid)], items: [{ id: pid, name: tp.name, price: tp.price, q: q || 1 }] });
  }
  function toggleWish(pid) {
    var i = st.wish.indexOf(pid);
    if (i >= 0) st.wish.splice(i, 1); else st.wish.push(pid);
    save(); toast(i >= 0 ? 'Removed from wishlist' : 'Saved to wishlist');
  }
  window.__rose = { add: addCart, wish: toggleWish, toast: toast,
  have: function () { return st.cart.reduce(function (a, x) { return a + x.q; }, 0); }, // 🔒 Jan 2 2027: cartbtn.js (how many are in the cart)
  acc: function (btn) { var box = btn.parentNode, open = !box.classList.contains('on'); [].forEach.call(box.parentNode.querySelectorAll('.pacc'), function (x) { x.classList.remove('on'); x.querySelector('.pab').hidden = true; }); if (open) { box.classList.add('on'); box.querySelector('.pab').hidden = false; } },
  share: function (i) {
    var pr = P[i], u = location.href;
    if (navigator.share) navigator.share({ title: pr ? pr.name : document.title, url: u }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { toast('Link copied'); }, function () { toast(u); });
    else toast(u);
  } };

  // header + footer
  if (S.logoUrl) { document.getElementById('logoIc').innerHTML = '<img crossorigin="anonymous" src="' + esc(S.logoUrl) + '" alt="' + esc(S.name) + ' logo" style="height:38px;width:auto;max-width:90px;object-fit:contain">'; var hl = document.querySelector('#logoIc img'); hl.onload = function () { if (window.__cutBg) window.__cutBg(hl); }; }
  else document.getElementById('logoIc').textContent = S.logo;
  document.getElementById('logoName').textContent = S.name;
  if (window.__vtick) window.__vtick(S); /* 🔒 Dec 13 2026: blue verified tick after the name (vtick.js) */
  document.getElementById('logoTag').textContent = S.tagline;
  document.getElementById('city').innerHTML = IC.pin + esc(S.city) + IC.down;
  document.getElementById('hWish').insertAdjacentHTML('afterbegin', IC.heart);
  document.getElementById('hCart').insertAdjacentHTML('afterbegin', IC.cart);
  document.getElementById('hBell').insertAdjacentHTML('afterbegin', IC.bell);
  if (!S.live) { var bc = document.getElementById('bCount'); bc.hidden = false; bc.textContent = '3'; }
  document.getElementById('sIc').remove();
  document.getElementById('camBtn').innerHTML = IC.cam;
  document.getElementById('sBtn').innerHTML = IC.search;
  document.getElementById('foot').innerHTML =
    '<div><h4>' + S.logo + ' ' + esc(S.name) + '</h4>' + (S.nameBn ? '<p style="font-weight:600;color:#e2e8f0">' + esc(S.nameBn) + '</p>' : '') + '<p>' + esc(S.tagline) + '</p>' +
    (S.live ? (S.address ? '<p>📍 ' + esc(S.address) + '</p>' : '') + (S.whatsapp ? '<p>💬 <a href="https://wa.me/88' + esc(S.whatsapp) + '" target="_blank" rel="noopener">WhatsApp ' + esc(S.whatsapp) + '</a></p>' : '') + (S.phone && S.phone !== S.whatsapp ? '<p>📞 ' + esc(S.phone) + '</p>' : '') + (S.phone2 ? '<p>📞 ' + esc(S.phone2) + '</p>' : '') + (S.email ? '<p>✉️ ' + esc(S.email) + '</p>' : '') + (S.email2 ? '<p>✉️ ' + esc(S.email2) + '</p>' : '')
      : '<p>📍 House 12, Road 5, ' + S.city + ' (demo address)</p><p>📞 +880 1XXX-XXXXXX</p><p>✉️ hello@' + id + '.myrosebd.com</p>') +
    (S.licence ? '<p><b>Licence:</b> ' + esc(S.licence) + '</p>' : '') +
    '<p>Facebook · YouTube · TikTok · Instagram</p></div>' +
    '<div><h4>Shop</h4><p><a href="#/categories">All categories</a></p><p><a href="#/wishlist">Wishlist</a></p><p><a href="#/cart">Cart</a></p><p><a href="#/account">My orders</a></p></div>' +
    '<div><h4>Help</h4><p><a href="#/about">About us</a></p><p><a href="#/about">Contact</a></p><p><a href="#/page/return">Return policy</a></p><p><a href="#/page/privacy">Privacy</a></p><p><a href="#/page/terms">Terms</a></p></div>' +
    '<div><a href="https://www.myrosebd.com/" class="made-rose" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:6px;font-size:11px;color:var(--mute)"><img src="/icons/shop-admin-192.png?v=1" alt="" style="width:20px;height:20px;border-radius:5px;background:#fff;object-fit:contain">Made with ROSE · myrosebd.com</a><a href="https://www.myrosebd.com/policies.html" target="_blank" rel="noopener" style="display:block;margin-top:10px;font-size:11px;color:var(--mute)">Privacy · Terms · Refund</a><h4 style="margin-top:12px">Get the app</h4><span class="store-btn">▶ Google Play</span></div><div class="payrow"><span class="pl">We accept</span><div class="paylogos">' + ['bkash', 'nagad', 'rocket', 'visa', 'mastercard', 'cod'].map(function (k) { return '<span title="' + k + '">' + window.ROSE_LOGO(k, 18, true) + '</span>'; }).join('') + '</div>';

  var navOfK = 0, navOfT = null;
  function navOfTick() {
    clearInterval(navOfT);
    navOfT = setInterval(function () {
      var pc = document.getElementById('navOfPic'), tg = document.getElementById('navOfTag'); if (!pc) return;
      var L = P.filter(function (p) { return off(p) >= 10 && (p.img || p.e); }).sort(function (a, b) { return off(b) - off(a); }).slice(0, 15); if (L.length < 2) return;
      navOfK = (navOfK + 1) % L.length; var q = L[navOfK];
      pc.classList.add('fade'); setTimeout(function () { pc.innerHTML = q.img ? '<img src="' + esc(q.img) + '" alt="' + esc(q.name) + '" onerror="this.outerHTML=\'' + q.e + '\'">' : q.e; tg.textContent = '-' + off(q) + '% OFF'; pc.classList.remove('fade'); }, 200);
    }, 3000);
  }
  setTimeout(navOfTick, 500);
  function renderNav() {
    var h = location.hash || '#/';
    var c = st.cart.reduce(function (a, x) { return a + x.q; }, 0);
    var items = [['#/', IC.home, t('home')], ['#/categories', IC.grid, t('categories')], ['#/cart', IC.cart, t('cart')], ['#/account', IC.user, t('account')]]; // Dec 2 2026 16:38 (owner): no Offers tab
    // LOCKED (owner OK, Dec 2 2026 17:35; bigger + OFFERS button Dec 2 19:08): products with 10%+ off show in the middle of the bar (inside it, not above),
    // a new one every 3 s; tap opens OFFERS. No such product = the four buttons only.
    var OFS = P.filter(function (p) { return off(p) >= 10 && (p.img || p.e); }).sort(function (a, b) { return off(b) - off(a); }).slice(0, 15);
    // Dec 2 2026 19:00 (owner): no 10%+ product = a plain OFFERS button (offer banner picture if uploaded, else 🎁); always opens OFFERS
    items.splice(2, 0, ['#/offers', '', '']);
    document.getElementById('nav').innerHTML = '<div class="in has5">' + items.map(function (it) {
      var on = it[0] === '#/' ? (h === '#/' || h === '#' || h === '') : h.indexOf(it[0]) === 0;
      if (it[0] === '#/offers' && !OFS.length) { var bn = (S.offerBanners || [])[0]; return '<a href="#/offers" class="ofb2' + (on ? ' on' : '') + '" aria-label="Offers"><span class="obub' + (bn ? '' : ' gift') + '">' + (bn ? '<img src="' + esc(bn.img) + '" alt="' + esc(S.name) + ' offers" onerror="this.outerHTML=\'🎁\'">' : '🎁') + '</span><b>OFFERS</b></a>'; }
      if (it[0] === '#/offers') { var q = OFS[(navOfK || 0) % OFS.length]; return '<a href="#/offers" class="ofb2' + (on ? ' on' : '') + '" aria-label="Offers"><span class="obub" id="navOfPic">' + (q.img ? '<img src="' + esc(q.img) + '" alt="' + esc(q.name) + '" onerror="this.outerHTML=\'' + q.e + '\'">' : q.e) + '</span><b id="navOfTag">-' + off(q) + '% OFF</b></a>'; }
      if (it[0] === '#/offers') return '<a href="#/offers" class="mid' + (on ? ' on' : '') + '"><span class="mi">' + it[1] + '</span>' + it[2] + '</a>';
      return '<a href="' + it[0] + '" class="' + (on ? 'on' : '') + '">' + it[1] + it[2] + (it[0] === '#/cart' && c ? '<i>' + c + '</i>' : '') + '</a>';
    }).join('') + '</div>';
    // 🔒 Dec 19 2026 (owner OK, pc_account_mockup): on PC the phone bar is hidden (CSS) and these links sit next to the shop name
    try {
      var lg = document.querySelector('header.top .logo'), pn = document.getElementById('pcnav');
      if (lg && !pn) { pn = document.createElement('nav'); pn.id = 'pcnav'; pn.className = 'pcnav'; lg.insertAdjacentElement('afterend', pn); }
      if (pn) pn.innerHTML = [['#/', t('home')], ['#/categories', t('categories')], ['#/offers', t('offers')], ['#/account', t('account')]].map(function (x) {
        var on = x[0] === '#/' ? (h === '#/' || h === '#' || h === '') : h.indexOf(x[0]) === 0;
        return '<a href="' + x[0] + '"' + (on ? ' class="on"' : '') + '>' + esc(x[1]) + '</a>';
      }).join('');
    } catch (e) {}
  }

  /* Jan 1 2027 (owner: a clothes shop may sell medicine too): a product added as Medicine has its Rx sign in every shop */ var rxOf = function (p) { return p.rx && (PHARM || (p.specs && p.specs._kind === 'pharmacy')); };
  var PHARM = /medicare|pharm/i.test((S.template || '') + ' ' + (S.type || '') + ' ' + (typeof demoId === 'string' ? demoId : ''));
  function card(p) {
    var w = st.wish.indexOf(p.id) >= 0;
    return '<div class="card"><a href="#/p/' + p.id + '"><div class="img">' + pic(p) + '</div></a>' +
      (off(p) ? '<span class="off">-' + off(p) + '%</span>' : '') + cpTag(p) + (rxOf(p) ? '<span class="rx" style="top:40px">Rx</span>' : '') +
      '<button class="heart' + (w ? ' on' : '') + '" aria-label="Wishlist" onclick="__rose.wish(' + p.id + ');route()">' + IC.heart + '</button>' +
      '<div class="body"><a class="t" href="#/p/' + p.id + '">' + esc(p.name) + '</a>' +
      '<div class="price"><b>' + tk(p.price) + '</b>' + (off(p) ? '<s>' + tk(p.old) + '</s>' : '') + '</div>' +
      '<button class="btn" onclick="__rose.add(' + p.id + ')">' + IC.cart + t('addCart') + '</button></div></div>';
  }

  // LOCKED (owner OK, Dec 2 2026 12:25 PM): LOOK 2 is the design of EVERY shop — demos, live shops and new shops:
  // square corners everywhere, cards with category + stars + ADD TO CART, 4 trust tiles, the new footer.
  var LOOK2 = true;
  try { localStorage.removeItem('rose_look2'); } catch (e) { /* ignore */ }
  if (LOOK2) document.body.classList.add('look2');
  function stars2(r) { var n = Math.round(+r || 0); var x = ''; for (var k = 1; k <= 5; k++) x += k <= n ? '★' : '☆'; return x; }
  function card2(p) {
    var w = st.wish.indexOf(p.id) >= 0;
    var cnt = p.rc || p.sold || 0;
    return '<div class="card"><a href="#/p/' + p.id + '"><div class="img">' + pic(p) + '</div></a>' +
      (off(p) ? '<span class="off">-' + off(p) + '%</span>' : '') + cpTag(p) + (rxOf(p) ? '<span class="rx" style="top:40px">Rx</span>' : '') +
      '<button class="heart' + (w ? ' on' : '') + '" aria-label="Wishlist" onclick="__rose.wish(' + p.id + ');route()">' + IC.heart + '</button>' +
      '<div class="body"><span class="cat2">' + esc(p.cat || '') + '</span><a class="t" href="#/p/' + p.id + '">' + esc(p.name) + '</a>' +
      (p.rating && p.rc /* 🔒 Dec 30 2026: stars only from real reviews, never a made-up number */ ? '<div class="rate2">' + stars2(p.rating) + (cnt ? ' <small>(' + cnt + ')</small>' : '') + '</div>' : '') +
      '<div class="price"><b>' + tk(p.price) + '</b>' + (off(p) ? '<s>' + tk(p.old) + '</s>' : '') + '</div>' +
      /* 🔒 Dec 17 2026 (owner OK on Mockup-2): savings chip + COD line (only when the shop has COD on) + softer button */
      (off(p) && p.old > p.price ? '<span class="sv2">Save ' + tk(p.old - p.price) + '</span>' : '') +
      (((S.payNumbers || {}).off_cod === '1') ? '' : '<div class="cod2">💵 Cash on delivery</div>') +
      '<button class="btn btn2" onclick="__rose.add(' + p.id + ')">' + IC.cart + 'Add to cart</button></div></div>';
  }
  if (LOOK2) { var card1 = card; card = function (p) { return card2(p); }; void card1; }
  function trust2() {
    return '<div class="trust2">' + [['🚚', 'Fast Delivery', 'All over Bangladesh'], ['💵', 'Cash on Delivery', 'Pay when you receive'], ['↺', 'Easy Return', '7-day return policy'], ['🔒', 'Secure Payment', '100% protected']]
      .map(function (x, j) { return '<div><i>' + ((window.__shopTrustIcons || [])[j] || x[0]) + '</i><span><b>' + x[1] + '</b>' + x[2] + '</span></div>'; }).join('') + '</div>';
  }
  // official logos (Facebook, Instagram, YouTube, TikTok), always in this order
  var SOC = {
    facebook: '<svg viewBox="0 0 24 24" style="background:#fff"><path fill="#0866FF" d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z"/></svg>',
    instagram: '<svg viewBox="-4 -4 32 32" style="background:radial-gradient(circle at 30% 107%,#fdf497 0%,#fdf497 5%,#fd5949 45%,#d6249f 60%,#285AEB 90%)"><path fill="#fff" d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"/></svg>',
    youtube: '<svg viewBox="-3 -3 30 30" style="background:#fff"><path fill="#FF0000" d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>',
    tiktok: '<svg viewBox="-5 -5 34 34" style="background:#000"><path fill="#25F4EE" transform="translate(-.8 -.6)" d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/><path fill="#FE2C55" transform="translate(.8 .6)" d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/><path fill="#fff" d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>'
  };
  function foot2() {
    // Dec 3 2026 2:14 PM (owner OK, mockup v3): the new footer (shopfoot.js); the old one stays only as a fallback
    if (window.__shopFoot) return window.__shopFoot({ S: S, esc: esc, id: id });
    var so = S.social || {}, link = function (k) { var v = so[k] || so[k.toLowerCase()] || ''; return v ? esc(String(v)) : '#'; };
    var acc = [['bKash', '#e2136e'], ['Nagad', '#f7931e'], ['Rocket', '#8c3494'], ['VISA', '#1a1f71'], ['Master', '#eb001b'], ['COD', '#15803d']];
    var wa = S.live ? (S.whatsapp || S.phone || '') : '01XXXXXXXXX', mail = S.live ? (S.email || '') : 'hello@' + id + '.myrosebd.com';
    var addr = S.live ? (S.address || '') : 'House 12, Road 5, ' + S.city + ' (demo address)';
    return '<div class="news"><h4>Get exclusive offers</h4><p>Subscribe for new arrivals &amp; discounts</p><form onsubmit="this.querySelector(\'input\').value=\'\';__rose.toast(\'Thank you!\');return false"><input type="email" required placeholder="Your email address"><button>SUBSCRIBE</button></form></div>' +
      '<div class="brand"><span class="lg">' + (S.logoUrl ? '<img class="cutbg" crossorigin="anonymous" src="' + esc(S.logoUrl) + '" alt="' + esc(S.name) + ' logo">' : '<span style="font-size:34px">' + S.logo + '</span>') + '</span><span><b>' + esc(S.name) + '</b><small>' + (S.nameBn ? esc(S.nameBn) + ' · ' : '') + esc(S.tagline || '') + '</small></span></div>' +
      (wa || mail ? '<div class="two">' + (wa ? '<a href="https://wa.me/88' + esc(String(wa).replace(/\D/g, '').replace(/^88/, '')) + '" target="_blank" rel="noopener"><small>WHATSAPP</small>' + esc(wa) + '</a>' : '<span></span>') + (mail ? '<a href="mailto:' + esc(mail) + '"><small>E-MAIL</small>' + esc(mail) + '</a>' : '') + '</div>' : '') +
      '<div class="soc">' + ['facebook', 'instagram', 'youtube', 'tiktok'].map(function (k) { return '<a href="' + link(k) + '" target="_blank" rel="noopener" aria-label="' + k + '">' + SOC[k] + '</a>'; }).join('') + '</div>' +
      '<details><summary>🛍 SHOP</summary><div class="in"><a href="#/categories">All categories</a><a href="#/wishlist">Wishlist</a><a href="#/cart">Cart</a><a href="#/account">My orders</a></div></details>' +
      '<details><summary>💬 HELP &amp; POLICIES</summary><div class="in"><a href="#/page/delivery">🚚 Delivery &amp; courier</a><a href="#/page/return">↩ Return &amp; refund</a><a href="#/page/about">ℹ About us</a><a href="#/page/contact">📞 Contact</a><a href="#/page/privacy">🔒 Privacy</a><a href="#/page/terms">📄 Terms</a></div></details>' +
      '<details><summary>💳 WE ACCEPT</summary><div class="acc2">' + acc.map(function (a) { return '<span style="color:' + a[1] + '">' + a[0] + '</span>'; }).join('') + '</div></details>' +
      ((S.verified || !S.live) ? '<div class="addr" style="color:#e11d48;font-weight:700">✓ ' + (S.live ? '' : '(demo example) ') + (!S.live ? 'Verified shop · identity checked by MY ROSE BD' : S.verifiedDoc === 'licence' ? 'Verified shop · trade licence checked by MY ROSE BD' : (S.verifiedDoc ? 'Verified owner · identity checked by MY ROSE BD' : 'Verified by MY ROSE BD')) + '</div>' : '') + /* 🔒 Dec 13 2026 VERIFIED SHOP */
      (addr || S.licence ? '<div class="addr">' + (addr ? '📍 ' + esc(addr) : '') + (S.licence ? (addr ? '<br>' : '') + 'Licence: ' + esc(S.licence) : '') + '</div>' : '') +
      '<div class="copy"><span>© ' + new Date().getFullYear() + ' ' + esc(S.name) + '. All rights reserved.</span><a href="https://www.myrosebd.com/" class="made-rose" target="_blank" rel="noopener">Made with ROSE</a></div>';
  }
  // the shop logo sits alone: a plain one-colour background behind it (white box, coloured square) is made see-through
  function cutBg(img) {
    try {
      var w = img.naturalWidth, h = img.naturalHeight; if (!w || !h || w * h > 1600000) return;
      var cv = document.createElement('canvas'); cv.width = w; cv.height = h; var cx = cv.getContext('2d'); cx.drawImage(img, 0, 0);
      var d = cx.getImageData(0, 0, w, h), px = d.data;
      if (px[3] < 250) return; // already see-through
      var r0 = px[0], g0 = px[1], b0 = px[2], same = function (i) { return Math.abs(px[i] - r0) + Math.abs(px[i + 1] - g0) + Math.abs(px[i + 2] - b0) < 60; };
      var corners = [0, (w - 1) * 4, (h - 1) * w * 4, ((h - 1) * w + w - 1) * 4];
      if (!corners.every(same)) return; // background is not one plain colour
      var seen = new Uint8Array(w * h), q = [];
      for (var x = 0; x < w; x++) { q.push(x, (h - 1) * w + x); } for (var y = 0; y < h; y++) { q.push(y * w, y * w + w - 1); }
      while (q.length) { var k = q.pop(); if (seen[k]) continue; seen[k] = 1; if (!same(k * 4)) continue; px[k * 4 + 3] = 0; var xx = k % w;
        if (xx > 0) q.push(k - 1); if (xx < w - 1) q.push(k + 1); if (k >= w) q.push(k - w); if (k < w * (h - 1)) q.push(k + w); }
      cx.putImageData(d, 0, 0); img.onload = null; img.src = cv.toDataURL('image/png');
    } catch (e) { /* picture from another site without permission: keep it as it is */ }
  }
  window.__cutBg = cutBg;
  if (LOOK2) { var f2 = document.getElementById('foot2'); if (f2) { f2.innerHTML = foot2(); [].forEach.call(f2.querySelectorAll('img.cutbg'), function (im) { if (im.complete) cutBg(im); else im.onload = function () { cutBg(im); }; }); } }

  function catTiles(withMore) {
    return '<div class="cats' + (withMore ? '' : ' wrapall') + '">' + S.categories.map(function (c) {
      var first = P.filter(function (p) { return p.cat === c[0] && p.img; })[0];
      return '<a class="cat" href="#/c/' + encodeURIComponent(c[0]) + '"><span class="ci">' + (c[3] || first ? '<img src="' + esc(c[3] || first.img) + '" alt="' + esc(c[0]) + '" loading="lazy" onerror="this.parentNode.textContent=\'' + c[1] + '\'">' : c[1]) + '</span>' + esc(c[0]) + '</a>';
    }).join('') + (withMore ? '<a class="cat more" href="#/categories"><span class="ci">' + IC.more + '</span>More</a>' : '') + '</div>';
  }
  var slideTimer;
  function home() {
    var DR = !S.live && window.__demoReal ? window.__demoReal(id, S, P) : null; /* Dec 30 2026 (owner 22:26): demo shops = the same page as a real shop (demoreal.js) */
    if (!DR && !S.live && window.__human && window.__human.has(id)) return window.__human.home({ key: id, S: S, P: P, pic: pic, tk: tk, card: card, bimg: bimg, trust: LOOK2 ? trust2 : null, recent: window.__forYou ? window.__forYou.row(S.slug || S.name, P, { pic: pic, tk: tk, off: off }) : '' }); /* 🔒 Dec 16 2026: human-made look for demo shops (humanlook.js) */
    var b = DR ? DR.banners : S.banners;
    // Dec 4 2026 (owner, LOCKED): a banner with a photo = the whole photo fills the banner; the two optional words
    // (big h, small sub) sit on the photo with a soft shade and Shop Now. Old title/badge are not shown on photos.
    var allPic = b.length && b.every(function (x) { return x.img; });
    var html = '<div class="slider' + (allPic ? ' picsl' : '') + '" id="slider">' + b.map(function (x, i) {
      if (x.img) return '<a class="slide pic ' + (i ? '' : 'on') + '" href="#/categories"><img class="full" src="' + bimg(x.img) + '" alt="' + esc(x.h || S.name) + '"' + (i ? ' loading="lazy"' : ' fetchpriority="high"') + ' onerror="this.style.display=\'none\'">' +
        (x.h || x.sub ? '<span class="ptx">' + (x.h ? '<b>' + esc(x.h) + '</b>' : '') + (x.sub ? '<i>' + esc(x.sub) + '</i>' : '') + '<em>Shop Now ' + IC.arrow + '</em></span>' : '') + '</a>';
      return '<div class="slide ' + (i ? '' : 'on') + '" style="background:' + x.bg + '"><div style="flex:1;min-width:0"><h2>' + esc(x.title) + '</h2><span class="badge">' + esc(x.badge) + '</span><div style="margin-top:14px"><a class="btn" style="width:auto;padding:10px 20px;border-radius:999px;background:color-mix(in srgb,var(--c) 75%,#000)" href="#/categories">Shop Now ' + IC.arrow + '</a></div></div>' + (x.img ? '<img class="bpic" src="' + bimg(x.img) + '" alt="' + esc(x.title || S.name) + '" onerror="this.style.display=\'none\'">' : '<div class="big">' + x.icon + '</div>') + '</div>';
    }).join('') + '<div class="dots">' + b.map(function (x, i) { return '<b class="' + (i ? '' : 'on') + '"></b>'; }).join('') + '</div></div>';
    html = html + catTiles(true);
    if (window.__forYou) html += window.__forYou.row(S.slug || S.name, P, { pic: pic, tk: tk, off: off }); /* 🔒 Dec 31 2026: FOR YOU under the categories (foryou.js), in place of Recently viewed on the home */
    if (!LOOK2) html += '<div class="trust">' + S.trust.map(function (t) { var x = t.replace(/^[^A-Za-z0-9]+/, ''), sp = x.indexOf(' '); return '<div>' + trustIcon(x) + '<span>' + esc(sp > 0 ? x.slice(0, sp) : x) + '<br>' + esc(sp > 0 ? x.slice(sp + 1) : '') + '</span></div>'; }).join('') + '</div>';
    html += '<div class="head"><h3>' + IC.bolt + esc(DR ? 'Popular Products' : S.sectionTitle) + '</h3><a href="#/all">See All →</a></div><div class="grid">' + (DR ? DR.top : P).slice(0, 8).map(card).join('') + '</div>';
    html += '<div class="head"><h3>New Arrivals</h3><a href="#/all">See All →</a></div><div class="grid">' + (DR ? DR.fresh : P.slice(-4)).map(card).join('') + '</div>';
    if (LOOK2) html += trust2();
    return html;
  }
  function startSlider() {
    clearInterval(slideTimer);
    var sl = document.getElementById('slider'); if (!sl) return;

    var s = sl.querySelectorAll('.slide'), d = sl.querySelectorAll('.dots b'), k = 0, dir = 1;
    if (s.length < 2) return;
    // moves to slide n: forward comes in from the right, back comes in from the left
    var show = function (n, fwd) {
      if (n === k) return;
      var cur = s[k], nx = s[n];
      nx.style.transition = 'none'; nx.classList.remove('on'); nx.classList.toggle('left', !fwd); void nx.offsetWidth; nx.style.transition = '';
      nx.classList.remove('left'); nx.classList.add('on');
      cur.classList.remove('on'); cur.classList.toggle('left', fwd);
      if (d[k]) d[k].classList.remove('on'); if (d[n]) d[n].classList.add('on');
      k = n;
    };
    // every 3 s: goes right to the last banner, then back left to the first
    var tick = function () {
      if (!document.body.contains(sl)) return clearInterval(slideTimer);
      if (k + dir >= s.length || k + dir < 0) dir = -dir;
      show(k + dir, dir > 0);
    };
    var run = function () { clearInterval(slideTimer); slideTimer = setInterval(tick, 3000); };
    var x0 = null, y0 = 0;
    sl.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    sl.addEventListener('touchend', function (e) {
      if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
      if (dx < 0) show((k + 1) % s.length, true); else show((k - 1 + s.length) % s.length, false);
      run();
    });
    run();
  }
  // long lists: 20 products first, the next 20 come by themselves while scrolling (no page numbers)
  var MORE = { items: [], shown: 0 }, moreObs;
  function bindMore() {
    if (moreObs) moreObs.disconnect();
    var m = document.getElementById('moreLoad'), g = document.getElementById('listGrid');
    if (!m || !g || !('IntersectionObserver' in window)) return;
    moreObs = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;
      var next = MORE.items.slice(MORE.shown, MORE.shown + 20);
      MORE.shown += next.length;
      g.insertAdjacentHTML('beforeend', next.map(card).join(''));
      if (MORE.shown >= MORE.items.length) { moreObs.disconnect(); m.remove(); }
    }, { rootMargin: '600px 0px' });
    moreObs.observe(m);
  }
  function list(title, items, ban, extra) {
    MORE = { items: items, shown: Math.min(20, items.length) };
    return '<div class="crumb"><a href="#/">Home</a> › ' + esc(title) + '</div>' + (ban ? '<div class="catban"><img src="' + esc(ban) + '" alt="' + esc(title) + '"></div>' : '') +
      '<div class="head"><h3>' + esc(title) + '</h3><span style="color:#64748b;font-size:13px">' + items.length + ' items</span></div>' + (extra || '') +
      (items.length ? '<div class="grid" id="listGrid">' + items.slice(0, 20).map(card).join('') + '</div>' + (items.length > 20 ? '<div class="moreload" id="moreLoad">Loading more…</div>' : '') : '<div class="panel">Nothing found.</div>');
  }
  // ---------------- language (customer can switch English / বাংলা) ----------------
  var T = {
    offers: ['Offers', 'অফার'], allOffers: ['All Offers', 'সব অফার'], flash: ['Flash Sale', 'ফ্ল্যাশ সেল'], discount: ['Discount', 'ছাড়'], combo: ['Combo', 'কম্বো'], shopNow: ['Shop Now', 'এখনই কিনুন'],
    upTo: ['Up to', 'সর্বোচ্চ'], bigSale: ['BIG SALE', 'বিগ সেল'], noOffer: ['No offers right now. Check again soon.', 'এখন কোনো অফার নেই। পরে আবার দেখুন।'],
    wishNote: ['Your saved products are here. Buy them any time!', 'আপনার পছন্দের পণ্যগুলো এখানে সেভ আছে। যখন খুশি কিনে নিন!'], wishEmpty: ['No saved items yet. Tap ♡ on any product.', 'এখনও কিছু সেভ নেই। যেকোনো পণ্যে ♡ চাপুন।'], clearAll: ['Clear all', 'সব মুছুন'],
    editProfile: ['Edit Profile', 'প্রোফাইল এডিট'], allOrders: ['All Orders', 'সব অর্ডার'], trackOrder: ['Track Order', 'অর্ডার ট্র্যাক'], myReturns: ['My Returns', 'রিটার্ন'], myReviews: ['My Reviews', 'আমার রিভিউ'], viewAll: ['View All', 'সব দেখুন'],
    myWish: ['My Wishlist', 'আমার পছন্দ'], myCoupons: ['My Coupons', 'আমার কুপন'], addresses: ['Delivery Addresses', 'ডেলিভারি ঠিকানা'], help: ['Help & Support', 'সাহায্য ও সাপোর্ট'], aboutUs: ['About Us', 'আমাদের সম্পর্কে'], shareApp: ['Share Store', 'দোকান শেয়ার করুন'],
    guestName: ['Guest', 'অতিথি'], loginTip: ['Log in to keep your orders on every phone.', 'সব ফোনে অর্ডার দেখতে লগইন করুন।'], orderNo: ['Order number', 'অর্ডার নম্বর'], check: ['Check', 'দেখুন'], notFound: ['Not found. Check the number and the mobile.', 'পাওয়া যায়নি। নম্বর আর মোবাইল মিলিয়ে দেখুন।'],
    home: ['Home', 'হোম'], categories: ['Categories', 'ক্যাটাগরি'], cart: ['Cart', 'কার্ট'], wishlist: ['Wishlist', 'পছন্দ'], account: ['Account', 'অ্যাকাউন্ট'],
    addCart: ['Add to Cart', 'কার্টে যোগ করুন'], orderNow: ['Order Now', 'এখনই অর্ডার'], inStock: ['In stock', 'স্টকে আছে'], outStock: ['Out of stock', 'স্টকে নেই'],
    desc: ['Description', 'বিবরণ'], sizeGuide: ['Size guide', 'সাইজ গাইড'], delRet: ['Delivery & Return', 'ডেলিভারি ও রিটার্ন'],
    reviews: ['Customer reviews', 'ক্রেতাদের রিভিউ'], writeRev: ['Write a review', 'রিভিউ লিখুন'], youMay: ['You may also like', 'আরও দেখুন'], qty: ['Quantity', 'পরিমাণ'],
    checkout: ['Checkout', 'অর্ডার করুন'], acc: ['Account', 'অ্যাকাউন্ট'], details: ['Your details', 'আপনার তথ্য'], address: ['Delivery address', 'ডেলিভারি ঠিকানা'], delivery: ['Delivery', 'ডেলিভারি'], payment: ['Payment', 'পেমেন্ট'], summary: ['Order summary', 'অর্ডারের সারাংশ'],
    fullName: ['Full name', 'পুরো নাম'], mobile: ['Mobile number', 'মোবাইল নম্বর'], email: ['Email (optional)', 'ইমেইল (ঐচ্ছিক)'], division: ['Division', 'বিভাগ'], district: ['District', 'জেলা'], upazila: ['Upazila / Thana', 'উপজেলা / থানা'], fullAddr: ['Full address', 'পুরো ঠিকানা'],
    addrPh: ['House no, road / village, area, nearby landmark', 'বাসা নং, রোড / গ্রাম, এলাকা, কাছের পরিচিত জায়গা'], namePh: ['e.g. Rahim Uddin', 'যেমন: রহিম উদ্দিন'],
    choose: ['Choose', 'বাছাই করুন'], other: ['Other (write it)', 'অন্যটি (লিখুন)'], saveInfo: ['Save my details for next time', 'পরের বার জন্য আমার তথ্য রাখুন'],
    subtotal: ['Subtotal', 'মোট পণ্য'], weight: ['Weight', 'ওজন'], totWeight: ['Total weight', 'মোট ওজন'], perKg: ['per extra kg', 'প্রতি বাড়তি কেজি'], upTo1: ['up to 1 kg', '১ কেজি পর্যন্ত'], delCharge: ['Delivery charge', 'ডেলিভারি চার্জ'], total: ['Total', 'সর্বমোট'], confirm: ['Confirm Order', 'অর্ডার কনফার্ম করুন'], coupon: ['Coupon code', 'কুপন কোড'], apply: ['Apply', 'প্রয়োগ'],
    guest: ['No account needed. You can order as a guest.', 'অ্যাকাউন্ট ছাড়াও অর্ডার করা যায়।'], google: ['Continue with Google', 'Google দিয়ে চালিয়ে যান'], emailLogin: ['Log in with email', 'ইমেইল দিয়ে লগইন'], signedIn: ['Signed in as', 'লগইন করা আছে:'], useSaved: ['Use my saved address', 'সেভ করা ঠিকানা বসান'], logout: ['Log out', 'লগআউট'],
    inside: ['Inside Dhaka', 'ঢাকার ভিতরে'], outside: ['Outside Dhaka', 'ঢাকার বাইরে'], days1: ['1-2 days', '১-২ দিন'], days3: ['2-4 days', '২-৪ দিন'], pickDist: ['Choose your district to see the delivery charge.', 'ডেলিভারি চার্জ দেখতে জেলা বাছাই করুন।'],
    cod: ['Cash on Delivery', 'ক্যাশ অন ডেলিভারি'], codSub: ['Pay when you get the product', 'পণ্য হাতে পেয়ে টাকা দিন'], sendTo: ['Send Money to', 'সেন্ড মানি করুন:'], cashOutTo: ['Cash Out to', 'ক্যাশ আউট করুন:'], payTo: ['Make Payment to', 'পেমেন্ট করুন:'], proof: ['Payment screenshot', 'পেমেন্টের স্ক্রিনশট'], eProof: ['Add the screenshot of your payment.', 'পেমেন্টের স্ক্রিনশট দিন।'], bankT: ['Bank transfer', 'ব্যাংক ট্রান্সফার'], bankRef: ['Transfer reference', 'ট্রান্সফারের রেফারেন্স'], payCheck: ['ROSE is checking your payment…', 'ROSE আপনার পেমেন্ট মিলিয়ে দেখছে…'], payOk: ['Payment received. Your order is confirmed.', 'পেমেন্ট পাওয়া গেছে। অর্ডার কনফার্ম।'], payWait: ['Payment not found yet. If you paid, it shows here in a few minutes; otherwise the shop will call you.', 'পেমেন্ট এখনো পাওয়া যায়নি। টাকা পাঠিয়ে থাকলে কয়েক মিনিটে এখানে দেখাবে; না হলে দোকান থেকে কল করা হবে।'], payPart: ['Part payment received', 'আংশিক পেমেন্ট পাওয়া গেছে'], trx: ['Transaction ID (TrxID)', 'ট্রানজেকশন আইডি (TrxID)'], card: ['Card (VISA / Mastercard)', 'কার্ড (VISA / Mastercard)'],
    eName: ['Write your full name (first and last name), not a short form.', 'পুরো নাম লিখুন (নামের প্রথম ও শেষ অংশ), সংক্ষেপে নয়।'],
    ePhone: ['Write a correct 11-digit mobile number (01XXXXXXXXX).', 'সঠিক ১১ সংখ্যার মোবাইল নম্বর লিখুন (01XXXXXXXXX)।'],
    eAddr: ['Write the full address: house/road or village, area and a landmark.', 'পুরো ঠিকানা লিখুন: বাসা/রোড বা গ্রাম, এলাকা ও কাছের জায়গা।'],
    eSel: ['Please choose this.', 'এটি বাছাই করুন।'], eTrx: ['Write the TrxID from your payment message.', 'পেমেন্ট মেসেজের TrxID লিখুন।'], eEmail: ['Write a correct email or leave it empty.', 'সঠিক ইমেইল লিখুন অথবা খালি রাখুন।'],
    invoice: ['Invoice', 'ইনভয়েস'], thanks: ['Thank you! Your order is placed.', 'ধন্যবাদ! আপনার অর্ডার হয়েছে।'], willCall: ['The shop will call you to confirm.', 'কনফার্ম করতে দোকান থেকে আপনাকে কল করা হবে।'], billTo: ['Bill to', 'ক্রেতা'], item: ['Item', 'পণ্য'], price: ['Price', 'দাম'], amount: ['Amount', 'টাকা'],
    download: ['Download invoice (PDF)', 'ইনভয়েস ডাউনলোড (PDF)'], keepShop: ['Continue shopping', 'আরও কেনাকাটা করুন'], myOrders: ['My orders', 'আমার অর্ডার'], status: ['Status', 'অবস্থা'], pending: ['Waiting for confirmation', 'কনফার্মের অপেক্ষায়'], payBy: ['Payment', 'পেমেন্ট'], toCollect: ['Cash to pay on delivery', 'ডেলিভারির সময় দিতে হবে'], date: ['Date', 'তারিখ'],
  };
  var LANG = 'en'; try { LANG = localStorage.getItem('rose_lang') || 'en'; } catch (e) {}
  var t = function (k) { return (T[k] || [k, k])[LANG === 'bn' ? 1 : 0]; };
  var lb = document.getElementById('langBtn');
  function paintLang() { lb.innerHTML = IC.globe + '<em>' + (LANG === 'bn' ? 'বাং' : 'EN') + '</em>'; lb.title = LANG === 'bn' ? 'Switch to English' : 'বাংলায় দেখুন'; lb.setAttribute('aria-label', lb.title); document.documentElement.lang = LANG === 'bn' ? 'bn' : 'en'; }
  lb.onclick = function () { LANG = LANG === 'bn' ? 'en' : 'bn'; try { localStorage.setItem('rose_lang', LANG); } catch (e) {} paintLang(); route(); };
  paintLang();
  // Dec 2 2026 17:29 (owner): language lives inside ACCOUNT; the top bar has a moon / sun for dark or light
  var MOON = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  var SUN = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var mb = document.getElementById('modeBtn');
  var paintMode = function () { var d = document.body.classList.contains('dark'); mb.innerHTML = d ? SUN : MOON; mb.title = d ? 'Light' : 'Dark'; };
  try { if (localStorage.getItem('rose_dark') === '1') document.body.classList.add('dark'); } catch (e) {}
  mb.onclick = function () { var d = !document.body.classList.contains('dark'); document.body.classList.toggle('dark', d); try { localStorage.setItem('rose_dark', d ? '1' : '0'); } catch (e) {} paintMode(); };
  paintMode();
  var GSVG = '<svg viewBox="0 0 48 48" width="20" height="20"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
  // 🔒 Dec 20 2026 (owner): shop customers can sign in with Facebook too — the button shows only when Facebook sign-in is ON
  // (Supabase public settings); same look as the Google button, Facebook's own page opens, the person picks their account
  var FBON = false, FBWORKS = false; /* 🔒 Jan 1 2027 (owner): away until Facebook sign-in really works (FacebookSignIn.tsx) */
  if (FBWORKS) try { fetch(SB_URL + '/auth/v1/settings', { headers: { apikey: SB_KEY } }).then(function (r) { return r.json(); }).then(function (j) { if (j && j.external && j.external.facebook) { FBON = true; if (/#\/account/.test(location.hash)) route(); } }).catch(function () {}); } catch (e) { /* no Facebook */ }
  var FBIMG = '<img src="/brand/social/facebook.png" alt="" width="20" height="20">';
  function fbBtn(cls) { return FBON ? '<button class="' + cls + '" onclick="openAuth(\'facebook\')">' + FBIMG + ' Continue with Facebook</button>' : ''; }
  // signed in: no photo up here (it shows in Account); signed out: the Google button to log in
  function paintAcc() { var g = document.getElementById('gAcc'); g.hidden = true; g.innerHTML = ''; } // Dec 2 2026 (owner): sign-in lives in ACCOUNT, not in the top bar
  document.getElementById('gAcc').onclick = function () { if (cust.email) location.hash = '#/account'; else openAuth('google'); };
  var place = function (p) { return LANG === 'bn' && p[1] ? p[1] : p[0]; };

  // ---------------- customer (saved info, demo login) ----------------
  // CUSTOMER VIEW (opened by the owner from 07 WORKSPACE): a clean guest visit, the owner's sign-in is not used or changed
  var ASCUST = S.live && /[?&]as=customer(&|$)/.test(location.search);
  var CKEY = (ASCUST ? 'rose_cview_c_' : 'rose_cust_') + id, OKEY = (ASCUST ? 'rose_cview_o_' : 'rose_orders_') + id;
  if (ASCUST) {
    try { localStorage.removeItem(CKEY); localStorage.removeItem(OKEY); } catch (e) {}
    window.backToAdmin = function () { try { if (window.opener) { window.close(); return; } } catch (e) {} location.href = 'https://www.myrosebd.com/shop-door?open=store'; };
    var cvBar = function () {
      if (!document.body || document.getElementById('cvBar')) return;
      document.body.insertAdjacentHTML('afterbegin', '<div id="cvBar" style="position:sticky;top:0;z-index:9999;display:flex;align-items:center;gap:8px;padding:8px 12px;background:#0b1220;color:#e2e8f0;font:700 12px/1.3 system-ui,sans-serif;letter-spacing:.04em;border-bottom:1px solid #1e293b"><span style="flex:1">👁️ CUSTOMER VIEW · this is what customers see</span><button type="button" onclick="backToAdmin()" style="border:0;border-radius:8px;padding:7px 10px;background:#14b8a6;color:#04211d;font:800 11px system-ui,sans-serif;letter-spacing:.05em;cursor:pointer">‹ BACK TO ADMIN</button></div>');
    };
    if (document.body) cvBar(); else document.addEventListener('DOMContentLoaded', cvBar);
  }
  var cust = {}; try { cust = JSON.parse(localStorage.getItem(CKEY)) || {}; } catch (e) {}
  function saveCust() { try { localStorage.setItem(CKEY, JSON.stringify(cust)); } catch (e) {} }
  function myOrders() { try { return JSON.parse(localStorage.getItem(OKEY)) || []; } catch (e) { return []; } }

  // ---------------- real customer login on live stores (Google or e-mail link, through ROSE sign-in) ----------------
  var TKEY = 'rose_shop_tok', acct = { owner: false }, lastSync = 0;
  function jwtInfo(tok) { try { var b = String(tok).split('.')[1].replace(/-/g, '+').replace(/_/g, '/'); b += '===='.slice(0, (4 - b.length % 4) % 4); return JSON.parse(decodeURIComponent(escape(atob(b)))); } catch (e) { return null; } }
  function getTok() { if (ASCUST) return null; try { return JSON.parse(localStorage.getItem(TKEY)) || null; } catch (e) { return null; } }
  function setTok(v) { if (ASCUST) return; try { if (v) localStorage.setItem(TKEY, JSON.stringify(v)); else localStorage.removeItem(TKEY); } catch (e) {} }
  function useTok(at, rt, exp) {
    var j = jwtInfo(at); if (!j || !j.email) return false;
    setTok({ at: at, rt: rt, exp: exp });
    var md = j.user_metadata || {};
    cust.email = j.email; if (!cust.name && (md.full_name || md.name)) cust.name = md.full_name || md.name; if (md.avatar_url || md.picture) cust.pic = md.avatar_url || md.picture; saveCust(); paintAcc();
    return true;
  }
  function authBack() { return location.origin + location.pathname + location.search; }
  // 🔒 Dec 29 2026: a shop on its own domain comes back from Google through myrosebd.com (public/shop-in.html); before, the customer landed on myrosebd.com
  function authTo() { return /^(silkzo|iyabd|shadsodai|modeststyleo)\.com$/.test(location.hostname) ? 'https://www.myrosebd.com/shop-in.html?h=' + location.hostname : authBack(); }
  if (S.live && /(^#|&)access_token=/.test(location.hash)) {
    var hp = new URLSearchParams(location.hash.slice(1));
    if (useTok(hp.get('access_token'), hp.get('refresh_token'), Date.now() + (+hp.get('expires_in') || 3600) * 1000)) {
      setTimeout(function () { toast('Signed in: ' + cust.email); }, 400);
      // VISITORS: a new account made just now = sign up, otherwise log in
      fetch(SB_URL + '/auth/v1/user', { headers: { apikey: SB_KEY, Authorization: 'Bearer ' + hp.get('access_token') } }).then(function (r) { return r.ok ? r.json() : {}; })
        .then(function (u) { vlog(u && u.created_at && Date.now() - new Date(u.created_at).getTime() < 15 * 60000 ? 'signup' : 'login'); }).catch(function () { vlog('login'); });
    }
    // after login the shop opens on its home page
    history.replaceState(null, '', authBack() + '#/');
  } else if (!S.live && /(^#|&)access_token=/.test(location.hash)) {
    // demo store: the real Google account chooser of the phone was used; show that Gmail here (no shop account is made)
    var dj = jwtInfo(new URLSearchParams(location.hash.slice(1)).get('access_token')) || {}, dmd = dj.user_metadata || {};
    var dhp = new URLSearchParams(location.hash.slice(1));
    try { sessionStorage.setItem('rose_demo_tok', JSON.stringify({ at: dhp.get('access_token'), rt: dhp.get('refresh_token'), exp: Date.now() + (+dhp.get('expires_in') || 3600) * 1000 })); } catch (e) {}
    delete cust.myShop;
    if (dj.sub) sb('stores?select=name,slug&owner_id=eq.' + dj.sub + '&limit=1', null, dhp.get('access_token')).then(function (ms) { if (ms && ms[0]) { cust.myShop = ms[0]; saveCust(); if (/^#\/account/.test(location.hash)) route(); } }, function () {});
    if (dj.email) { cust.email = dj.email; if (dmd.full_name || dmd.name) cust.name = dmd.full_name || dmd.name; if (dmd.avatar_url || dmd.picture) cust.pic = dmd.avatar_url || dmd.picture; saveCust(); setTimeout(function () { toast('Signed in: ' + cust.email); }, 400); }
    history.replaceState(null, '', authBack() + '#/account');
  } else if (S.live && /(^#|&)error=/.test(location.hash)) {
    var eh = new URLSearchParams(location.hash.slice(1));
    setTimeout(function () { toast(eh.get('error_description') || 'Login failed. Try again.'); }, 400);
    history.replaceState(null, '', authBack() + '#/account');
  }
  function freshTok() {
    var t0 = getTok(); if (!t0) return Promise.resolve(null);
    if (t0.exp - Date.now() > 60000) return Promise.resolve(t0.at);
    // no refresh token of its own (the pass came from ROSE): never renew; it simply ends, ROSE stays signed in
    if (!t0.rt) { setTok(null); return Promise.resolve(null); }
    return fetch(SB_URL + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: t0.rt }) })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (!j || !j.access_token) { setTok(null); return null; } useTok(j.access_token, j.refresh_token, Date.now() + (j.expires_in || 3600) * 1000); return j.access_token; })
      .catch(function () { return null; });
  }
  // orders this Gmail placed in this shop (any phone) + whether this Gmail is the shop owner or staff
  function syncAccount(force) {
    if (!S.live || !getTok() || (!force && Date.now() - lastSync < 20000)) return;
    lastSync = Date.now();
    freshTok().then(function (at) {
      if (!at) return null;
      return fetch(SB_URL + '/rest/v1/rpc/my_store_account', { method: 'POST', headers: { apikey: SB_KEY, Authorization: 'Bearer ' + at, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_slug: S.slug }) })
        .then(function (r) { return r.ok ? r.json() : null; });
    }).then(function (r) {
      if (!r || !r.ok) return;
      var was = acct.owner, changed = false, mine = myOrders(), seen = {};
      acct.owner = !!r.owner;
      mine.forEach(function (o) { seen[String(o.no)] = o; });
      (r.orders || []).forEach(function (o) {
        var x = seen[String(o.no)];
        if (!x) { o.total = +o.total; o.sub = +o.sub; o.del = +o.del; o.kg = +o.kg || 0; mine.push(o); changed = true; }
        else if (x.status !== o.status || x.payState !== o.payState || x.tracking !== o.tracking) { x.status = o.status; x.payState = o.payState; x.courier = o.courier; x.tracking = o.tracking; changed = true; }
      });
      if (changed) { mine.sort(function (a, b) { return new Date(b.date) - new Date(a.date); }); try { localStorage.setItem(OKEY, JSON.stringify(mine.slice(0, 30))); } catch (e) {} }
      if (r.owner === false && window.__ownerOut) window.__ownerOut(S.slug);
      if ((changed || was !== acct.owner) && /^#\/account/.test(location.hash)) route();
      if (was !== acct.owner && window.__ownerTip) window.__ownerTip(ownCtx());
    }).catch(function () {});
  }
  // owner / staff: open WEBSITE ADMIN with the same sign-in (no second Google login)
  // demo store: a ROSE store owner signed in with Google opens their own WEBSITE ADMIN (same sign-in)
  window.goMyAdmin = function () {
    var url = 'https://www.myrosebd.com/shop-door?open=store', t = null;
    try { t = JSON.parse(sessionStorage.getItem('rose_demo_tok')); } catch (e) {}
    if (t && t.at && t.rt && t.exp > Date.now()) url += '#access_token=' + encodeURIComponent(t.at) + '&refresh_token=' + encodeURIComponent(t.rt) + '&expires_in=' + Math.max(60, Math.round((t.exp - Date.now()) / 1000)) + '&expires_at=' + Math.round(t.exp / 1000) + '&token_type=bearer&type=magiclink';
    if (t && t.rt) { try { sessionStorage.setItem('rose_demo_tok', JSON.stringify(Object.assign({}, t, { rt: '' }))); } catch (e) {} }
    window.open(url, '_blank');
  };
  window.goAdmin = function () {
    var base = 'https://www.myrosebd.com/shop-door?open=store&store=' + encodeURIComponent(S.id || ''), w = null;
    try { w = window.open('', '_blank'); } catch (e) {}
    freshTok().then(function (at) {
      var t0 = getTok(), url = base;
      if (at && t0 && t0.rt) url += '#access_token=' + encodeURIComponent(at) + '&refresh_token=' + encodeURIComponent(t0.rt) + '&expires_in=' + Math.max(60, Math.round((t0.exp - Date.now()) / 1000)) + '&expires_at=' + Math.round(t0.exp / 1000) + '&token_type=bearer&type=magiclink';
      // Nov 30 8:10 PM: the refresh token now belongs to ROSE only — this shop stops renewing it (no double use → no logout)
      if (at && t0 && t0.rt) setTok(Object.assign({}, t0, { rt: '' }));
      if (w) { try { w.opener = null; } catch (e) {} w.location.href = url; } else location.href = url;
    });
  };
  window.sendLink = function () {
    var e = (document.getElementById('aMail') || {}).value || ''; e = e.trim();
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(e)) return toast('Write a correct email');
    var b = document.getElementById('aSend'); if (b) { b.disabled = true; b.textContent = 'Sending…'; }
    fetch(SB_URL + '/auth/v1/otp?redirect_to=' + encodeURIComponent(authTo()), { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: e, create_user: true }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.msg || j.message || 'Could not send. Try again in a minute.'); }); })
      .then(function () { closeAuth(); toast('Login link sent to ' + e + '. Open it on this phone.'); })
      .catch(function (x) { if (b) { b.disabled = false; b.textContent = 'Send login link'; } toast(x.message); });
  };
  if (S.live && getTok()) {
    var j0 = jwtInfo(getTok().at), m0 = (j0 && j0.user_metadata) || {};
    if (!cust.pic && (m0.avatar_url || m0.picture)) { cust.pic = m0.avatar_url || m0.picture; saveCust(); }
    setTimeout(function () { syncAccount(true); }, 600);
  }

  // ---------------- product page ----------------
  var short = function (p) { return p.short || (p.desc ? p.desc.split('. ')[0] : 'Premium quality ' + p.name + ' from ' + S.name + '. Checked before delivery.'); };
  var long = function (p) { return p.long || p.desc || (p.name + ' from ' + S.name + '.\n\n• Checked by hand before it is packed\n• Same as the photo\n• Cash on delivery all over Bangladesh\n\n' + (!S.live && p.specs && p.specs._kind === 'craft' ? 'Handmade, so each piece can look a little different. Size and colour can be made to order.' : !S.live && p.specs && p.specs._kind ? 'Check the product before you pay the rider.' : S.note)); };
  function ytId(u) { var m = String(u || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/); return m ? m[1] : (/^[\w-]{11}$/.test(String(u || '').trim()) ? String(u).trim() : ''); }
  function ytPoster(v, nv, ni) { return '<div class="ytp" data-yt="' + v + '"><img src="https://img.youtube.com/vi/' + v + '/hqdefault.jpg" alt=""><span class="ypl"></span><span class="ycnt">Video ' + 1 + '/' + nv + (ni ? ' · ' + ni + ' photos' : '') + '</span><span class="ybadge">▶ YouTube</span></div>'; }
  window.__ytPoster = ytPoster;
  function gallery(p) {
    var imgs = p.imgs && p.imgs.length ? p.imgs.slice(0, 200) : []; // Dec 24 2026 (owner): up to 200 photos (all colours of one product)
    if (!S.live && imgs.length === 1) imgs = [imgs[0], imgs[0] + '#top', imgs[0] + '#bottom', imgs[0] + '#left'];
    var one = function (u, cls) { var pos = /#top$/.test(u) ? 'top' : /#bottom$/.test(u) ? 'bottom' : /#left$/.test(u) ? 'left' : 'center'; return '<img class="' + cls + '" src="' + esc(u.replace(/#\w+$/, '')) + '" alt="' + esc(p.name) + '" style="object-position:' + pos + '" onerror="this.outerHTML=\'<span>' + p.e + '</span>\'">'; };
    // Dec 2 2026 (owner OK): the product's YouTube videos come first; one tap plays here, two taps open YouTube
    var vids = (p.vids || []).map(ytId).filter(Boolean);
    if (!imgs.length && !vids.length) return '<div class="gmain"><span>' + p.e + '</span></div>';
    // 🔒 Dec 14 2026 (owner: "শুরুতে না রেখে… দুই তিনডা পিছনে"): a photo FIRST, the YouTube videos after the first 2 photos
    // (one tap still plays here, two taps open YouTube). No photo → the video shows first, as before.
    var first = imgs.length ? one(imgs[0], '') : ytPoster(vids[0], vids.length, 0);
    return '<div class="gmain" id="gMain">' + first + (off(p) ? '<span class="off" style="font-size:14px">-' + off(p) + '%</span>' : '') + '</div><!--TH-->' +
      '<div class="gthumbs" id="gThumbs">' + (function () {
        // owner 19:47: "দুই তিনডা পিছনে রাখ" — the videos come right after the first 2 photos (3rd place); fewer photos → after them
        var ph = imgs.map(function (u, i) { return '<button class="' + (i ? '' : 'on') + '" data-i="' + i + '">' + one(u, '').replace('<img ', i > 5 ? '<img loading="lazy" ' : '<img ').replace('alt="' + esc(p.name) + '"', 'alt="' + esc(p.name) + ' – photo ' + (i + 1) + '"') + '</button>'; });
        var vd = vids.map(function (v, i) { return '<button class="ytt' + (i || imgs.length ? '' : ' on') + '" data-yt="' + v + '" data-k="' + (i + 1) + '"><img src="https://img.youtube.com/vi/' + v + '/mqdefault.jpg" alt=""><i>▶</i></button>'; });
        return ph.slice(0, 2).concat(vd, ph.slice(2)).join('');
      })() + '</div>';
  }
  var DEMO_REV = []; // Dec 30 2026: no made-up reviews, stars or sold numbers in the demo shops (owner's rule); only what a visitor writes himself
  // live shops: approved reviews from the server (buyers only, checked by the shop)
  var REV = {};
  if (S.live) sb('store_reviews?select=product_id,name,stars,body,reply,photos,created_at&store_id=eq.' + S.id + '&approved=eq.true&order=created_at.desc&limit=1000').then(function (rows) {
    (rows || []).forEach(function (x) { (REV[x.product_id] = REV[x.product_id] || []).push({ n: x.name, s: x.stars, t: x.body, reply: x.reply, pics: x.photos || [], d: new Date(x.created_at).toLocaleDateString('en-GB') }); });
    if (/^#\/p\//.test(location.hash)) route();
  }).catch(function () {});
  function revList(p) { if (S.live) return REV[p.uuid] || []; var mine = (st.rev && st.rev[p.id]) || []; return mine.concat(S.live ? [] : DEMO_REV.map(function (r, i) { return { n: r[0], s: (p.id + i) % 4 === 3 ? 4 : r[1], t: r[2], d: (i * 6 + 3) + ' days ago' }; })); }
  var stars = function (n) { return '<span class="stars">' + '★★★★★'.slice(0, n) + '<span style="color:#e5e7eb">' + '★★★★★'.slice(0, 5 - n) + '</span></span>'; };
  function reviewsBox(p) {
    var R = revList(p), avg = R.length ? R.reduce(function (a, r) { return a + r.s; }, 0) / R.length : 0;
    var bars = [5, 4, 3, 2, 1].map(function (n) { var c = R.filter(function (r) { return r.s === n; }).length, w = R.length ? Math.round(c / R.length * 100) : 0; return '<div class="rb"><span>' + n + ' ★</span><i><b style="width:' + w + '%"></b></i><span>' + c + '</span></div>'; }).join('');
    return '<div class="panel" id="revBox"><h3 style="margin:0 0 12px">' + t('reviews') + '</h3><div class="rsum"><div class="ravg"><b>' + (R.length ? avg.toFixed(1) : '–') + '</b>' + stars(Math.round(avg)) + '<small>' + R.length + ' reviews</small></div><div class="rbars">' + bars + '</div></div>' +
      '<button class="btn alt" id="revOpen" style="margin:12px 0 4px">✍️ ' + t('writeRev') + '</button><div id="revForm" hidden>' +
      '<div class="rstar" id="rStar">' + [1, 2, 3, 4, 5].map(function (n) { return '<button data-n="' + n + '" class="on">★</button>'; }).join('') + '</div>' +
      '<div class="field"><span>' + t('fullName') + '</span><input id="rName" value="' + esc(cust.name || '') + '"></div>' +
      (S.live ? '<div class="field"><span>Phone used for the order</span><input id="rPhone" inputmode="numeric" maxlength="11" value="' + esc(cust.phone || ((myOrders()[0] || {}).phone) || '') + '"></div>' : '') +
      '<div class="field"><span>Your review</span><textarea id="rText" rows="3" placeholder="How was the product and delivery?"></textarea></div>' +
      '<div class="field"><span>' + (LANG === 'bn' ? 'ছবি (সর্বোচ্চ ২টা, ইচ্ছা হলে)' : 'Photos (up to 2, optional)') + '</span><input type="file" id="rPic" accept="image/*" multiple></div>' + '<button class="btn" id="revSend">Post review</button><p class="small">Only real buyers can review. The shop can reply.</p></div>' +
      R.map(function (r) { return '<div class="review"><div class="ravatar">' + esc(r.n.charAt(0)) + '</div><div style="flex:1"><b>' + esc(r.n) + '</b><span class="vb">✓ Verified Buyer</span><div>' + stars(r.s) + ' <small style="color:var(--mute)">' + esc(r.d || 'today') + '</small></div><p style="margin:4px 0 0">' + esc(r.t) + '</p>' + ((r.pics && r.pics.length) || r.pic ? '<div class="revpics">' + (r.pics && r.pics.length ? r.pics : [r.pic]).filter(function (u) { return /^data:image\/|^https:\/\//.test(u); }).slice(0, 2).map(function (u) { return '<img src="' + esc(u) + '" alt="Customer photo" loading="lazy" onclick="window.__rzoom&&__rzoom(this.src)">'; }).join('') + '</div>' : '') + (r.reply ? '<p class="small" style="margin:6px 0 0;padding:6px 8px;background:#f1f5f9;border-radius:8px"><b>' + esc(S.name) + ':</b> ' + esc(r.reply) + '</p>' : '') + '</div></div>'; }).join('') + '</div>';
  }
  // Dec 2 2026 (owner OK): who can wear each size; the shop can change a range per product (size_kg)
  var SIZE_KG = { XS: '35–40', S: '40–45', M: '45–52', L: '52–60', XL: '60–67', '2XL': '67–75', '3XL': '75–85', '4XL': '85–95', '5XL': '95–105', '6XL': '105–115', '7XL': '115–125', '8XL': '125–130', '9XL': '130–140' };
  function kgOf(p, v) { if (p.sizeKg && p.sizeKg[v]) return String(p.sizeKg[v]); if (p.specs && p.specs._kind && p.specs._kind !== 'fashion') return ''; /* Dec 25 2026: body weight only for clothes, not for a helmet or a diaper */ var s = String(v).trim().toUpperCase().replace(/\s+/g, ''), x = s.match(/^(X+)L$/); if (x && x[1].length > 1) s = x[1].length + 'XL'; return SIZE_KG[s] || ''; }
  function product(p) {
    var PK = prodKind(p);
    if (p.lite && S.live && window.__liteFill) window.__liteFill(p, sb, PREVIEW_TOK); /* 🔒 Dec 18 2026 (owner: big shops): a light row gets its full details when opened (litefill.js) */
    if (window.__recent) window.__recent.see(S.slug || S.name, p); if (window.__forYou) window.__forYou.see(S.slug || S.name, p); /* 🔒 Dec 14 2026: remember it on this phone (recent.js) */
    track('ViewContent', { value: p.price, ids: [String(p.id)], items: [{ id: p.id, name: p.name, price: p.price, q: 1 }] });
    var O = p.opts && p.opts.length ? { label: p.optLabel || 'Option', values: p.opts } : S.options;
    var isSize = O && /size|সাইজ/i.test(O.label) && PK.tabs.some(function (x) { return x[0] === 'size'; });
    var szk = O && /size|সাইজ/i.test(O.label) && O.values.some(function (v) { return kgOf(p, v); });
    var opt = O ? '<div><div style="display:flex;justify-content:space-between"><b style="font-size:14px">' + esc(O.label) + '</b>' + (isSize ? '<a href="#" onclick="var z=document.getElementById(\'sizeChart\');if(z)z.scrollIntoView({behavior:\'smooth\',block:\'center\'});return false" style="color:var(--c);font-size:13px;font-weight:600">📏 ' + t('sizeGuide') + '</a>' : '') + '</div>' + (szk ? '<div class="opts szk" id="opts">' + O.values.map(function (v, i) { var k = kgOf(p, v); var x = optX(p, v); return '<button class="' + (i ? '' : 'on') + '" data-v="' + esc(v) + '"><b>' + esc(v) + '</b>' + (k ? '<small>' + esc(k) + ' kg</small>' : '') + (x ? '<small style="color:#16a34a;font-weight:700">+' + tk(x) + '</small>' : '') + '</button>'; }).join('') + '</div>' + (O.values.length > 3 ? '<div class="szhint">← ' + (LANG === 'bn' ? 'ডানে-বামে সরিয়ে সব সাইজ দেখুন' : 'Swipe to see all sizes') + ' →</div>' : '')
      : '<div class="opts" id="opts">' + O.values.map(function (v, i) { var x = optX(p, v); return '<button class="' + (i ? '' : 'on') + '" data-v="' + esc(v) + '">' + esc(v) + (x ? ' <small style="color:#16a34a;font-weight:700">+' + tk(x) + '</small>' : '') + '</button>'; }).join('') + '</div>') + '</div>' : '';
    var R = revList(p), avg = R.length ? (R.reduce(function (a, r) { return a + r.s; }, 0) / R.length).toFixed(1) : '';
    var rel = P.filter(function (x) { return x.cat === p.cat && x.id !== p.id; }).concat(P.filter(function (x) { return x.cat !== p.cat; })).slice(0, 8);
    var stock = p.stock == null ? 12 : p.stock;
    var KT = PK.tabs.filter(function (x) { return x[0] !== 'size' || isSize || !S.live; });
    var specRows = (window.ROSE_ALL_SPECS ? window.ROSE_ALL_SPECS(PK) : PK.specs).map(function (f) { var v = (p.specs && p.specs[f[0]]) || (S.live ? '' : f[3]); if (v === 'Yes' && LANG === 'bn') v = 'হ্যাঁ'; return v ? '<tr><th>' + esc(LANG === 'bn' ? f[2] : f[1]) + '</th><td>' + esc(v) + '</td></tr>' : ''; }).join('');
    var pane = function (id) {
      if (id === 'desc') return esc(long(p)).replace(/\n/g, '<br>');
      if (id === 'size') return (O && O.values.length ? '<table class="tbl"><tr><th>Size</th><th>Chest</th><th>Length</th></tr>' + O.values.map(function (v, i) { return '<tr><td>' + esc(v) + '</td><td>' + (36 + i * 2) + '"</td><td>' + (27 + i) + '"</td></tr>'; }).join('') + '</table><p class="small">Measure a shirt that fits you and compare.</p>' : '') + (specRows ? '<table class="tbl kv2">' + specRows + '</table>' : '');
      if (id === 'specs') return specRows ? '<table class="tbl kv2">' + specRows + '</table>' : '<p class="small">No extra info.</p>';
      return PK.ship.map(function (x) { return '<div class="shl">' + esc(x) + '</div>'; }).join('') + '<div class="shl">🚚 ' + t('inside') + ' ৳' + DIN + ' · ' + t('outside') + ' ৳' + DOUT + '</div>';
    };
    var tabs = '<div class="panel" id="ptabs" style="margin-top:14px"><div class="ptab" style="grid-template-columns:repeat(' + KT.length + ',1fr)">' + KT.map(function (x, i) { return '<button data-tab="' + x[0] + '" class="' + (i ? '' : 'on') + '">' + (LANG === 'bn' ? x[2] : x[1]) + '</button>'; }).join('') + '</div>' +
      KT.map(function (x, i) { return '<div data-pane="' + x[0] + '" class="pane"' + (i ? ' hidden' : '') + '>' + pane(x[0]) + '</div>'; }).join('') + '</div>';
    // LOCKED (owner OK, Dec 2 2026 16:57): AliExpress-like product page — photo from the very top (no shop header,
    // search or Home › line on phones) with ‹ back, share, Item n/N and ♡ on it; name, stars, red offer price,
    // highlights; photos; size (+kg) and quantity; Delivery / Return / Security rows; Description (See more),
    // details, size chart; reviews (write with up to 2 photos, list with photos); same-category and other-category products.
    // Dec 2 2026 17:05 (owner): Delivery / Return / Security open right under the row; opening one closes the other
    var prow = function (k, ic, head) { var pg = PAGES[k] || ['', '']; if (k === 'return' && p.retNote) pg = [pg[0], p.retNote]; /* Dec 12 2026: this product's own return text */ return '<div class="pacc" data-k="' + k + '"><button type="button" class="pah" onclick="__rose.acc(this)"><i>' + ic + '</i><span>' + head + '</span><u>⌄</u></button><div class="pab" hidden>' + esc(pg[1]).replace(/\n/g, '<br>') + '</div></div>'; };
    var gl = gallery(p).split('<!--TH-->');
    var wsh = st.wish.indexOf(p.id) >= 0;
    var hi = (/\n/.test(short(p)) ? short(p).split(/\n/) : short(p).split(/\.\s+/)).map(function (x) { return x.replace(/^[•\-\s]+/, '').trim(); }).filter(Boolean);
    var same = P.filter(function (x) { return x.cat === p.cat && x.id !== p.id; }).slice(0, 8);
    var others = P.filter(function (x) { return x.cat !== p.cat; });
    others = others.filter(function (x, i) { return others.findIndex(function (y) { return y.cat === x.cat; }) === i || i % 3 === 0; }).slice(0, 8);
    var sizeTbl = isSize && O && O.values.length ? '<table class="tbl"><tr><th>Size</th><th>Weight</th><th>Chest</th><th>Length</th></tr>' + O.values.map(function (v, i) { var k = kgOf(p, v); return '<tr><td>' + esc(v) + '</td><td>' + (k ? esc(k) + ' kg' : '–') + '</td><td>' + (36 + i * 2) + '"</td><td>' + (27 + i) + '"</td></tr>'; }).join('') + '</table>' : '';
    var lg = esc(long(p)).replace(/\n/g, '<br>');
    return '<div class="crumb"><a href="#/">' + t('home') + '</a> › <a href="#/c/' + encodeURIComponent(p.cat) + '">' + esc(p.cat) + '</a> › ' + esc(p.name) + '</div>' +
      '<div class="pd pd2"><div class="gal"><div class="ghero">' + gl[0] +
        '<button class="pov pback" aria-label="Back" onclick="if(history.length>1)history.back();else location.hash=\'#/\'">‹</button>' +
        '<button class="pov pshare" aria-label="Share" onclick="__rose.share(' + p.id + ')"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg></button>' +
        '<span class="ppill" id="pPill">Item 1/1</span>' +
        '<button class="pov pheart' + (wsh ? ' on' : '') + '" aria-label="Wishlist" onclick="__rose.wish(' + p.id + ');route()">' + (wsh ? '♥' : '♡') + '</button>' +
      '</div></div>' +
      '<div class="info2">' +
      '<div class="psec"><h1 class="pt">' + esc(p.name) + '</h1>' +
      '<div class="small" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">' + (avg ? stars(Math.round(avg)) + ' <b>' + avg + '</b> <a href="#" onclick="document.getElementById(\'revBox\').scrollIntoView({behavior:\'smooth\'});return false" style="color:var(--c)">(' + R.length + ' reviews)</a>' : '') + (p.sold ? ' · ' + p.sold + ' sold' : '') + '</div>' +
      (off(p) ? '<div class="offbox"><div class="oh">🔥 ' + (LANG === 'bn' ? 'আজকের অফার' : "Today's offer") + '</div><div class="obx"><b id="mainPrice">' + tk(p.price) + '</b><em>-' + off(p) + '% · Save ' + tk(p.old - p.price) + '</em><s id="mainOld">' + tk(p.old) + '</s></div></div>'
        : '<div class="price"><b id="mainPrice" style="font-size:28px">' + tk(p.price) + '</b></div>') + cpBox(p) +
      (hi.length > 1 ? '<ul class="hil">' + hi.slice(0, 6).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '<p class="shortd">' + esc(short(p)) + '</p>') +
      (rxOf(p) ? '<div class="note warn">📄 <b>Prescription required.</b> Upload a doctor’s prescription at checkout. A licensed pharmacist checks it before the order is confirmed.</div>' : '') +
      '</div>' +
      (gl[1] ? '<div class="psec"><div class="sh"><b>' + (LANG === 'bn' ? 'ছবি' : 'Photos') + '</b><small>' + (LANG === 'bn' ? 'চাপলে বড় হবে' : 'tap to see') + '</small></div>' + gl[1] + '</div>' : '') +
      '<div class="psec">' +
      opt + '<div style="display:flex;gap:12px;align-items:center"><b style="font-size:14px">' + t('qty') + '</b><div class="qty"><button id="qm">−</button><span id="qv">1</span><button id="qp">+</button></div><span style="color:' + (stock ? '#16a34a' : '#dc2626') + ';font-size:13px;font-weight:600">● ' + (stock ? t('inStock') : t('outStock')) + '</span>' + (itemKg(p.id, (p.opts && p.opts[0]) || (S.options ? S.options.values[0] : '')) > 0 ? '<span id="pKg" style="font-size:13px;font-weight:600;color:#475569">⚖️ ' + t('weight') + ': ' + kgT(itemKg(p.id, (p.opts && p.opts[0]) || (S.options ? S.options.values[0] : ''))) + '</span>' : '') + '</div>' +
      (!stock && window.__restock ? window.__restock(p, { lang: LANG, live: S.live, store: S.id }) : '') + /* 🔒 Dec 14 2026: NOTIFY ME when back in stock (restock.js) */
      (retOf(p) != null ? '<div class="retl">↩ ' + retLine(retOf(p)) + ' · 💵 ' + (LANG === 'bn' ? 'ক্যাশ অন ডেলিভারি' : 'Cash on delivery') + '</div>' : '') +
      (window.__minOrder ? window.__minOrder.line(p, LANG) : '') + '<div class="pbtns"><button class="btn alt" id="addBtn2">' + IC.cart + t('addCart') + '</button><button class="btn" id="buyBtn2">' + t('orderNow') + '</button></div>' +
      '<button class="linkb" onclick="__rose.wish(' + p.id + ');route()">' + (st.wish.indexOf(p.id) >= 0 ? '❤️ Saved' : '🤍 Save to wishlist') + '</button>' +
      '</div>' +
      '<div class="psec prow">' +
        prow('delivery', '🚚', '<b>' + (LANG === 'bn' ? 'ডেলিভারি' : 'Delivery') + ': ' + t('inside') + ' ৳' + DIN + ' · ' + t('outside') + ' ৳' + DOUT + '</b><small>💵 Cash on delivery · ' + t('upTo1') + ' · +৳' + DKIN + '/' + DKOUT + ' ' + t('perKg') + '</small>') +
        prow('return', '↩', (function () { var d = retOf(p); return d == null ? '<b>Return &amp; refund policy</b>' : '<b>' + (LANG === 'bn' ? 'ফেরত: ' : 'Returns: ') + '<span class="rtag' + (d > 0 ? '' : ' no') + '">' + (d > 0 ? (LANG === 'bn' ? bnNum(d) + ' দিনের মধ্যে' : 'within ' + d + ' days') : (LANG === 'bn' ? 'ফেরত নেওয়া হয় না' : 'no returns')) + '</span></b><small>' + (d > 0 ? (LANG === 'bn' ? 'পুরো নিয়ম দেখতে চাপুন' : 'Tap for the full policy') : (LANG === 'bn' ? 'ভুল বা ভাঙা পণ্য ডেলিভারির সময় বদলে দেওয়া হয়' : 'Wrong or damaged items are replaced at delivery')) + '</small>'; })()) +
        prow('privacy', '🛡', '<b>Security &amp; Privacy</b><small>' + (LANG === 'bn' ? 'আপনার তথ্য শুধু এই দোকানের কাছে থাকে' : 'Your details stay only with this shop') + '</small>') +
        ((S.verified || !S.live) ? '<div class="pacc vbadge"><div class="pah" style="cursor:default"><i style="color:#e11d48">✓</i><span><b style="color:#e11d48">' + (S.verifiedDoc === 'licence' || !S.live ? 'Verified shop' : S.verifiedDoc ? 'Verified owner' : 'Verified shop') + (S.live ? '' : ' · demo example') + '</b><small>' + (S.verifiedDoc === 'licence' ? (LANG === 'bn' ? 'ট্রেড লাইসেন্স যাচাই করেছে MY ROSE BD' : 'Trade licence checked by MY ROSE BD') : !S.verifiedDoc && S.live ? (LANG === 'bn' ? 'MY ROSE BD-এর নিজের যাচাই করা দোকান' : 'Verified by MY ROSE BD') : (LANG === 'bn' ? 'মালিকের পরিচয় যাচাই করেছে MY ROSE BD' : 'Owner identity checked by MY ROSE BD')) + '</small></span></div></div>' : '') + /* 🔒 Dec 13 2026 VERIFIED SHOP */
      '</div>' +
      '<div class="psec"><div class="sh"><b>' + (LANG === 'bn' ? 'বিবরণ' : 'Description') + '</b></div><div class="ldesc" id="lDesc">' + lg + '</div>' +
        '<button class="morebtn" onclick="var d=document.getElementById(\'lDesc\');d.classList.toggle(\'open\');this.textContent=d.classList.contains(\'open\')?\'See less ⌃\':\'See more ⌄\'">See more ⌄</button>' +
        (specRows ? '<div class="sh" style="margin-top:12px"><b>' + (LANG === 'bn' ? 'বিস্তারিত তথ্য' : 'Specifications') + '</b></div><table class="tbl kv2">' + specRows + '</table>' : '') +
        (sizeTbl ? '<div class="sh" id="sizeChart" style="margin-top:12px"><b>📏 ' + t('sizeGuide') + '</b></div>' + sizeTbl : '') +
      '</div>' +
      (window.__pfaq ? window.__pfaq(p, { lang: LANG, num: bnNum, din: DIN, dout: DOUT, ret: retOf(p), options: S.options, pay: S.live ? S.payNumbers : { bkash: 1 } }) : '') + /* 🔒 Dec 13 2026: PRODUCT QUESTIONS (pfaq.js) */
      '</div></div>' +
      reviewsBox(p) +
      (same.length ? '<div class="head"><h3>' + t('youMay') + '</h3><a href="#/c/' + encodeURIComponent(p.cat) + '">See All →</a></div><div class="grid">' + same.map(card).join('') + '</div>' : '') +
      (others.length ? '<div class="head"><h3>' + (LANG === 'bn' ? 'অন্য ক্যাটাগরির পণ্য' : 'More from other categories') + '</h3><a href="#/all">See All →</a></div><div class="grid">' + others.map(card).join('') + '</div>' : '') + (window.__recent ? window.__recent.row(S.slug || S.name, P, p, { lang: LANG, pic: pic, tk: tk }) : ''); /* 🔒 Dec 14 2026: RECENTLY VIEWED at the bottom (recent.js) */
  }
  // full-screen photo: two fingers zoom only the photo, one finger moves it, double tap zooms, swipe for the next photo
  window.__rzoom = function (u) { openZoom([u], 0); };
  function openZoom(list, at) {
    var o = document.createElement('div'); o.id = 'zoomV';
    o.innerHTML = '<img alt=""><button class="zx" aria-label="Close">×</button><div class="zn"></div>';
    document.body.appendChild(o);
    var im = o.querySelector('img'), zn = o.querySelector('.zn'), sc = 1, tx = 0, ty = 0, pts = {}, g = null, lastTap = 0, sw = null;
    var put = function () { im.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + sc + ')'; };
    var load = function (i) { at = (i + list.length) % list.length; im.src = list[at]; sc = 1; tx = ty = 0; put(); zn.textContent = list.length > 1 ? (at + 1) + ' / ' + list.length : ''; };
    var close = function () { o.remove(); history.state && history.state.zoom && history.back(); window.removeEventListener('popstate', pop); };
    var pop = function () { if (document.body.contains(o)) { o.remove(); window.removeEventListener('popstate', pop); } };
    history.pushState({ zoom: 1 }, ''); window.addEventListener('popstate', pop);
    o.querySelector('.zx').onclick = function (e) { e.stopPropagation(); close(); };
    var clamp = function () { if (sc <= 1) { sc = 1; tx = 0; ty = 0; } };
    var two = function () { var k = Object.keys(pts); if (k.length < 2) return null; var a = pts[k[0]], b = pts[k[1]]; return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
    o.addEventListener('pointerdown', function (e) {
      if (e.target.classList.contains('zx')) return;
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      var t = two();
      if (t) { g = { d: t.d, sc: sc, tx: tx, ty: ty, x: t.x, y: t.y }; sw = null; }
      else { g = { px: e.clientX, py: e.clientY, tx: tx, ty: ty }; sw = sc === 1 ? { x: e.clientX, y: e.clientY } : null; }
    });
    o.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId] || !g) return;
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      var t = two();
      if (t && g.d) {
        var ns = Math.min(5, Math.max(1, g.sc * t.d / g.d));
        // keep the point between the fingers under the fingers
        var L = im.offsetLeft, T = im.offsetTop;
        tx = t.x - L - (g.x - L - g.tx) * ns / g.sc; ty = t.y - T - (g.y - T - g.ty) * ns / g.sc; sc = ns; put();
      } else if (!t && sc > 1 && g.px != null) { tx = g.tx + e.clientX - g.px; ty = g.ty + e.clientY - g.py; put(); }
    });
    var up = function (e) {
      var wasTwo = Object.keys(pts).length > 1;
      delete pts[e.pointerId];
      if (!wasTwo && sw && list.length > 1) { var dx = e.clientX - sw.x; if (Math.abs(dx) > 50) { load(at + (dx < 0 ? 1 : -1)); sw = null; return; } }
      if (!wasTwo && Math.abs(e.clientX - (sw ? sw.x : e.clientX)) < 8) {
        var now = Date.now();
        if (now - lastTap < 300) { if (sc > 1) { sc = 1; tx = ty = 0; } else { sc = 2.5; tx = (e.clientX - im.offsetLeft) * -1.5; ty = (e.clientY - im.offsetTop) * -1.5; } put(); lastTap = 0; }
        else lastTap = now;
      }
      clamp(); put();
      g = Object.keys(pts).length ? g : null;
    };
    o.addEventListener('pointerup', up); o.addEventListener('pointercancel', up);
    // the photo sits in the middle; the transform is measured from its own top-left corner
    load(at);
  }
  function bindProduct(pid) {
    var pp = P[pid], q = 1, opt = pp.opts && pp.opts.length ? pp.opts[0] : S.options ? S.options.values[0] : '';
    var qv = document.getElementById('qv');
    document.getElementById('qm').onclick = function () { q = Math.max(1, q - 1); qv.textContent = q; };
    document.getElementById('qp').onclick = function () { if (S.live && typeof pp.stock === 'number' && q >= pp.stock) return; q++; qv.textContent = q; }; // 🔒 Dec 18 2026: not past the stock
    var o = document.getElementById('opts');
    var showOptPrice = function () { var x = optX(pp, opt), mp = document.getElementById('mainPrice'), mo = document.getElementById('mainOld'), bb = document.querySelector('.bbp span'); if (mp) mp.textContent = tk(pp.price + x); if (mo) mo.textContent = tk(pp.old + x); if (bb) bb.textContent = tk(pp.price + x); };
    if (o) o.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; [].forEach.call(o.children, function (x) { x.classList.remove('on'); }); b.classList.add('on'); opt = b.dataset.v; showOptPrice(); var pk = document.getElementById('pKg'); if (pk) pk.textContent = '⚖️ ' + t('weight') + ': ' + kgT(itemKg(pid, opt)); };
    var full = function () { return window.__pdp2 ? window.__pdp2.opt(opt) : opt; }; /* 🔒 Dec 28 2026: size + colour (pdp2.js) */
    var add = function () { addCart(pid, full(), q); }, buy = function () { addCart(pid, full(), q); location.hash = '#/checkout'; };
    document.getElementById('addBtn2').onclick = add; document.getElementById('buyBtn2').onclick = buy;
    var cN = st.cart.reduce(function (a, x) { return a + x.q; }, 0);
    showBar('<button class="bbi" id="bbChat" aria-label="Chat"><img src="/agents/sm/mira.webp" alt="" width="28" height="28" style="width:28px;height:28px;border-radius:50%;object-fit:cover;object-position:top;background:#f5dbe0;display:block" /></button><a class="bbi" href="#/cart" aria-label="Cart">' + IC.cart + (cN ? '<i>' + cN + '</i>' : '') + '</a>' +
      '<div class="bbp">' + (pp.img ? '<img src="' + esc(pp.img) + '" alt="">' : '<span>' + pp.e + '</span>') + '<div><b>' + esc(pp.name) + '</b><span>' + tk(pp.price) + '</span></div></div><button class="btn alt" id="bbAdd">' + t('addCart') + '</button><button class="btn" id="bbBuy">' + (LANG === 'bn' ? 'এখনই কিনুন' : 'Buy now') + '</button>', 'pbar');
    var bch = document.getElementById('bbChat'); if (bch) bch.onclick = function () { document.getElementById('chatBtn').click(); };
    document.getElementById('bbAdd').onclick = add; document.getElementById('bbBuy').onclick = buy;
    showOptPrice();
    var th = document.getElementById('gThumbs'), gm = document.getElementById('gMain');
    // video: one tap plays here, two taps open YouTube
    var ytTimer = null;
    if (gm) gm.addEventListener('click', function (e) {
      var yp = e.target.closest('.ytp');
      if (yp) { var v = yp.dataset.yt; clearTimeout(ytTimer); ytTimer = setTimeout(function () { yp.outerHTML = '<iframe src="https://www.youtube.com/embed/' + v + '?autoplay=1&playsinline=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>'; }, 280); return; }
    });
    if (gm) gm.addEventListener('dblclick', function (e) { var yp = e.target.closest('.ytp'); if (!yp) return; clearTimeout(ytTimer); window.open('https://www.youtube.com/watch?v=' + yp.dataset.yt, '_blank', 'noopener'); });
    if (gm) gm.addEventListener('click', function (e) {
      if (e.target.tagName !== 'IMG' || e.target.closest('.ytp')) return;
      var list = th ? [].map.call(th.querySelectorAll('button:not(.ytt) img'), function (x) { return x.src; }) : [e.target.src];
      var at = Math.max(0, list.indexOf(e.target.src));
      openZoom(list.length ? list : [e.target.src], at);
    });
    if (th) th.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; [].forEach.call(th.children, function (x) { x.classList.remove('on'); }); b.classList.add('on');
      var gq = gm.querySelector(':scope > span.gem'); if (gq) gq.remove();
      var nv = th.querySelectorAll('.ytt').length, ni = th.children.length - nv, old = gm.querySelector('.ytp,iframe');
      if (b.dataset.yt) { if (old) old.remove(); var mi = gm.querySelector(':scope > img'); if (mi) mi.style.display = 'none'; gm.insertAdjacentHTML('afterbegin', ytPoster(b.dataset.yt, nv, ni).replace('Video 1/', 'Video ' + b.dataset.k + '/')); return; }
      if (old) old.remove();
      var im = b.querySelector('img'); var main = gm.querySelector(':scope > img');
      if (!main && !im) { gm.insertAdjacentHTML('afterbegin', '<span class="gem">' + esc(b.textContent) + '</span>'); return; }
      if (!main && im) { gm.insertAdjacentHTML('afterbegin', '<img src="" alt="">'); main = gm.querySelector(':scope > img'); }
      if (main) main.style.display = ''; if (im && main) { main.src = im.src; main.style.objectPosition = im.style.objectPosition; } };
    // Item n/N on the big photo, and swipe left/right on it for the next photo or video
    var pill = document.getElementById('pPill');
    var setPill = function () { if (!pill) return; var bs = th ? [].slice.call(th.children) : []; var k = bs.findIndex(function (x) { return x.classList.contains('on'); }); pill.textContent = 'Item ' + (Math.max(0, k) + 1) + '/' + Math.max(1, bs.length); };
    setPill();
    if (th) th.addEventListener('click', function () { setTimeout(setPill, 0); });
    if (gm && th) { var sx = null, sy = 0;
      gm.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
      gm.addEventListener('touchend', function (e) { if (sx == null) return; var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
        if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy)) return;
        var bs = [].slice.call(th.children), k = bs.findIndex(function (x) { return x.classList.contains('on'); }), n = bs[(k + (dx < 0 ? 1 : -1) + bs.length) % bs.length];
        if (n) { n.click(); n.scrollIntoView({ block: 'nearest', inline: 'center' }); } });
    }
    var tb = document.querySelector('.ptab');
    if (tb) tb.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; [].forEach.call(tb.children, function (x) { x.classList.toggle('on', x === b); }); [].forEach.call(document.querySelectorAll('.pane'), function (x) { x.hidden = x.dataset.pane !== b.dataset.tab; }); };
    var rs = 5, ro = document.getElementById('revOpen'), rf = document.getElementById('revForm');
    ro.onclick = function () { rf.hidden = !rf.hidden; };
    document.getElementById('rStar').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; rs = +b.dataset.n; [].forEach.call(this.children, function (x) { x.classList.toggle('on', +x.dataset.n <= rs); }); };
    document.getElementById('revSend').onclick = function () {
      var n = document.getElementById('rName').value.trim(), tx = document.getElementById('rText').value.trim(), rp = document.getElementById('rPic'), fs = rp && rp.files ? [].slice.call(rp.files, 0, 2) : [];
      if (rp && rp.files && rp.files.length > 2) toast(LANG === 'bn' ? 'প্রথম ২টা ছবি নেওয়া হলো' : 'The first 2 photos are used');
      // photos are made small (900px JPEG) in the phone before sending
      var small = function (file) { return new Promise(function (ok) { var rd = new FileReader(); rd.onload = function () { var im = new Image(); im.onload = function () { var k = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', 0.72)); }; im.onerror = function () { ok(''); }; im.src = rd.result; }; rd.onerror = function () { ok(''); }; rd.readAsDataURL(file); }); };
      if (n.length < 3 || tx.length < 10) return toast('Write your name and at least a short sentence');
      if (S.live) {
        var ph = (document.getElementById('rPhone').value || '').replace(/\D/g, ''); if (!/^01[3-9]\d{8}$/.test(ph)) return toast('Write the phone number used for the order');
        var sbtn = this; sbtn.disabled = true;
        Promise.all(fs.map(small)).then(function (pics) { return sb('rpc/add_store_review', { p_slug: S.slug, p_product: P[pid].uuid, p_phone: ph, p_name: n, p_stars: rs, p_text: tx, p_photos: pics.filter(Boolean) }); })
          .then(function (r) { if (!(window.__roseRw && window.__roseRw.afterReview(r, LANG, toast))) toast('Thanks! Your review shows after the shop checks it.'); rf.hidden = true; })
          .catch(function (e) { toast(e.message); })
          .then(function () { sbtn.disabled = false; });
        return;
      }
      Promise.all(fs.map(small)).then(function (pics) { st.rev = st.rev || {}; (st.rev[pid] = st.rev[pid] || []).unshift({ n: n, s: rs, t: tx, d: 'today', pics: pics.filter(Boolean) }); try { save(); } catch (e) { (st.rev[pid][0]).pics = []; save(); } toast('Review posted (demo)'); route(); setTimeout(function () { var r = document.getElementById('revBox'); if (r) r.scrollIntoView(); }, 50); });
    };
    if (window.__pdp2) window.__pdp2.run(pp, { lang: LANG, din: DIN, dout: DOUT, dkin: DKIN, dkout: DKOUT, ret: retOf(pp), pays: PAYLIST.map(function (m) { return m[0]; }) }); /* 🔒 Dec 28 2026 22:44 (owner): the page in MY ROSE FASHION's order (pdp2.js) */
  }
  function showBar(html, cls) { var b = document.getElementById('buybar'); b.className = 'buybar ' + (cls || ''); b.innerHTML = '<div class="in">' + html + '</div>'; document.body.classList.add('onp'); }

  // ---------------- cart ----------------
  function cartPage() {
    var cpx = window.__cartPlus ? { lang: LANG, cust: cust, P: P, cart: st.cart, wish: st.wish, orders: myOrders(), pic: pic, tk: tk, card: card, title: t('cart'), recent: window.__recent ? window.__recent.row(S.slug || S.name, P, null, { lang: LANG, pic: pic, tk: tk }) : '' } : null; /* 🔒 Dec 16 2026: cart like the big shops (cartplus.js) */
    if (!st.cart.length && cpx) return window.__cartPlus.empty(cpx);
    if (!st.cart.length) return '<div class="panel" style="text-align:center;padding:40px">🛒<h3>Your cart is empty</h3><a class="btn" style="display:inline-flex;width:auto;padding:10px 20px" href="#/">Start shopping</a></div>';
    var sub = 0;
    var rows = st.cart.map(function (c, i) {
      var p = P[c.id]; sub += upr(c) * c.q;
      return '<div class="row"><span class="e" style="height:56px;overflow:hidden;border-radius:12px">' + (p.img ? '<img src="' + p.img + '" alt="" style="width:56px;height:56px;object-fit:cover">' : p.e) + '</span><div style="flex:1"><b style="font-size:14px">' + esc(p.name) + '</b><div style="font-size:12px;color:#64748b">' + esc(c.opt) + (p.rx ? ' · Rx' : '') + (itemKg(c.id, c.opt) > 0 ? ' · ⚖️ ' + kgT(itemKg(c.id, c.opt) * c.q) : '') + '</div><b style="color:#dc2626">' + tk(upr(c)) + '</b></div>' +
        '<div class="qty"><button onclick="cq(' + i + ',-1)">−</button><span>' + c.q + '</span><button onclick="cq(' + i + ',1)">+</button></div></div>';
    }).join('');
    return '<div class="head"><h3>' + t('cart') + ' (' + st.cart.length + ')</h3></div>' + (cpx ? window.__cartPlus.hello(cpx) : '') + '<div class="panel">' + rows +
      (cartKg() > 0 ? '<div style="display:flex;justify-content:space-between;margin-top:12px;font-size:14px;color:#475569"><span>⚖️ ' + t('totWeight') + '</span><b>' + kgT(cartKg()) + '</b></div>' : '') +
      '<div style="display:flex;justify-content:space-between;margin-top:12px;font-size:16px"><span>' + t('subtotal') + '</span><b>' + tk(sub) + '</b></div>' +
      (window.__minOrder ? window.__minOrder.box(st.cart, P, LANG) : '') + '<a class="btn" style="margin-top:12px;padding:13px" href="#/checkout">' + t('checkout') + ' →</a>' + (cpx ? window.__cartPlus.below(cpx).split('<div class="cpx-h">')[0] : '') + '</div>' + (cpx ? window.__cartPlus.below(cpx).replace(/^<div class="cpx-note">[\s\S]*?<\/div>/, '') : '');
  }
  window.cq = function (i, d) { var cp = P[st.cart[i].id]; if (d > 0 && S.live && cp && typeof cp.stock === 'number' && st.cart.reduce(function (a, x) { return a + (x.id === st.cart[i].id ? x.q : 0); }, 0) >= cp.stock) return toast(LANG === 'bn' ? 'আর স্টকে নেই' : 'No more in stock'); /* 🔒 Dec 18 2026 */ st.cart[i].q += d; if (st.cart[i].q <= 0) st.cart.splice(i, 1); save(); route(); };

  // ---------------- checkout ----------------
  var PAYLIST = (function () {
    var pn = S.payNumbers || {};
    // the owner switches each method on / off in PAYMENTS (off_<method> = '1'); same rule as the server
    var payOk = function (k) { if (pn['off_' + k] === '1') return false; return k === 'cod' ? true : /bkash|nagad|rocket/.test(k) ? (k === 'rocket' ? /^01\d{9,10}$/ : /^01\d{9}$/).test(pn[k] || '') : k === 'bank' ? !!pn.bank_acc_no : k === 'card' ? !!pn.card_gateway : false; };
    var en = S.payEnabled || (S.live ? ['cod', 'bkash', 'nagad', 'rocket', 'bank', 'card'].filter(payOk) : ['cod', 'bkash', 'nagad', 'rocket', 'bank', 'card']);
    if (!en.length) en = ['cod'];
    var info = { cod: ['💵', t('cod'), t('codSub'), '#16a34a'], bkash: ['b', 'bKash', '', '#e2136e'], nagad: ['N', 'Nagad', '', '#f6921e'], rocket: ['R', 'Rocket', '', '#8c3494'], card: ['💳', t('card'), 'SSLCommerz', '#1d4ed8'], bank: ['🏦', t('bankT'), '', '#334155'] };
    return en.filter(function (k) { return info[k]; }).map(function (k) { return [k].concat(info[k]); });
  })();
  var coState = { pay: PAYLIST[0] ? PAYLIST[0][0] : 'cod', zone: '' };
  function sec(n, title, body) { return '<div class="panel cosec"><h3><span class="num">' + n + '</span>' + title + '</h3>' + body + '</div>'; }
  function fld(idn, label, input, req) { return '<div class="field" id="w_' + idn + '"><span>' + label + (req ? ' <b style="color:#dc2626">*</b>' : '') + '</span>' + input + '<em class="err" id="e_' + idn + '"></em></div>'; }
  function checkout() {
    if (st.cart.length) track('InitiateCheckout', { value: st.cart.reduce(function (a, c) { return a + (P[c.id] ? upr(c) * c.q : 0); }, 0), items: st.cart.map(function (c) { return { id: c.id, name: P[c.id] && P[c.id].name, price: upr(c), q: c.q }; }) });
    if (!st.cart.length) return cartPage();
    var mo = window.__minOrder ? window.__minOrder.left(st.cart, P, LANG) : ''; if (mo) { toast(mo); setTimeout(function () { location.replace('#/cart'); }, 0); return cartPage(); } /* 🔒 Jan 1 2027: MINIMUM ORDER (minorder.js) */
    var sub = st.cart.reduce(function (a, c) { return a + upr(c) * c.q; }, 0);
    var needRx = st.cart.some(function (c) { return P[c.id].rx; });
    var accBody = cust.email
      ? '<div class="acct"><div class="ravatar">' + esc((cust.name || cust.email).charAt(0).toUpperCase()) + '</div><div style="flex:1"><small>' + t('signedIn') + '</small><b style="display:block">' + esc(cust.email) + '</b></div><button class="btn alt" style="width:auto" onclick="logoutCust()">' + t('logout') + '</button></div>' + (cust.address ? '<button class="btn alt" style="margin-top:8px" onclick="fillSaved()">📍 ' + t('useSaved') + '</button>' : '')
      : '<div class="authb"><button class="btn gbtn" onclick="openAuth(\'google\')"><svg viewBox="0 0 48 48" width="20" height="20"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>' + t('google') + '</button>' + fbBtn('btn gbtn') + '<button class="btn alt" onclick="openAuth(\'login\')">✉️ ' + t('emailLogin') + '</button></div><p class="small" style="margin:8px 0 0">✓ ' + t('guest') + '</p>';
    var divOpts = '<option value="">' + t('choose') + ' ' + t('division') + '</option>' + BD.map(function (d, i) { return '<option value="' + i + '">' + esc(d[0]) + ' · ' + d[1] + '</option>'; }).join('');
    var pays = PAYLIST.map(function (m, i) { return '<label class="paycard"><input type="radio" name="pay" value="' + m[0] + '"' + (i ? '' : ' checked') + '><span class="pl">' + (m[0] === 'card' ? window.ROSE_LOGO('visa', 20, 1) + window.ROSE_LOGO('mastercard', 20, 1) : window.ROSE_LOGO(m[0], 30, 1)) + '</span><span><b>' + esc(m[0] === 'cod' ? (LANG === 'bn' ? 'ক্যাশ অন ডেলিভারি' : 'Cash on Delivery') : m[0] === 'card' ? (LANG === 'bn' ? 'কার্ড' : 'Card') : m[2]) + '</b>' + (m[0] === 'cod' ? '<small>' + (LANG === 'bn' ? 'হাতে পেয়ে টাকা' : 'Pay on delivery') + '</small>' : m[0] === 'card' ? '<small>VISA · Mastercard</small>' : '') + '</span></label>'; }).join('');
    var nums = S.live ? S.payNumbers || {} : { bkash: '01XXXXXXXXX', nagad: '01XXXXXXXXX', rocket: '01XXXXXXXXX' };
    // Dec 12 2026: the return rule on checkout too (the shortest window among the cart's products)
    var coRet = (function () { var ds = st.cart.map(function (c) { return P[c.id] ? retOf(P[c.id]) : null; }).filter(function (d) { return d != null; }); return ds.length ? Math.min.apply(null, ds) : null; })();
    return '<div class="crumb"><a href="#/cart">' + t('cart') + '</a> › ' + t('checkout') + '</div>' + (coRet != null ? '<a class="retl" href="#/page/return" style="display:block;margin:0 0 10px">↩ ' + retLine(coRet) + ' · ' + (LANG === 'bn' ? 'পুরো নিয়ম ›' : 'full policy ›') + '</a>' : '') + '<div class="co"><div>' +
      sec(1, t('details'),
        fld('name', t('fullName'), '<input id="fName" autocomplete="name" placeholder="' + t('namePh') + '" value="' + esc(cust.name || '') + '">', 1) +
        fld('phone', t('mobile'), '<input id="fPhone" type="tel" inputmode="numeric" autocomplete="tel" maxlength="11" placeholder="01XXXXXXXXX" value="' + esc(cust.phone || '') + '">', 1) +
        fld('addr', t('fullAddr'), '<textarea id="fAddr" rows="2" autocomplete="street-address" placeholder="' + t('addrPh') + '">' + esc(cust.address || '') + '</textarea>', 1) +
        '<div class="three">' + fld('div', t('division'), '<select id="fDiv">' + divOpts + '</select>') + fld('dist', t('district'), '<select id="fDist" disabled><option value="">' + t('choose') + ' ' + t('district') + '</option></select>') +
        fld('upz', t('upazila'), '<select id="fUpz" disabled><option value="">' + t('choose') + ' ' + t('upazila') + '</option></select><input id="fUpzT" placeholder="' + t('upazila') + '" hidden style="margin-top:6px">') + '</div>' +
        fld('email', t('email'), '<input id="fEmail" type="email" autocomplete="email" placeholder="name@gmail.com" value="' + esc(cust.email || cust.emailTyped || '') + '"' + (cust.email ? ' readonly' : '') + '>') +
        (cust.email ? '<p class="small" style="margin:-4px 0 8px">✓ ' + t('signedIn') + ' ' + esc(cust.email) + '</p>' : '') +
        '<label class="chk"><input type="checkbox" id="fSave" checked> ' + t('saveInfo') + '</label>' +
        (needRx ? '<div class="note warn" style="margin-top:10px">📄 <b>Prescription required</b> for Rx medicine.<br><input type="file" accept="image/*,.pdf" style="margin-top:8px"></div>' : '')) +
      sec(2, t('delivery'), '<div id="zoneBox" class="zone"><span class="small">' + t('pickDist') + '</span></div>') +
      sec(3, t('payment'), '<div class="pays" id="pays">' + pays + '</div><div id="payNote"></div>' + fld('trx', t('trx'), '<input id="fTrx" placeholder="8N7A6XXXXX" autocomplete="off">', 1).replace('class="field"', 'class="field" hidden') + fld('proof', t('proof'), '<input id="fProof" type="file" accept="image/*">', 1).replace('class="field"', 'class="field" hidden')) +
      '</div><div><div class="panel cosum"><h3 style="margin-top:0">' + t('summary') + '</h3>' +
      st.cart.map(function (c) { var p = P[c.id]; return '<div class="row"><span class="e" style="width:48px;height:48px;overflow:hidden;border-radius:10px;font-size:26px">' + (p.img ? '<img src="' + p.img + '" alt="" style="width:48px;height:48px;object-fit:cover">' : p.e) + '</span><div style="flex:1;font-size:13px"><b>' + esc(p.name) + '</b><div style="color:#64748b">' + esc(c.opt) + ' × ' + c.q + (itemKg(c.id, c.opt) > 0 ? ' · ⚖️ ' + kgT(itemKg(c.id, c.opt) * c.q) : '') + '</div></div><b style="font-size:14px">' + tk(upr(c) * c.q) + '</b></div>'; }).join('') +
      '<div style="display:flex;gap:6px;margin:12px 0"><input id="fCoupon" placeholder="' + t('coupon') + '" style="flex:1;border:1.5px solid var(--line);border-radius:10px;padding:10px"><button class="btn alt" style="width:auto" onclick="applyCoupon()">' + t('apply') + '</button></div><p id="cpMsg" class="small" style="margin:-6px 2px 8px"></p>' + (function () { var seen = {}, h = ''; st.cart.forEach(function (c) { var k = cpFor(P[c.id]); if (k && !seen[k.code]) { seen[k.code] = 1; h += '<button type="button" class="cpuse" onclick="__roseCp.cpUse(\'' + esc(k.code) + '\')">🏷️ ' + esc(k.code) + ' · ' + cpOff(k) + (LANG === 'bn' ? ' ছাড় · চাপ দিন' : ' off · tap to use') + '</button>'; } }); return h ? '<div style="margin:-2px 0 10px">' + h + '</div>' : ''; })() +
      '<div class="tot">' + (cartKg() > 0 ? '<div><span>⚖️ ' + t('totWeight') + '</span><b>' + kgT(cartKg()) + '</b></div>' : '') + '<div><span>' + t('subtotal') + '</span><b>' + tk(sub) + '</b></div><div><span>' + t('delCharge') + '</span><b id="dl">–</b></div><div id="dcRow" hidden><span>Discount</span><b id="dc" style="color:#16a34a"></b></div><div class="big"><span>' + t('total') + '</span><b id="tot">' + tk(sub) + '</b></div></div>' +
      '<input id="fWebsite" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">' +
      '<div id="shieldMsg"></div><button class="btn hideM" id="placeBtn" style="margin-top:12px;padding:14px;font-size:16px" onclick="placeOrder()">' + t('confirm') + '</button><p id="placeMsg" class="small">🔒 ' + (S.live ? 'Your details go only to this shop.' : 'Demo store: no real order is made.') + '</p><p class="small" style="margin-top:4px">By ordering you accept the <a href="#/page/terms">Terms</a> · <a href="#/page/privacy">Privacy</a> · <a href="#/page/delivery">Delivery</a> · <a href="#/page/return">Return</a></p></div></div></div>';
  }
  // coupon: the shop's server checks the code; the same check runs again when the order is placed
  window.applyCoupon = function () {
    var code = (document.getElementById('fCoupon').value || '').trim().toUpperCase(), msg = document.getElementById('cpMsg');
    var sub = st.cart.reduce(function (a, c) { return a + upr(c) * c.q; }, 0);
    var done = function (d, text, ok) { if (!ok) { try { if (localStorage.getItem('rose_cp_pick_' + (S.slug || id)) === code) localStorage.removeItem('rose_cp_pick_' + (S.slug || id)); } catch (e) {} } if (!ok && /^ROSE-/.test(code)) { try { if (localStorage.getItem('rose_cp_' + (S.slug || id)) === code) localStorage.removeItem('rose_cp_' + (S.slug || id)); } catch (e) {} } coState.coupon = ok ? code : ''; coState.disc = ok ? d : 0; msg.style.color = ok ? '#16a34a' : '#dc2626'; msg.textContent = text; if (window.__setZone) window.__setZone(); };
    if (!code) return done(0, '', false);
    if (!S.live) return done(Math.round(sub * 0.1), 'Demo: 10% off', true);
    sb('rpc/check_store_coupon_items', { p_slug: S.slug, p_code: code, p_items: st.cart.map(function (c) { return { id: P[c.id].uuid, q: c.q, opt: c.opt || '' }; }) }).then(function (r) { done(+r.discount || 0, '✓ ' + code + ': - ' + tk(+r.discount || 0), true); }, function (e) { done(0, e.message, false); });
  };
  function bindCheckout() {
    window.__coStart = Date.now();
    var sub = st.cart.reduce(function (a, c) { return a + upr(c) * c.q; }, 0);
    var $ = function (x) { return document.getElementById(x); };
    showBar('<div class="bbp show"><div><small>' + t('total') + '</small><b id="bbTot" style="font-size:18px;color:#dc2626">' + tk(sub) + '</b></div></div><button class="btn" id="placeBtn2" style="flex:1.4" onclick="placeOrder()">' + t('confirm') + '</button>', 'cob');
    var ph = $('fPhone');
    ph.oninput = function () { var v = ph.value.replace(/[০-৯]/g, function (d) { return '০১২৩৪৫৬৭৮৯'.indexOf(d); }).replace(/^\+?88/, '').replace(/\D/g, '').slice(0, 11); ph.value = v; if (v.length === 11) check('phone'); };
    var dv = $('fDiv'), ds = $('fDist'), up = $('fUpz'), upt = $('fUpzT');
    function setZone() {
      var di = dv.value === '' ? null : BD[+dv.value], d = di && ds.value !== '' ? di[2][+ds.value] : null;
      // Dec 5 2026: no district chosen → inside / outside Dhaka from the address (ঢাকা / Dhaka), so the total is right
      var fa = document.getElementById('fAddr'), inside = d ? d[0] === 'Dhaka' : /dhaka|ঢাকা/i.test(fa ? fa.value : ''), W = cartKg(), del = delFor(inside ? 'inside' : 'outside', W); coState.zone = inside ? 'inside' : 'outside'; d = d || true;
      $('zoneBox').innerHTML = d ? '<div class="zcard on"><b>🚚 ' + (inside ? t('inside') : t('outside')) + '</b><span>' + (inside ? t('days1') : t('days3')) + ' · Steadfast / Pathao' + (W > 0 ? ' · ⚖️ ' + kgT(W) : '') + '</span><b class="zp">৳ ' + del + '</b></div>' + (W > 1 ? '<p class="small" style="margin:6px 2px 0">৳' + (inside ? DIN : DOUT) + ' ' + t('upTo1') + ' + ৳' + (inside ? DKIN : DKOUT) + ' × ' + Math.ceil(W - 1 - 1e-9) + ' kg</p>' : '') : '<span class="small">' + t('pickDist') + '</span>';
      var dc = coState.disc || 0;
      $('dl').textContent = d ? tk(del) : '–'; $('tot').textContent = tk(sub + del - dc); $('bbTot').textContent = tk(sub + del - dc);
      $('dcRow').hidden = !dc; $('dc').textContent = dc ? '- ' + tk(dc) : '';
    }
    window.__setZone = setZone;
    (function () { var fa = document.getElementById('fAddr'); if (fa) fa.addEventListener('input', function () { if (ds.value === '') setZone(); }); setZone(); })();
    coState.coupon = ''; coState.disc = 0;
    // LOCKED (owner, Nov 28 11:30 PM): the ROSE chat discount code goes in by itself
    var kc = ''; try { kc = localStorage.getItem('rose_cp_' + (S.slug || id)) || localStorage.getItem('rose_cp_pick_' + (S.slug || id)) || ''; } catch (e) {}
    if (kc && $('fCoupon')) { $('fCoupon').value = kc; setTimeout(function () { if (window.applyCoupon) window.applyCoupon(); }, 300); }
    dv.onchange = function () {
      var di = dv.value === '' ? null : BD[+dv.value];
      ds.innerHTML = '<option value="">' + t('choose') + ' ' + t('district') + '</option>' + (di ? di[2].map(function (d, i) { return '<option value="' + i + '">' + esc(d[0]) + ' · ' + d[1] + '</option>'; }).join('') : '');
      ds.disabled = !di; up.innerHTML = '<option value="">' + t('choose') + ' ' + t('upazila') + '</option>'; up.disabled = true; upt.hidden = true; setZone(); check('div', true);
    };
    ds.onchange = function () {
      var di = BD[+dv.value], d = ds.value === '' ? null : di[2][+ds.value]; setZone(); check('dist', true);
      up.disabled = true; upt.hidden = true;
      if (!d) return;
      up.innerHTML = '<option value="">Loading…</option>';
      var fill = function (list) {
        up.innerHTML = '<option value="">' + t('choose') + ' ' + t('upazila') + '</option>' + list.map(function (u) { return '<option value="' + esc(u[0]) + '">' + esc(u[0]) + (u[1] ? ' · ' + u[1] : '') + '</option>'; }).join('') + '<option value="__other">' + t('other') + '</option>';
        up.disabled = false;
        if (cust.upazila && cust.district === d[0]) { up.value = cust.upazila; if (up.value !== cust.upazila) { up.value = '__other'; upt.hidden = false; upt.value = cust.upazila; } }
      };
      if (d[0] === 'Dhaka') return fill(DHAKA_AREAS);
      loadUpazilas().then(function (m) { var l = m && m[normDist(d[0])]; if (l && l.length) fill(l); else { up.innerHTML = '<option value="__other">' + t('other') + '</option>'; up.value = '__other'; up.disabled = false; upt.hidden = false; } });
    };
    up.onchange = function () { upt.hidden = up.value !== '__other'; if (!upt.hidden) upt.focus(); check('upz', true); };
    ['fName', 'fAddr', 'fEmail', 'fTrx'].forEach(function (x) { var el = $(x); if (el) el.onblur = function () { check({ fName: 'name', fAddr: 'addr', fEmail: 'email', fTrx: 'trx' }[x]); }; });
    var paysEl = $('pays');
    function payChange() {
      var v = (document.querySelector('input[name=pay]:checked') || {}).value || 'cod'; coState.pay = v;
      [].forEach.call(paysEl.querySelectorAll('.paycard'), function (l) { l.classList.toggle('on', l.querySelector('input').checked); });
      var mob = /bkash|nagad|rocket/.test(v);
      $('w_trx').hidden = !mob;
      var pn = nums(), ty = pn[v + '_type'] || 'personal', bank = v === 'bank';
      $('w_proof').hidden = !mob;
      if (bank) $('w_trx').hidden = false;
      $('fTrx').placeholder = bank ? (LANG === 'bn' ? 'যেমন: ব্যাংক স্লিপ / রেফারেন্স নম্বর' : 'e.g. bank slip / reference no.') : '8N7A6XXXXX';
      var lab = $('w_trx').querySelector('span'); if (lab) lab.innerHTML = (bank ? t('bankRef') : t('trx')) + ' <b style="color:#dc2626">*</b>';
      var card = '<div class="note" style="margin:10px 0">💳 <b>' + (LANG === 'bn' ? 'কোন কার্ড দিয়ে দেবেন?' : 'Which card?') + '</b><div class="cardpick">' + [['visa', 'Visa'], ['mastercard', 'Mastercard'], ['amex', 'American Express'], ['nexus', 'DBBL Nexus'], ['unionpay', 'UnionPay']].map(function (c, i) { return '<label><input type="radio" name="cardt" value="' + c[0] + '"' + (i ? '' : ' checked') + '> ' + c[1] + ' <small>debit / credit</small></label>'; }).join('') + '</div><small>' + (LANG === 'bn' ? 'Confirm চাপলে ব্যাংকের নিরাপদ কার্ড পাতা খুলবে। কার্ড নম্বর শুধু সেখানেই লিখবেন, দোকান কখনো দেখে না। চাইলে সেখানে কার্ড সেভ করে রাখতে পারবেন।' : 'After Confirm the secure card page (SSLCommerz) opens. Type the card number only there; the shop never sees it. You can choose to save the card there.') + '</small></div>';
      $('payNote').innerHTML = mob ? '<div class="note" style="margin:10px 0">📲 ' + (ty === 'agent' ? t('cashOutTo') : ty === 'merchant' ? t('payTo') : t('sendTo')) + ' <b>' + esc(pn[v] || 'the shop number') + '</b> (' + esc(v) + ' ' + (ty === 'agent' ? 'Agent' : ty === 'merchant' ? 'Merchant' : 'Personal') + '). ' + t('total') + ': <b>' + $('tot').textContent + '</b><br><small>' + (LANG === 'bn' ? 'টাকা পাঠিয়ে SMS-এর TrxID লিখুন আর স্ক্রিনশট দিন। ROSE পেমেন্ট মিলিয়ে অর্ডার কনফার্ম করবে।' : 'Pay, then write the TrxID from the SMS and add the screenshot. ROSE checks the payment and confirms the order.') + '</small></div>'
        : bank ? '<div class="note" style="margin:10px 0">🏦 <b>' + esc(pn.bank_name || 'Bank') + '</b><br>' + (LANG === 'bn' ? 'অ্যাকাউন্টের নাম' : 'Account name') + ': <b>' + esc(pn.bank_acc_name || '') + '</b><br>' + (LANG === 'bn' ? 'অ্যাকাউন্ট নম্বর' : 'Account no.') + ': <b class="sel">' + esc(pn.bank_acc_no || '') + '</b>' + (pn.bank_branch ? '<br>Branch: ' + esc(pn.bank_branch) : '') + (pn.bank_routing ? ' · Routing: ' + esc(pn.bank_routing) : '') + '<br>' + t('total') + ': <b>' + $('tot').textContent + '</b></div>'
        : v === 'card' ? card : '';
    }
    function nums() { return S.live ? S.payNumbers || {} : { bkash: '01XXXXXXXXX', bkash_type: 'personal', nagad: '01XXXXXXXXX', nagad_type: 'merchant', rocket: '01XXXXXXXXX', rocket_type: 'agent', bank_name: 'Dutch-Bangla Bank', bank_acc_name: S.name, bank_acc_no: '1234567890123', bank_branch: 'Motijheel', bank_routing: '090275725' }; }
    paysEl.onchange = payChange; payChange();
    if (cust.division) { var di = BD.map(function (d) { return d[0]; }).indexOf(cust.division); if (di >= 0) { dv.value = di; dv.onchange(); var dsi = BD[di][2].map(function (d) { return d[0]; }).indexOf(cust.district); if (dsi >= 0) { ds.value = dsi; ds.onchange(); } } }
  }
  function valid(k) {
    var $ = function (x) { var e = document.getElementById(x); return e ? e.value.trim() : ''; };
    if (k === 'name') { var n = $('fName').replace(/[.\s]+/g, ' ').trim(), w = n.split(' ').filter(Boolean); return !/\d/.test(n) && w.length >= 2 && n.replace(/\s/g, '').length >= 5 && w.some(function (x) { return x.length >= 3; }) && w.filter(function (x) { return x.length === 1; }).length === 0 ? '' : t('eName'); }
    if (k === 'phone') return /^01[3-9]\d{8}$/.test($('fPhone')) ? '' : t('ePhone');
    if (k === 'email') { var e = $('fEmail'); return !e || /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(e) ? '' : t('eEmail'); }
    // Dec 5 2026 (owner): division / district / upazila are optional — name, mobile and full address are enough
    if (k === 'div' || k === 'dist' || k === 'upz') return '';
    if (k === 'addr') { var a = $('fAddr'); return a.length >= 15 && a.split(/[\s,]+/).filter(Boolean).length >= 3 ? '' : t('eAddr'); }
    if (k === 'trx') { var tw = document.getElementById('w_trx'); if (!tw || tw.hidden) return ''; if (coState.pay === 'bank') return $('fTrx').length >= 4 ? '' : t('eTrx'); return /^[A-Za-z0-9]{8,12}$/.test($('fTrx')) ? '' : t('eTrx'); }
    if (k === 'proof') { var pw = document.getElementById('w_proof'), pf = document.getElementById('fProof'); return !pw || pw.hidden || (pf && pf.files && pf.files[0]) ? '' : t('eProof'); }
    return '';
  }
  function check(k, quiet) { var m = valid(k), e = document.getElementById('e_' + k), w = document.getElementById('w_' + k); if (e) e.textContent = m; if (w) w.classList.toggle('bad', !!m); return !m; }
  window.fillSaved = function () { route(); toast('Saved address added'); };
  window.logoutCust = function () { if (window.__ownerOut) window.__ownerOut(S.slug); cust = {}; saveCust(); setTok(null); acct.owner = false; toast('Logged out'); route(); };
  // payment screenshot -> small JPEG in the private pay-proofs bucket (only the shop owner can open it)
  function uploadProof(file) {
    if (!file || !S.live) return Promise.resolve('');
    return new Promise(function (res) {
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var k = Math.min(1, 1400 / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(function (b) {
          var path = S.slug + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.jpg';
          fetch(SB_URL + '/storage/v1/object/pay-proofs/' + path, { method: 'POST', headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, 'Content-Type': 'image/jpeg' }, body: b })
            .then(function (r) { res(r.ok ? path : ''); }, function () { res(''); });
        }, 'image/jpeg', 0.8);
      };
      img.onerror = function () { res(''); };
      img.src = url;
    });
  }
  // ---------------- ORDER SHIELD (fake / duplicate / robot orders) ----------------
  // a device number made from this browser (kept on the phone), the time the form took, a hidden field only robots
  // fill; the shop's server decides: allow, SMS code, advance payment, or stop
  function shieldDevice() {
    var k = 'rose_dev', id = '';
    try { id = localStorage.getItem(k) || ''; if (!id) { id = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem(k, id); } } catch (e) {}
    var n = navigator, sc = screen || {}, txt = [n.userAgent, n.language, n.platform, n.hardwareConcurrency, n.deviceMemory, sc.width + 'x' + sc.height, sc.colorDepth, (Intl.DateTimeFormat().resolvedOptions() || {}).timeZone].join('|');
    try { var c = document.createElement('canvas'), x = c.getContext('2d'); x.textBaseline = 'top'; x.font = '14px Arial'; x.fillStyle = '#f60'; x.fillRect(1, 1, 60, 20); x.fillStyle = '#069'; x.fillText('ROSE ✓ ১২৩', 2, 2); txt += '|' + c.toDataURL().slice(-60); } catch (e) {}
    var h = 5381; for (var i = 0; i < txt.length; i++) h = ((h << 5) + h + txt.charCodeAt(i)) >>> 0;
    return 'd' + h.toString(36) + '-' + id.slice(0, 10);
  }
  // 🔒 Dec 19 2026 (owner OK): STRONG PHONE CHECK — a code made only from the phone itself (screen, chip, memory, graphics
  // card, time zone, drawing), nothing kept in the browser, so clearing data / Incognito / a new Gmail / another SIM give
  // the same code. The server uses it only together with the mobile network area (same model phones stay apart).
  function shieldHw() {
    try {
      var n = navigator, sc = screen || {}, gl = '', cv = '';
      try { var g = document.createElement('canvas').getContext('webgl'); var e = g && g.getExtension('WEBGL_debug_renderer_info'); gl = g ? (e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER)) : ''; } catch (e2) {}
      try { var c = document.createElement('canvas'), x = c.getContext('2d'); x.textBaseline = 'top'; x.font = '14px Arial'; x.fillStyle = '#f60'; x.fillRect(1, 1, 60, 20); x.fillStyle = '#069'; x.fillText('ROSE ✓ ১২৩', 2, 2); cv = c.toDataURL().slice(-80); } catch (e3) {}
      var t = [n.platform, n.hardwareConcurrency, n.deviceMemory, n.maxTouchPoints, Math.min(sc.width, sc.height) + 'x' + Math.max(sc.width, sc.height), sc.colorDepth, window.devicePixelRatio, (Intl.DateTimeFormat().resolvedOptions() || {}).timeZone, gl, cv].join('|');
      var h1 = 5381, h2 = 52711; for (var i = 0; i < t.length; i++) { var k = t.charCodeAt(i); h1 = ((h1 << 5) + h1 + k) >>> 0; h2 = ((h2 << 5) + h2 ^ k) >>> 0; }
      return h1.toString(36) + h2.toString(36);
    } catch (e) { return ''; }
  }
  function shieldTz() { try { return (Intl.DateTimeFormat().resolvedOptions() || {}).timeZone || ''; } catch (e) { return ''; } }
  function shieldCall(body) {
    return fetch(SB_URL + '/functions/v1/store-shield', { method: 'POST', headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) { return r.json(); });
  }
  function shieldNote(html, warn) { var m = document.getElementById('shieldMsg'); if (m) { m.innerHTML = html ? '<div class="note ' + (warn ? 'warn' : '') + '" style="margin:10px 0">' + html + '</div>' : ''; if (html) m.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }
  // SMS code popup: resolves with the pass, or '' when the buyer closes it
  function shieldOtp(check, end) {
    return new Promise(function (done) {
      var m = document.getElementById('otpM');
      if (!m) { m = document.createElement('div'); m.className = 'modal'; m.id = 'otpM'; document.body.appendChild(m); }
      m.hidden = false;
      m.innerHTML = '<div class="mbox"><button class="mx" id="otpX">✕</button><h3 style="margin:0 0 6px">📱 ' + (LANG === 'bn' ? 'মোবাইলে কোড পাঠানো হয়েছে' : 'Code sent to your phone') + '</h3>' +
        '<p class="small" style="margin:0 0 12px">' + (LANG === 'bn' ? 'শেষে ' + end + ' নম্বরে SMS গেছে। ৬ সংখ্যার কোডটি লিখুন।' : 'An SMS went to the number ending ' + end + '. Type the 6-digit code.') + '</p>' +
        '<input id="otpIn" inputmode="numeric" maxlength="6" autocomplete="one-time-code" style="width:100%;border:1.5px solid var(--line);border-radius:10px;padding:12px;font-size:22px;letter-spacing:8px;text-align:center">' +
        '<em class="err" id="otpE" style="display:block;min-height:18px"></em><button class="btn" id="otpOk" style="margin-top:6px">' + (LANG === 'bn' ? 'কনফার্ম' : 'Confirm') + '</button>' +
        '<button class="btn alt" id="otpRe" style="margin-top:8px">' + (LANG === 'bn' ? 'আবার কোড পাঠান' : 'Send the code again') + '</button></div>';
      var $ = function (x) { return document.getElementById(x); }, close = function (v) { m.hidden = true; done(v); };
      $('otpX').onclick = function () { close(''); };
      $('otpRe').onclick = function () { $('otpE').textContent = '…'; shieldCall({ action: 'otp_send', check: check }).then(function (r) { $('otpE').textContent = r.ok ? (LANG === 'bn' ? 'নতুন কোড গেছে' : 'New code sent') : (LANG === 'bn' ? 'আর কোড পাঠানো যাবে না, দোকানে কল করুন' : 'No more codes. Please call the shop.'); }); };
      $('otpOk').onclick = function () {
        var code = ($('otpIn').value || '').replace(/\D/g, '');
        if (code.length !== 6) { $('otpE').textContent = LANG === 'bn' ? '৬ সংখ্যার কোড লিখুন' : 'Type the 6-digit code'; return; }
        $('otpOk').disabled = true;
        shieldCall({ action: 'otp_verify', check: check, code: code }).then(function (r) {
          $('otpOk').disabled = false;
          if (r.ok) return close(r.pass);
          $('otpE').textContent = r.error === 'wrong' ? (LANG === 'bn' ? 'কোড মেলেনি' : 'Wrong code') : (LANG === 'bn' ? 'কোডের সময় শেষ, আবার পাঠান' : 'Code expired, send again');
        }, function () { $('otpOk').disabled = false; });
      };
      setTimeout(function () { var i = $('otpIn'); if (i) i.focus(); }, 200);
    });
  }
  // returns a pass for the order, or '' (the reason is shown on the page)
  function shieldCheck(O) {
    return shieldCall({ action: 'check', slug: S.slug, phone: O.phone, email: O.email, name: O.name, address: O.address, device: shieldDevice(), hw: shieldHw(), tz: shieldTz(),
      ms: window.__coStart ? Date.now() - window.__coStart : 0, trap: (document.getElementById('fWebsite') || {}).value || '', total: O.total, payment: O.pay,
      // Dec 8 2026 13:05 (owner): where the order came from, for the shop's CHECK A CUSTOMER (shop team only)
      visitor: VIS ? VIS.id : '', city: VIS ? VIS.city || '' : '', src: VIS ? VIS.src : '', ad: VIS ? !!VIS.ad : false, campaign: VIS ? VIS.camp || '' : '', screen: (screen && screen.width ? screen.width + 'x' + screen.height : '') })
      .then(function (r) {
        shieldNote('');
        if (r.action === 'allow') return r.pass || '';
        if (r.action === 'otp') return shieldOtp(r.check, r.phone_end || '');
        var msg = LANG === 'bn' ? r.message_bn : r.message_en;
        if (r.action === 'advance') {
          if (O.pay !== 'cod') return r.pass || '';
          shieldNote('💳 ' + esc(msg || '') + (r.advance ? ' <b>(' + tk(+r.advance) + ')</b>' : '') + '<br><small>' + (LANG === 'bn' ? 'নিচে bKash বা Nagad বেছে নিয়ে আবার Confirm চাপুন।' : 'Choose bKash or Nagad below and press Confirm again.') + '</small>', true);
          var pays = document.getElementById('pays'); if (pays) pays.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return '';
        }
        // Dec 8 2026 (owner): ADDRESS CHECK — ask for house/road number or a landmark, then Confirm again
        if (r.action === 'address') { shieldNote('📍 ' + esc(msg || ''), true); var fa = document.getElementById('fAddr'); if (fa) { fa.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(function () { fa.focus(); }, 350); } return ''; }
        if (r.action === 'block' || r.action === 'duplicate') { shieldNote('⛔ ' + esc(msg || ''), true); return ''; }
        shieldNote('⚠️ ' + (LANG === 'bn' ? 'একটু সমস্যা হয়েছে, আবার Confirm চাপুন।' : 'Something went wrong. Please press Confirm again.'), true);
        return '';
      }, function () { shieldNote('⚠️ ' + (LANG === 'bn' ? 'ইন্টারনেট সমস্যা, আবার Confirm চাপুন।' : 'Network problem. Please press Confirm again.'), true); return ''; });
  }
  // Dec 3 2026 5:08 PM (owner): INCOMPLETE ORDERS — when a valid mobile is typed at checkout, the shop keeps it (with
  // the cart) so it can call if the customer leaves without Confirm; an order from that phone removes it (database)
  var draftT = 0;
  document.addEventListener('input', function (e) {
    var id = e.target && e.target.id;
    if (!S.live || !/^(fPhone|fName|fAddr|fEmail)$/.test(id || '')) return;
    clearTimeout(draftT);
    draftT = setTimeout(function () {
      var g = function (x) { var el = document.getElementById(x); return el ? el.value.trim() : ''; };
      var ph = g('fPhone').replace(/\D/g, '');
      if (!/^01[3-9]\d{8}$/.test(ph) || !st.cart.length) return;
      var di = BD[+g('fDiv')], d = di && di[2] && di[2][+g('fDist')];
      var body = { p_slug: S.slug, p_phone: ph, p_name: g('fName'), p_district: d ? d[0] : '', p_address: g('fAddr'),
        p_items: st.cart.map(function (c) { var p = P[c.id]; return { name: p.name, opt: c.opt || '', q: c.q, price: upr(c) }; }),
        p_total: st.cart.reduce(function (a, c) { return a + upr(c) * c.q; }, 0) };
      // Dec 21 2026 (owner): also the typed e-mail; a logged-in customer's sign-in lets the shop see the login Gmail
      // (the server reads it from the sign-in itself). If anything fails it is saved the old way.
      var plain = function () { return sb('rpc/save_checkout_draft', body).catch(function () {}); };
      freshTok().then(function (at) {
        return sb('rpc/save_checkout_draft', Object.assign({ p_email: g('fEmail') }, body), at || undefined)
          .catch(function () { return at ? sb('rpc/save_checkout_draft', Object.assign({ p_email: g('fEmail') }, body)).catch(plain) : plain(); });
      }, plain);
    }, 1500);
  }, true);
  window.placeOrder = function () {
    if (window.__placing) return; // Dec 8 2026 (owner): a second tap while the order is going does nothing
    var keys = ['name', 'phone', 'addr', 'div', 'dist', 'upz', 'email', 'trx', 'proof'], bad = keys.filter(function (k) { return !check(k); });
    if (bad.length) { var w = document.getElementById('w_' + bad[0]); if (w) { w.scrollIntoView({ behavior: 'smooth', block: 'center' }); var i = w.querySelector('input,select,textarea'); if (i) setTimeout(function () { i.focus(); }, 300); } toast(LANG === 'bn' ? 'লাল দাগ দেওয়া ঘরগুলো ঠিক করুন' : 'Please fix the fields in red'); return; }
    var v = function (x) { return document.getElementById(x).value.trim(); };
    var di = v('fDiv') !== '' ? BD[+v('fDiv')] : null, d = di && v('fDist') !== '' ? di[2][+v('fDist')] : null, u = v('fUpz') === '__other' ? v('fUpzT') : v('fUpz');
    if (!d) coState.zone = /dhaka|ঢাকা/i.test(v('fAddr')) ? 'inside' : 'outside';
    var sub = st.cart.reduce(function (a, c) { return a + upr(c) * c.q; }, 0), W = cartKg(), del = delFor(coState.zone, W);
    var O = { no: 0, date: new Date().toISOString(), name: v('fName').replace(/\s+/g, ' '), phone: v('fPhone'), email: v('fEmail'), division: di ? di[0] : '', district: d ? d[0] : '', upazila: u || '', address: v('fAddr'), zone: coState.zone, pay: coState.pay, trx: /bkash|nagad|rocket|bank/.test(coState.pay) ? v('fTrx') : '',
      items: st.cart.map(function (c) { var p = P[c.id]; return { name: p.name, opt: c.opt, q: c.q, price: upr(c), old: Math.max(p.old || p.price, p.price) + optX(p, c.opt), img: p.img, kg: itemKg(c.id, c.opt) }; }), sub: sub, del: del, disc: coState.disc || 0, coupon: coState.coupon || '', total: sub + del - (coState.disc || 0), kg: W, status: 'new' };
    if (document.getElementById('fSave').checked) { cust.name = O.name; cust.phone = O.phone; cust.division = O.division; cust.district = O.district; cust.upazila = O.upazila; cust.address = O.address; if (O.email && !cust.email) cust.emailTyped = O.email; saveCust(); }
    var finish = function () { window.__placing = false; var all = myOrders(); all.unshift(O); try { localStorage.setItem(OKEY, JSON.stringify(all.slice(0, 30))); } catch (e) {} st.cart = []; save(); location.hash = '#/invoice/' + O.no; };
    if (!S.live) { O.no = 1025 + myOrders().length; return finish(); }
    var b = document.getElementById('placeBtn'), b2 = document.getElementById('placeBtn2');
    window.__placing = true;
    [b, b2].forEach(function (x) { if (x) { x.disabled = true; x.innerHTML = '<span class="tap-spin"></span>' + (LANG === 'bn' ? 'অর্ডার হচ্ছে…' : 'Placing order…'); } });
    var pf = document.getElementById('fProof'), file = /bkash|nagad|rocket/.test(O.pay) && pf && pf.files ? pf.files[0] : null;
    var pass = '';
    shieldCheck(O).then(function (ps) {
      pass = ps;
      if (!pass) { var e = new Error(''); e.quiet = true; throw e; }
      return uploadProof(file);
    }).then(function (path) { return sb('rpc/place_store_order_v5', {
      p_slug: S.slug, p_name: O.name, p_phone: O.phone, p_email: O.email, p_division: O.division, p_district: O.district, p_upazila: O.upazila, p_address: O.address,
      p_items: st.cart.map(function (c) { return { id: P[c.id].uuid, q: c.q, opt: c.opt }; }), p_payment: O.pay, p_trx: O.trx, p_note: O.pay === 'bank' ? 'Bank ref: ' + O.trx : '', p_proof: path || '', p_coupon: coState.coupon || '', p_pass: pass,
    }); }).then(function (r) { O.no = r.order_no; if (window.__roseLinkOrder) window.__roseLinkOrder(r.order_no, O.phone); /* 🔒 Dec 18 2026: INBOX knows this order came from this phone */ O.payState = r.payment_status || ''; if (r.discount) O.disc = +r.discount; if (r.total) { O.total = +r.total; O.del = r.delivery != null ? +r.delivery : O.total - O.sub + (O.disc || 0); } if (r.weight_kg != null) O.kg = +r.weight_kg; if (/^ROSE-/.test(O.coupon || '')) { try { localStorage.removeItem('rose_cp_' + (S.slug || id)); } catch (e) {} } track('Purchase', { value: O.total, order: String(O.no), items: st.cart.map(function (c) { return { id: c.id, name: P[c.id].name, price: upr(c), q: c.q }; }) }); finish(); })
      .catch(function (e) { window.__placing = false; [b, b2].forEach(function (x) { if (x) { x.disabled = false; x.textContent = t('confirm'); } }); if (!e.quiet) toast(e.message); });
  };

  // ---------------- payment check after the order (ROSE matches the money SMS) ----------------
  window.pollPay = function (O, n) {
    var el = document.getElementById('paySt'); if (!el) return;
    sb('rpc/track_store_order', { p_slug: S.slug, p_no: O.no, p_phone: O.phone }).then(function (r) {
      var e = document.getElementById('paySt'); if (!e || !r || !r.ok) return;
      if (r.payment_status === 'paid' || r.payment_status === 'partial') {
        O.payState = r.payment_status; var all = myOrders(); all.forEach(function (x) { if (x.no === O.no) { x.payState = r.payment_status; x.status = r.status; } }); try { localStorage.setItem(OKEY, JSON.stringify(all)); } catch (er) {}
        e.innerHTML = r.payment_status === 'paid' ? '✅ ' + t('payOk') : '⚠️ ' + t('payPart') + ': ' + tk(r.paid_amount);
        return;
      }
      if (n < 18) setTimeout(function () { pollPay(O, n + 1); }, 10000); else e.innerHTML = '⏳ ' + t('payWait');
    }, function () {});
  };

  // ---------------- invoice ----------------
  function printStore() {
    return { name: S.name, name_bn: S.nameBn, logo: S.logo, logo_url: S.logoUrl, slug: S.live ? S.slug : id,
      whatsapp: S.live ? (S.whatsapp || S.phone) : '01XXXXXXXXX', phone: S.live ? S.phone : '01XXXXXXXXX', phone2: S.phone2, email: S.live ? S.email : 'hello@' + id + '.myrosebd.com', email2: S.email2,
      address: S.live ? S.address : 'House 12, Road 5, Dhaka (demo address)', pay_numbers: S.live ? S.payNumbers : { bkash: '01XXXXXXXXX' }, custom_domain: S.live ? '' : '' };
  }
  function printOrder(O) {
    return { order_no: O.no, customer_name: O.name, phone: O.phone, email: O.email, address: O.address, upazila: O.upazila, district: O.district, division: O.division,
      items: O.items, subtotal: O.sub, delivery: O.del, discount: O.disc || 0, coupon: O.coupon || '', total: O.total, area: O.zone, status: O.status || 'new', courier: O.courier, tracking: O.tracking,
      payment_method: O.pay, trx_id: O.trx, created_at: O.date, weight_kg: O.kg || 0 };
  }
  function invoice(no) {
    var O = myOrders().filter(function (o) { return String(o.no) === String(no); })[0];
    if (!O) return '<div class="panel" style="text-align:center;padding:36px">🧾<h3>Invoice not found on this phone</h3><a class="btn" style="width:auto;display:inline-flex;padding:10px 18px" href="#/">' + t('keepShop') + '</a></div>';
    if (!document.getElementById('printCss')) { var pc = document.createElement('style'); pc.id = 'printCss'; pc.textContent = window.ROSE_PRINT.PRINT_CSS + '@media print{.ivc{width:auto!important;border:0}}'; document.head.appendChild(pc); }
    var payBox = O.trx && /bkash|nagad|rocket/.test(O.pay) ? '<div class="note noprint" id="paySt" style="margin:0 0 10px">' + (O.payState === 'paid' ? '✅ ' + t('payOk') : '⏳ ' + t('payCheck')) + '</div>' : '';
    if (payBox && S.live && O.payState !== 'paid') setTimeout(function () { pollPay(O, 0); }, 4000);
    return '<div class="okmsg noprint"><span>✓</span><div><b>' + t('thanks') + '</b><small>' + t('willCall') + '</small></div></div>' + payBox +
      '<div id="invoice" style="overflow-x:auto"><div style="margin:0 auto;width:max-content;max-width:100%">' + window.ROSE_PRINT.invoiceHTML(printOrder(O), { inv: 'a4', photos: true }, printStore()).replace('style="width:210mm;', 'style="width:min(210mm,100%);').replace('class="ivc', 'class="ivc fluid') + '</div></div>' +
      '<div class="invb noprint"><button class="btn" onclick="window.print()">⬇️ ' + t('download') + '</button><a class="btn alt" href="#/account">📦 ' + t('myOrders') + '</a><a class="btn alt" href="#/">🏠 ' + t('keepShop') + '</a></div>';
  }

  // ---------------- account + login ----------------
  // ---------------- offers ----------------
  var ofTab = 'all';
  window.ofTab = function (k) { ofTab = k; route(); };
  function offersPage() {
    var all = P.filter(function (p) { return off(p) > 0 || p.of; }).sort(function (a, b) { return off(b) - off(a); });
    var isCombo = function (p) { return /combo|bundle|pack|set\b|কম্বো|প্যাক/i.test(p.name); };
    var pick = ofTab === 'flash' ? all.filter(function (p) { return off(p) >= 30; }) : ofTab === 'discount' ? all.filter(function (p) { return off(p) < 30; }) : ofTab === 'combo' ? P.filter(isCombo) : all;
    var max = all.length ? off(all[0]) : 0;
    var tabs = [['all', t('allOffers')], ['flash', '⚡ ' + t('flash')], ['discount', t('discount')], ['combo', t('combo')]];
    var OB = S.offerBanners || [];
    var obHtml = OB.length ? '<div class="obs">' + OB.map(function (b) {
      var q = b.link ? P.filter(function (p) { return p.uuid === b.link; })[0] : null;
      return '<a class="ob"' + (q ? ' href="#/p/' + q.id + '"' : '') + '><img src="' + esc(b.img) + '" alt="' + esc(b.title || S.name) + '" loading="lazy">' + (b.title ? '<span>' + esc(b.title) + '</span>' : '') + '</a>';
    }).join('') + '</div>' : '';
    return (obHtml || '<div class="ofb"><span class="tag">' + t('bigSale').replace(' ', '<br>') + '</span><div style="flex:1"><small style="opacity:.9">' + t('upTo') + '</small><b>' + (max ? max + '% OFF' : t('offers')) + '</b><small style="opacity:.9">' + esc(S.name) + '</small></div><span style="font-size:42px">📣</span></div>') +
      '<div class="ofchips">' + tabs.map(function (x) { return '<button class="' + (ofTab === x[0] ? 'on' : '') + '" onclick="ofTab(\'' + x[0] + '\')">' + x[1] + '</button>'; }).join('') + '</div>' +
      (pick.length ? '<div class="ofg">' + pick.map(function (p) {
        return '<a class="ofc" href="#/p/' + p.id + '"><div class="im">' + pic(p) + '</div>' + (off(p) ? '<span class="bd">' + (off(p) >= 30 ? '🔥 ' : '') + off(p) + '% OFF</span>' : '') +
          '<span style="font-size:13px;font-weight:600;line-height:1.25;height:2.5em;overflow:hidden">' + esc(p.name) + '</span>' + (off(p) ? '<s>' + tk(p.old) + '</s>' : '') + '<b class="p">' + tk(p.price) + '</b><span class="sn">' + t('shopNow') + ' →</span></a>';
      }).join('') + '</div>' : '<div class="panel" style="text-align:center;padding:30px">🏷️<p>' + t('noOffer') + '</p></div>');
  }
  // ---------------- wishlist ----------------
  window.wishClear = function () { st.wish = []; save(); route(); };
  function wishPage() {
    var w = P.filter(function (p) { return st.wish.indexOf(p.id) >= 0; });
    var head = '<div class="head"><h3>❤️ ' + t('myWish') + '</h3>' + (w.length ? '<button class="btn alt" style="width:auto;padding:6px 12px" onclick="wishClear()">' + IC.trash + ' ' + t('clearAll') + '</button>' : '') + '</div>';
    if (!w.length) return head + '<div class="panel" style="text-align:center;padding:40px">🤍<p>' + t('wishEmpty') + '</p><a class="btn" style="width:auto;display:inline-flex;padding:10px 18px" href="#/offers">' + t('offers') + '</a></div>';
    return head + '<div class="note1">❤️ ' + t('wishNote') + '</div>' + w.map(function (p) {
      return '<div class="wl"><a class="im" href="#/p/' + p.id + '">' + pic(p) + '</a><div style="flex:1;min-width:0"><a href="#/p/' + p.id + '" style="font-weight:700;display:block">' + esc(p.name) + '</a>' +
        '<div><b style="color:#dc2626;font-size:17px">' + tk(p.price) + '</b> ' + (off(p) ? '<s style="color:var(--mute);font-size:12px">' + tk(p.old) + '</s> <span class="bd">' + off(p) + '% OFF</span>' : '') + '</div>' +
        '<button class="btn" style="width:auto;padding:7px 14px;margin-top:6px" onclick="__rose.add(' + p.id + ')">' + IC.cart + t('addCart') + '</button></div>' +
        '<button class="x" aria-label="Remove" onclick="__rose.wish(' + p.id + ');route()">' + IC.heart + '</button></div>';
    }).join('');
  }
  // ---------------- account ----------------
  var STN = { new: ['Pending', 'অপেক্ষায়'], confirmed: ['Confirmed', 'কনফার্মড'], packed: ['Ready to ship', 'প্যাক হয়েছে'], shipped: ['Shipped', 'পাঠানো হয়েছে'], delivered: ['Delivered', 'ডেলিভারি হয়েছে'], cancelled: ['Cancelled', 'বাতিল'], returned: ['Returned', 'ফেরত'] };
  var stn = function (k) { return (STN[k || 'new'] || STN.new)[LANG === 'bn' ? 1 : 0]; };
  function orderRows(list) {
    return list.length ? list.map(function (o) { return '<a class="row" href="#/invoice/' + o.no + '"><span class="e">' + (o.items[0] && o.items[0].img ? '<img src="' + esc(o.items[0].img) + '" alt="" style="width:40px;height:40px;object-fit:cover;border-radius:8px">' : '📦') + '</span><div style="flex:1"><b>#' + o.no + ' · ' + tk(o.total) + '</b><div style="font-size:12px;color:#64748b">' + new Date(o.date).toLocaleDateString('en-GB') + ' · ' + stn(o.status) + '</div></div><span style="color:var(--c);font-weight:700">' + t('invoice') + ' ›</span></a>'; }).join('') : '<p class="small">No orders yet.</p>';
  }
  window.editProfile = function () {
    var m = document.getElementById('authM');
    m.innerHTML = '<div class="mbox"><button class="mx" onclick="closeAuth()">✕</button><h3 style="margin-top:0">' + t('editProfile') + '</h3>' +
      '<div class="field"><span>' + t('fullName') + '</span><input id="pName" value="' + esc(cust.name || '') + '"></div><div class="field"><span>' + t('mobile') + '</span><input id="pPhone" inputmode="numeric" maxlength="11" value="' + esc(cust.phone || '') + '"></div>' +
      '<div class="field"><span>' + t('address') + '</span><textarea id="pAddr" rows="2">' + esc(cust.address || '') + '</textarea></div><button class="btn" onclick="saveProfile()">Save</button></div>';
    m.hidden = false;
  };
  window.saveProfile = function () {
    var v = function (x) { return document.getElementById(x).value.trim(); };
    if (v('pPhone') && !/^01[3-9]\d{8}$/.test(v('pPhone'))) return toast(t('ePhone'));
    cust.name = v('pName'); cust.phone = v('pPhone'); cust.address = v('pAddr'); saveCust(); closeAuth(); toast('Saved'); route();
  };
  window.shareStore = function () {
    var u = location.origin + location.pathname + (S.live ? '' : location.search);
    if (navigator.share) navigator.share({ title: S.name, text: S.tagline, url: u }).catch(function () {});
    else { try { navigator.clipboard.writeText(u); toast('Link copied'); } catch (e) { toast(u); } }
  };
  window.trackNow = function () {
    var no = document.getElementById('tNo').value.replace(/\D/g, ''), ph = document.getElementById('tPh').value.replace(/\D/g, ''), out = document.getElementById('tOut');
    var show = function (r) {
      if (!r || !r.ok) { out.innerHTML = '<p style="color:#dc2626">' + t('notFound') + '</p>'; return; }
      var steps = ['new', 'confirmed', 'packed', 'shipped', 'delivered'], at = steps.indexOf(r.status);
      out.innerHTML = (r.status === 'cancelled' || r.status === 'returned' ? '<p><b>' + stn(r.status) + '</b></p>' : '<div class="stp2">' + steps.map(function (k, i) { return '<div class="' + (i <= at ? 'on' : '') + '"><b>' + (i + 1) + '</b>' + stn(k) + '</div>'; }).join('') + '</div>') +
        (r.tracking ? '<p>🚚 ' + esc(r.courier || '') + ' · <b>' + esc(r.tracking) + '</b></p>' : '') + (r.total ? '<p>' + t('total') + ': <b>' + tk(+r.total) + '</b></p>' : '');
    };
    if (!no || !/^01\d{9}$/.test(ph)) { out.innerHTML = '<p style="color:#dc2626">' + t('notFound') + '</p>'; return; }
    if (!S.live) { var lo = myOrders().filter(function (o) { return String(o.no) === no && o.phone === ph; })[0]; return show(lo ? { ok: true, status: lo.status || 'new', total: lo.total } : null); }
    sb('rpc/track_store_order', { p_slug: S.slug, p_no: +no, p_phone: ph }).then(show).catch(function () { show(null); });
  };
  // ---------------- My reviews (live): products from the customer's own orders, write a review, see its state ----------------
  var MYREV = [];
  function loadMyRev() {
    var box = document.getElementById('myRev'); if (!box) return;
    var ords = myOrders().filter(function (o) { return o.no && o.phone; }).slice(0, 30).map(function (o) { return { no: o.no, phone: o.phone }; });
    if (!ords.length) { box.innerHTML = '<p class="small">After your first order, the products you bought show here to review.</p>'; return; }
    sb('rpc/my_store_reviews', { p_slug: S.slug, p_orders: ords }).then(function (rows) { MYREV = rows || []; drawMyRev(); }, function (e) { box.innerHTML = '<p class="small">' + esc(e.message || 'Could not load. Try again.') + '</p>'; });
  }
  function revThumb(x) { var p = P.filter(function (q) { return q.uuid === x.product; })[0], im = x.img ? fullImg(x.img, 200) : (p && p.img); return '<span class="e" style="width:46px;height:46px;border-radius:10px;overflow:hidden;display:grid;place-items:center;background:#f1f5f9;flex:0 0 46px">' + (im ? '<img src="' + esc(im) + '" alt="" style="width:100%;height:100%;object-fit:cover">' : (p ? p.e : '📦')) + '</span>'; }
  function drawMyRev() {
    var box = document.getElementById('myRev'); if (!box) return;
    var todo = MYREV.filter(function (x) { return !x.review; }), done = MYREV.filter(function (x) { return x.review; });
    var h = (window.__roseRw ? window.__roseRw.reviewHint(S, LANG) : '') + '<p style="font-weight:700;font-size:12px;letter-spacing:.06em;color:var(--c);margin:4px 0 8px">WAITING FOR YOUR REVIEW</p>' + (todo.length ? todo.map(function (x, i) {
      return '<div class="row" style="flex-wrap:wrap;align-items:center;gap:10px">' + revThumb(x) + '<div style="flex:1;min-width:0"><b>' + esc(x.name) + '</b><div style="font-size:12px;color:#64748b">Order #' + x.no + '</div></div><button class="btn alt" style="width:auto;padding:8px 12px" onclick="openMyRev(' + i + ')">★ ' + t('writeRev') + '</button><div id="mrf' + i + '" style="flex-basis:100%"></div></div>';
    }).join('') : '<p class="small">Nothing to review right now.</p>');
    h += '<p style="font-weight:700;font-size:12px;letter-spacing:.06em;color:var(--c);margin:16px 0 8px">YOUR REVIEWS</p>' + (done.length ? done.map(function (x) {
      var r = x.review, badge = r.approved ? '<span style="background:#dcfce7;color:#166534;font-size:11px;padding:2px 8px;border-radius:6px">Shown on shop</span>' : '<span style="background:#fef3c7;color:#92400e;font-size:11px;padding:2px 8px;border-radius:6px">Waiting for shop</span>';
      return '<div class="row" style="align-items:flex-start;gap:10px">' + revThumb(x) + '<div style="flex:1;min-width:0"><div style="display:flex;justify-content:space-between;gap:8px"><b>' + esc(x.name) + '</b>' + badge + '</div>' + stars(r.stars) + '<p style="margin:2px 0 0;font-size:13px;color:#475569">' + esc(r.body) + '</p>' + (r.reply ? '<p style="margin:6px 0 0;font-size:12.5px;background:#f1f5f9;padding:6px 8px;border-radius:8px"><b>Shop reply:</b> ' + esc(r.reply) + '</p>' : '') + '</div></div>';
    }).join('') : '<p class="small">No reviews yet.</p>');
    box.innerHTML = h;
  }
  window.openMyRev = function (i) {
    var x = MYREV.filter(function (y) { return !y.review; })[i], f = document.getElementById('mrf' + i); if (!x || !f) return;
    if (f.innerHTML) { f.innerHTML = ''; return; }
    f.innerHTML = '<div class="rstar" id="mrs' + i + '">' + [1, 2, 3, 4, 5].map(function (n) { return '<button data-n="' + n + '" class="on">★</button>'; }).join('') + '</div><div class="field"><span>' + t('fullName') + '</span><input id="mrn' + i + '" value="' + esc(cust.name || '') + '"></div><div class="field"><span>Your review</span><textarea id="mrt' + i + '" rows="3" placeholder="How was the product and delivery?"></textarea></div><button class="btn" id="mrb' + i + '">Post review</button><p class="small">Your review shows on the shop after the shop checks it.</p>';
    var rs = 5;
    document.getElementById('mrs' + i).onclick = function (e) { var b = e.target.closest('button'); if (!b) return; rs = +b.dataset.n; [].forEach.call(this.children, function (c) { c.classList.toggle('on', +c.dataset.n <= rs); }); };
    document.getElementById('mrb' + i).onclick = function () {
      var n = document.getElementById('mrn' + i).value.trim(), tx = document.getElementById('mrt' + i).value.trim(), btn = this;
      if (n.length < 2 || tx.length < 5) return toast('Write your name and at least a short sentence');
      var o = myOrders().filter(function (q) { return String(q.no) === String(x.no); })[0]; if (!o) return;
      btn.disabled = true;
      sb('rpc/add_store_review_order', { p_slug: S.slug, p_product: x.product, p_order_no: +x.no, p_phone: o.phone, p_name: n, p_stars: rs, p_text: tx })
        .then(function (r) { if (!(window.__roseRw && window.__roseRw.afterReview(r, LANG, toast))) toast('Thanks! Your review shows after the shop checks it.'); x.review = { stars: rs, body: tx, approved: false, reply: '' }; if (!cust.name) { cust.name = n; saveCust(); } drawMyRev(); })
        .catch(function (e) { toast(e.message); btn.disabled = false; });
    };
  };
  function accSub(k) {
    if (k === 'settings') return accSettings();
    if (/^signin/.test(k)) return cust.email ? account() : signinPage();
    if (k === 'policies') return policiesPage();
    if (/^trk\//.test(k)) return trackPage(k.slice(4));
    var fq = (k.match(/^orders\?f=(\w+)/) || [])[1]; if (fq) k = 'orders';
    var list = myOrders(), back = '<a class="crumb" href="#/account" style="display:block">‹ ' + t('account') + '</a>';
    if (k === 'support' && window.__accSupport) return back + window.__accSupport({ S: S, esc: esc, LANG: LANG });
    if (k === 'returns' || fq === 'ret') { if (!cust.email) return signinPage(); if (S.live) fillRet(); return back + '<div class="panel"><h3 style="margin-top:0">↩️ ' + t('myReturns') + '</h3><div data-retall><p class="small">' + (S.live ? 'Loading…' : (LANG === 'bn' ? 'পণ্য হাতে পাওয়ার পর এখান থেকে ফেরত চাওয়া যায়।' : 'After a delivery the customer asks for a return here.')) + '</p></div>' + '<p class="small">' + esc(PAGES.return[1]) + '</p>' + (S.whatsapp || S.phone ? '<a class="btn" href="https://wa.me/88' + esc(S.whatsapp || S.phone) + '" target="_blank" rel="noopener">WhatsApp</a>' : '') + '</div>'; }
    if (k === 'orders') { var fl = fq ? list.filter(function (o) { return bucket(o) === fq; }) : list; return back + '<div class="panel"><h3 style="margin-top:0">📦 ' + (fq ? bl(fq) : t('allOrders')) + '</h3>' + (fl.length ? fl.map(function (o) { return '<a class="row" href="#/account/trk/' + o.no + '"><span class="e">' + (o.items[0] && o.items[0].img ? '<img src="' + esc(o.items[0].img) + '" alt="" style="width:40px;height:40px;object-fit:cover">' : '📦') + '</span><div style="flex:1"><b>#' + o.no + ' · ' + tk(o.total) + '</b><div style="font-size:12px;color:#64748b">' + new Date(o.date).toLocaleDateString('en-GB') + ' · ' + stn(o.status) + '</div></div><span style="color:var(--c);font-weight:700">' + t('trackOrder') + ' ›</span></a>'; }).join('') : '<p class="small">No orders here.</p>') + '</div>'; }
    if (k === 'track' && list[0]) return trackPage(list[0].no);
    if (k === 'track') return back + '<div class="panel" style="max-width:520px;margin:0 auto"><h3 style="margin-top:0">🚚 ' + t('trackOrder') + '</h3><div class="field"><span>' + t('orderNo') + '</span><input id="tNo" inputmode="numeric" value="' + (list[0] ? list[0].no : '') + '"></div><div class="field"><span>' + t('mobile') + '</span><input id="tPh" inputmode="numeric" maxlength="11" value="' + esc(cust.phone || (list[0] && list[0].phone) || '') + '"></div><button class="btn" onclick="trackNow()">' + t('check') + '</button><div id="tOut" style="margin-top:10px"></div></div>';
    if (k === 'reviews' && S.live) { setTimeout(loadMyRev, 0); return back + '<div class="panel"><h3 style="margin-top:0">⭐ ' + t('myReviews') + '</h3><div id="myRev"><p class="small">Loading…</p></div></div>'; }
    if (k === 'reviews') { var mine = []; Object.keys(st.rev || {}).forEach(function (pid) { (st.rev[pid] || []).forEach(function (x) { if (P[+pid]) mine.push('<a class="row" href="#/p/' + pid + '"><span class="e">⭐</span><div style="flex:1"><b>' + esc(P[+pid].name) + '</b><div style="font-size:12px;color:#64748b">' + '★'.repeat(x.s) + ' · ' + esc(x.t) + '</div></div></a>'); }); }); return back + '<div class="panel"><h3 style="margin-top:0">⭐ ' + t('myReviews') + '</h3>' + (mine.join('') || '<p class="small">No reviews yet.</p>') + '</div>'; }
    var rwBox = k === 'coupons' && window.__roseRw ? window.__roseRw.accountBox(S, LANG, list, sb) : ''; // Dec 12 2026: reward coupons + my refer link (rewards.js)
    if (k === 'coupons' && CPN.length) return back + rwBox + '<div class="panel"><h3 style="margin-top:0">🎟️ ' + t('myCoupons') + '</h3>' + CPN.map(function (c) { var n = c.products && c.products.length ? P.filter(function (x) { return c.products.indexOf(x.uuid) >= 0; }).map(function (x) { return x.name; }) : []; return '<div class="cpbox" style="margin:8px 0"><span style="font-size:20px">🏷️</span><div style="flex:1;min-width:0"><b>' + esc(c.code) + '</b><small>' + cpOff(c) + (LANG === 'bn' ? ' ছাড়' : ' off') + ' · ' + (n.length ? esc(n.slice(0, 3).join(', ')) + (n.length > 3 ? ' +' + (n.length - 3) : '') : (LANG === 'bn' ? 'সব পণ্যে' : 'all products')) + (c.min > 0 ? ' · min ' + tk(+c.min) : '') + (c.ends ? ' · ' + (LANG === 'bn' ? 'শেষ ' : 'until ') + new Date(c.ends).toLocaleDateString('en-GB') : '') + '</small></div><button class="btn" style="width:auto;padding:8px 14px;background:#16a34a" onclick="__roseCp.cpCopy(\'' + esc(c.code) + '\',this)">' + (LANG === 'bn' ? 'কপি' : 'COPY') + '</button></div>'; }).join('') + '</div>';
    if (k === 'coupons') return back + rwBox + '<div class="panel" style="text-align:center"><h3 style="margin-top:0">🎟️ ' + t('myCoupons') + '</h3><p class="small">No coupons yet. See today\'s offers.</p><a class="btn" style="width:auto;display:inline-flex;padding:10px 18px" href="#/offers">' + t('offers') + '</a></div>';
    if (k === 'address') return back + '<div class="panel"><h3 style="margin-top:0">📍 ' + t('addresses') + '</h3><p>' + (cust.address ? esc([cust.address, cust.upazila, cust.district, cust.division].filter(Boolean).join(', ')) + '<br>📞 ' + esc(cust.phone || '') : 'Your address is saved after your first order.') + '</p><button class="btn alt" onclick="editProfile()">' + t('editProfile') + '</button></div>';
    var ph = S.live ? (S.whatsapp || S.phone || '') : '';
    return back + '<div class="panel"><h3 style="margin-top:0">🎧 ' + t('help') + '</h3>' + (ph ? '<a class="row" href="https://wa.me/88' + esc(ph) + '" target="_blank" rel="noopener"><span class="e">💬</span><b>WhatsApp ' + esc(ph) + '</b></a><a class="row" href="tel:' + esc(ph) + '"><span class="e">📞</span><b>' + esc(ph) + '</b></a>' : '') + (S.live && S.email ? '<a class="row" href="mailto:' + esc(S.email) + '"><span class="e">✉️</span><b>' + esc(S.email) + '</b></a>' : '') + '<p class="small">Or use the live chat at the bottom right.</p></div>';
  }
  // LOCKED (owner OK, Dec 2 2026 17:21): new ACCOUNT like AliExpress — Gmail photo + name, language / ⚙️ / 🔔 on top;
  // guests see the shop's biggest discount and Sign in / Register; My orders (To pay · To ship · Shipped · To review ·
  // Returns) with counts; live tracking of the latest order (no order number needed); shortcut icons; new products.
  // ⚙️ SETTINGS, Sign in / Register (Google, or name + mobile + Gmail + password in one page) and order tracking pages.
  var ACC_IC = { pay: '💳', ship: '📦', shipped: '🚚', review: '⭐', ret: '↩️' };
  function bucket(o) {
    var s = o.status || 'new';
    if (s === 'cancelled') return 'x';
    if (s === 'returned') return 'ret';
    if (s === 'delivered') return o.review ? 'done' : 'review';
    if (s === 'shipped') return 'shipped';
    if (s === 'new' && o.pay && o.pay !== 'cod' && o.payState !== 'paid' && o.payState !== 'verified') return 'pay';
    return 'ship';
  }
  var BL = { pay: ['To pay', 'টাকা বাকি'], ship: ['To ship', 'পাঠানো বাকি'], shipped: ['Shipped', 'পথে'], review: ['To review', 'রিভিউ দিন'], ret: ['Returns', 'ফেরত'] };
  var bl = function (k) { return BL[k][LANG === 'bn' ? 1 : 0]; };
  var STEPS = [['Ordered', 'অর্ডার'], ['Confirmed', 'কনফার্ম'], ['Courier picked up', 'কুরিয়ার নিল'], ['On the way', 'পথে'], ['Delivered', 'পৌঁছেছে']];
  function stepOf(o) { var s = o.status || 'new'; return s === 'delivered' ? 4 : s === 'shipped' ? 3 : (s === 'confirmed' || s === 'packed') ? 1 : 0; }
  function stepBar(o) {
    var k = stepOf(o), w = [0, 20, 40, 60, 80][k];
    return '<div class="stb"><i style="width:' + w + '%"></i>' + STEPS.map(function (x, i) { return '<div class="' + (i < k || k === 4 ? 'd' : i === k ? 'c' : '') + '"><span>' + (i < k || k === 4 ? '✓' : i === k ? (k === 3 ? '🚚' : '•') : '') + '</span>' + x[LANG === 'bn' ? 1 : 0] + '</div>'; }).join('') + '</div>';
  }
  function trackUrl(o) { var c = String(o.courier || '').toLowerCase(); if (!o.tracking) return ''; if (/steadfast/.test(c)) return 'https://steadfast.com.bd/t/' + encodeURIComponent(o.tracking); if (/pathao/.test(c)) return 'https://merchant.pathao.com/tracking?consignment_id=' + encodeURIComponent(o.tracking); if (/redx/.test(c)) return 'https://redx.com.bd/track-parcel/?trackingId=' + encodeURIComponent(o.tracking); return ''; }
  function bestOff() { return P.reduce(function (m, p) { return Math.max(m, off(p) || 0); }, 0); }
  var maskMail = function (e) { return String(e || '').replace(/^(.{5})[^@]*(@.*)$/, '$1•••$2'); };
  function accTop(logged, nm) {
    var icons = '<div class="aico"><button class="flagb" onclick="document.getElementById(\'langBtn\').click()">' + (LANG === 'bn' ? 'বাং' : 'EN') + ' ⇄</button><a href="#/account/settings" aria-label="Settings">⚙️</a><a href="#/account/orders" aria-label="Notifications" class="bellb">🔔' + (myOrders().filter(function (o) { return bucket(o) === 'shipped'; }).length ? '<i>' + myOrders().filter(function (o) { return bucket(o) === 'shipped'; }).length + '</i>' : '') + '</a></div>';
    if (!logged) {
      var bo = bestOff();
      return '<div class="atop guest">' + icons + '<div class="gban2"><div><b>' + esc(S.name) + '</b><span>' + (LANG === 'bn' ? 'নতুন কাস্টমার অফার' : 'New shopper offer') + '</span>' + (bo ? '<p>' + (LANG === 'bn' ? 'এখন চলছে সর্বোচ্চ ' : 'Now up to ') + '<em>' + bo + '% OFF</em></p>' : '<p>' + (LANG === 'bn' ? 'লগইন করে অর্ডার দেখুন' : 'Sign in to see your orders') + '</p>') + '<a class="sib" href="#/account/signin">Sign in / Register</a></div><strong>%</strong></div></div>';
    }
    var wl = st.wish.length, rv = 0; Object.keys(st.rev || {}).forEach(function (k) { rv += (st.rev[k] || []).length; });
    return '<div class="atop">' + icons + '<div class="me2"><span class="av2">' + (cust.pic ? '<img src="' + esc(cust.pic) + '" alt="" referrerpolicy="no-referrer">' : esc(nm.charAt(0).toUpperCase())) + '</span><span><b>' + esc(nm) + '</b><small>' + esc(maskMail(cust.email)) + '</small></span></div>' +
      '<div class="ast"><a href="#/account/coupons"><b>' + (cust.coupons || 0) + '</b>' + (LANG === 'bn' ? 'কুপন' : 'Coupons') + '</a><a href="#/wishlist"><b>' + wl + '</b>' + (LANG === 'bn' ? 'পছন্দ' : 'Wishlist') + '</a><a href="#/account/reviews"><b>' + rv + '</b>' + (LANG === 'bn' ? 'রিভিউ' : 'Reviews') + '</a></div></div>';
  }
  var ownCtx = function () { return { S: S, logged: !!cust.email, owner: acct.owner, mail: cust.email }; }; // 🔒 Dec 25 2026 (ownerdoor.js)
  if (S.live && window.__ownerTip) addEventListener('hashchange', function () { setTimeout(function () { window.__ownerTip(ownCtx()); }, 0); });
  function account() {
    if (S.live && cust.email) syncAccount();
    var list = myOrders(), logged = !!cust.email;
    var nm = cust.name || (logged ? cust.email.split('@')[0] : t('guestName'));
    var cnt = { pay: 0, ship: 0, shipped: 0, review: 0, ret: 0 }; list.forEach(function (o) { var b = bucket(o); if (cnt[b] != null) cnt[b]++; });
    var ord = '<div class="acard"><div class="ah2"><b>' + t('myOrders') + '</b><a href="#/account/orders">' + t('viewAll') + ' ›</a></div><div class="ag5"' + (logged ? '' : ' style="grid-template-columns:repeat(4,1fr)"') + '>' +
      ['pay', 'ship', 'shipped', 'review'].concat(logged ? ['ret'] : []).map(function (k) { return '<a href="#/account/orders?f=' + k + '"><em>' + ACC_IC[k] + '</em>' + bl(k) + (cnt[k] ? '<i>' + cnt[k] + '</i>' : '') + '</a>'; }).join('') + '</div>';
    var live = list.filter(function (o) { var b = bucket(o); return b === 'ship' || b === 'shipped' || b === 'pay'; })[0];
    if (live) { var it = live.items && live.items[0] || {}; ord += '<a class="trk2" href="#/account/trk/' + live.no + '"><div class="th"><span class="ti">' + (it.img ? '<img src="' + esc(it.img) + '" alt="">' : '📦') + '</span><span><b>#' + live.no + ' · ' + esc(it.name || '') + '</b><small>' + (live.courier ? esc(live.courier) + ' · ' : '') + stn(live.status) + '</small></span><u>›</u></div>' + stepBar(live) + '</a>'; }
    ord += '</div>';
    var grid = [['#/account/orders', '🕘', LANG === 'bn' ? 'হিস্টোরি' : 'History'], ['#/wishlist', '❤️', LANG === 'bn' ? 'পছন্দ' : 'Wishlist'], ['#/account/coupons', '🎟️', LANG === 'bn' ? 'কুপন' : 'Coupons'], ['#/account/address', '📍', LANG === 'bn' ? 'ঠিকানা' : 'Addresses'], ['#/account/help', '🎧', LANG === 'bn' ? 'সাহায্য' : 'Help'], ['#/page/about', 'ℹ️', LANG === 'bn' ? 'আমাদের কথা' : 'About'], ['javascript:shareStore()', '🔗', LANG === 'bn' ? 'শেয়ার' : 'Share store'], ['#/account/policies', '📜', LANG === 'bn' ? 'নীতিমালা' : 'Policies']];
    var g = '<div class="acard ag4">' + grid.map(function (x) { return '<a href="' + x[0] + '"><em>' + x[1] + '</em>' + x[2] + '</a>'; }).join('') + '</div>';
    var own = S.live && window.__ownerDoor ? window.__ownerDoor(ownCtx()) /* 🔒 Dec 25 2026: ownerdoor.js, only the owner */
      : !S.live && logged && cust.myShop ? '<button class="btn" style="margin:8px 0;padding:12px" onclick="goMyAdmin()">🛠️ My store admin · ' + esc(cust.myShop.name || '') + '</button>' : '';
    var sin = logged ? '' : '<div class="sin2"><span>' + (LANG === 'bn' ? 'লগইন করলে নিজের অর্ডার আর অফার দেখবেন' : 'Sign in to see your orders and offers') + '</span><a href="#/account/signin">Sign in</a></div>';
    var news = P.slice().reverse().slice(0, 10);
    // Dec 3 2026 2:36 PM (owner OK): Help center · Top questions · Still need help? at the end (shopacct.js)
    var ahx = window.__accHelp ? window.__accHelp({ S: S, esc: esc, LANG: LANG, logged: logged }) : '';
    return '<div class="accw">' + accTop(logged, nm) + own + ord + g + sin + ahx +
      '<div class="head"><h3>' + (LANG === 'bn' ? 'নতুন পণ্য' : 'New arrivals') + '</h3><a href="#/all">See All →</a></div><div class="grid">' + news.map(card).join('') + '</div></div>';
  }
  function accSettings() {
    if (!cust.email) return signinPage();
    var nm = cust.name || cust.email.split('@')[0], np = typeof Notification !== 'undefined' ? Notification.permission : 'default';
    var row = function (l, v, on) { return '<a class="srow" href="javascript:void 0" onclick="' + on + '"><span>' + l + '</span><small>' + v + ' ›</small></a>'; };
    return '<div class="accw"><div class="ahd"><a href="#/account">‹</a><b>' + (LANG === 'bn' ? 'সেটিংস' : 'Settings') + '</b></div>' +
      '<div class="acard sprof"><span class="av2 big">' + (cust.pic ? '<img src="' + esc(cust.pic) + '" alt="" referrerpolicy="no-referrer">' : esc(nm.charAt(0).toUpperCase())) + '</span><span><b>' + esc(nm) + '</b><small>' + esc(maskMail(cust.email)) + (cust.pic ? ' · Google' : '') + '</small><a href="javascript:void 0" onclick="editProfile()">✎ Edit profile</a></span></div>' +
      '<div class="acard sl"><h6>' + (LANG === 'bn' ? 'আমার তথ্য' : 'MY DETAILS') + '</h6>' + row(t('fullName'), esc(nm), 'editProfile()') + row(t('mobile'), esc(cust.phone ? cust.phone.replace(/^(\d{3})\d{5}/, '$1•••••') : (LANG === 'bn' ? 'যোগ করুন' : 'Add')), 'editProfile()') + row(t('addresses'), cust.address ? '1' : (LANG === 'bn' ? 'যোগ করুন' : 'Add'), "location.hash='#/account/address'") + '</div>' +
      '<div class="acard sl"><h6>APP</h6>' + row(LANG === 'bn' ? 'ভাষা' : 'Language', LANG === 'bn' ? 'বাংলা' : 'English', "document.getElementById('langBtn').click()") + row(LANG === 'bn' ? 'নোটিফিকেশন' : 'Notifications', np === 'granted' ? 'On' : np === 'denied' ? 'Blocked' : 'Off', 'askNotif()') + row(LANG === 'bn' ? 'নীতিমালা' : 'Policies', '', "location.hash='#/account/policies'") + '</div>' +
      '<button class="lout" onclick="logoutCust()">' + t('logout') + '</button></div>';
  }
  window.askNotif = function () { if (typeof Notification === 'undefined') return toast('This browser has no notifications'); Notification.requestPermission().then(function (p) { toast(p === 'granted' ? 'Notifications on' : 'Notifications are off'); route(); }); };
  function signinPage() {
    var bo = bestOff(), tab = /login/.test(location.hash) ? 'login' : 'new';
    var f = function (id, l, ty, v, ph) { return '<label class="sf"><span>' + l + '</span><input id="' + id + '" type="' + ty + '" value="' + esc(v || '') + '" placeholder="' + (ph || '') + '"' + (ty === 'tel' ? ' inputmode="numeric" maxlength="11"' : '') + '></label>'; };
    return '<div class="accw signin"><div class="ahd"><a href="#/account">‹</a><b>Sign in / Register</b></div>' +
      (bo ? '<div class="sofr">🎁 ' + (LANG === 'bn' ? 'নতুন কাস্টমার: এখন সর্বোচ্চ ' : 'New shoppers: now up to ') + '<em>' + bo + '% OFF</em></div>' : '') +
      '<button class="gb2" onclick="openAuth(\'google\')">' + GSVG + ' Continue with Google</button>' + fbBtn('gb2') +
      '<div class="or2">' + (LANG === 'bn' ? 'অথবা নিজের তথ্য দিয়ে' : 'or with your details') + '</div>' +
      '<div class="stabs"><a href="#/account/signin" class="' + (tab === 'new' ? 'on' : '') + '">Create account</a><a href="#/account/signin?login" class="' + (tab === 'login' ? 'on' : '') + '">Log in</a></div>' +
      (tab === 'new'
        ? f('sName', 'FULL NAME', 'text', cust.name, 'Rahim Uddin') + f('sPhone', 'MOBILE', 'tel', cust.phone, '01XXXXXXXXX') + f('sMail', 'GMAIL', 'email', cust.emailTyped, 'name@gmail.com') + f('sPass', LANG === 'bn' ? 'PASSWORD (৮+ অক্ষর)' : 'PASSWORD (8+ characters)', 'password', '') + f('sPass2', LANG === 'bn' ? 'PASSWORD আবার' : 'PASSWORD AGAIN', 'password', '') + f('sAddr', LANG === 'bn' ? 'ঠিকানা (ইচ্ছা হলে)' : 'ADDRESS (optional)', 'text', cust.address, 'House, road, area, district') +
          '<button class="sv2" id="sGo" onclick="doSign(\'new\')">SAVE</button>'
        : f('sMail', 'GMAIL', 'email', cust.emailTyped, 'name@gmail.com') + f('sPass', 'PASSWORD', 'password', '') + '<button class="sv2" id="sGo" onclick="doSign(\'login\')">LOG IN</button><p class="small" style="text-align:center"><a href="javascript:void 0" onclick="openAuthLink()" style="color:var(--c);font-weight:700">' + (LANG === 'bn' ? 'পাসওয়ার্ড ভুলে গেছেন? ইমেইলে লগইন লিংক নিন' : 'Forgot password? Get a login link by e-mail') + '</a></p>') +
      '<p class="small" style="text-align:center;color:#16a34a">' + (LANG === 'bn' ? 'লগইন করলে অর্ডারের সময় নাম, ফোন, ঠিকানা নিজে বসে যাবে' : 'Signed in, your name, phone and address fill in by themselves at checkout') + '</p></div>';
  }
  window.openAuthLink = function () { var m = document.getElementById('authM'); m.innerHTML = '<div class="mbox"><button class="mx" onclick="closeAuth()">✕</button><h3 style="margin-top:0">' + t('emailLogin') + '</h3><p class="small">We send a login link to your email. Open it on this phone.</p><div class="field"><span>Email</span><input id="aMail" type="email" autocomplete="email" placeholder="name@gmail.com"></div><button class="btn" id="aSend" onclick="sendLink()">Send login link</button></div>'; m.hidden = false; };
  window.doSign = function (mode) {
    var v = function (x) { var e = document.getElementById(x); return e ? e.value.trim() : ''; };
    var mail = v('sMail').toLowerCase(), pw = (document.getElementById('sPass') || {}).value || '';
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(mail)) return toast(LANG === 'bn' ? 'সঠিক জিমেইল লিখুন' : 'Write a correct Gmail');
    if (pw.length < 8) return toast(LANG === 'bn' ? 'পাসওয়ার্ড কমপক্ষে ৮ অক্ষর' : 'Password needs at least 8 characters');
    if (mode === 'new') {
      if (v('sName').length < 3) return toast(LANG === 'bn' ? 'পুরো নাম লিখুন' : 'Write your full name');
      if (!/^01[3-9]\d{8}$/.test(v('sPhone'))) return toast(t('ePhone'));
      if (pw !== (document.getElementById('sPass2') || {}).value) return toast(LANG === 'bn' ? 'দুইটা পাসওয়ার্ড মিলছে না' : 'The two passwords are not the same');
      cust.name = v('sName'); cust.phone = v('sPhone'); if (v('sAddr')) cust.address = v('sAddr'); cust.emailTyped = mail; saveCust();
    }
    var done = function () { toast(LANG === 'bn' ? 'স্বাগতম! লগইন হয়েছে' : 'Welcome! You are signed in'); location.hash = '#/account'; route(); };
    if (!S.live) { cust.email = mail; saveCust(); return done(); }
    var b = document.getElementById('sGo'); if (b) { b.disabled = true; b.textContent = '…'; }
    var url = mode === 'new' ? SB_URL + '/auth/v1/signup' : SB_URL + '/auth/v1/token?grant_type=password';
    var body = mode === 'new' ? { email: mail, password: pw, data: { full_name: cust.name, phone: cust.phone } } : { email: mail, password: pw };
    fetch(url, { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.msg || j.error_description || j.message || 'Could not sign in'); return j; }); })
      .then(function (j) {
        var at = j.access_token || (j.session && j.session.access_token);
        if (at) { useTok(at, j.refresh_token || (j.session && j.session.refresh_token), Date.now() + (j.expires_in || 3600) * 1000); vlog(mode === 'new' ? 'signup' : 'login'); syncAccount(true); return done(); }
        toast(LANG === 'bn' ? 'আপনার জিমেইলে একটা লিংক গেছে, খুলে কনফার্ম করুন' : 'We sent a link to your Gmail. Open it to confirm.');
        if (b) { b.disabled = false; b.textContent = 'SAVE'; }
      })
      .catch(function (e) { toast(/invalid login/i.test(e.message) ? (LANG === 'bn' ? 'জিমেইল বা পাসওয়ার্ড ভুল' : 'Wrong Gmail or password') : /already registered/i.test(e.message) ? (LANG === 'bn' ? 'এই জিমেইলে আগেই অ্যাকাউন্ট আছে, Log in করুন' : 'This Gmail already has an account. Log in.') : e.message); if (b) { b.disabled = false; b.textContent = mode === 'new' ? 'SAVE' : 'LOG IN'; } });
  };
  // 🔒 Dec 29 2026 00:14 (owner): returns, the same in every shop (returns.js); asks with the customer's own pass
  function retRpc(n, body) { return freshTok().then(function (at) { if (!at) throw new Error('Sign in first'); return fetch(SB_URL + '/rest/v1/rpc/' + n, { method: 'POST', headers: { apikey: SB_KEY, Authorization: 'Bearer ' + at, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error((j && j.message) || ''); return j; }); }); }
  function fillRet() { if (window.__returns) setTimeout(function () { window.__returns.fill({ slug: S.slug, en: LANG !== 'bn', logged: S.live && getTok() ? cust.email : '', rpc: retRpc }); }, 0); }
  function trackPage(no) {
    fillRet();
    var o = myOrders().filter(function (x) { return String(x.no) === String(no); })[0];
    var back = '<div class="ahd"><a href="#/account">‹</a><b>' + t('trackOrder') + '</b></div>';
    if (!o) return '<div class="accw">' + back + '<div class="acard"><p class="small">Order not found on this phone.</p></div></div>';
    var it = o.items && o.items[0] || {}, k = stepOf(o), tu = trackUrl(o), cx = o.status === 'cancelled';
    var tl = STEPS.map(function (x, i) { var st2 = cx ? (i === 0 ? 'd' : 'p') : i < k || k === 4 ? 'd' : i === k ? 'c' : 'p'; var sub = i === 0 ? new Date(o.date).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : i === 2 && o.courier && k >= 2 ? esc(o.courier) + (o.tracking ? ' · ' + esc(o.tracking) : '') : ''; return '<div class="tls ' + st2 + '"><i>' + (st2 === 'd' ? '✓' : st2 === 'c' ? (i === 3 ? '🚚' : '•') : '') + '</i><span><b>' + x[LANG === 'bn' ? 1 : 0] + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span></div>'; }).join('');
    var ph = S.live ? (S.whatsapp || S.phone || '') : '';
    return '<div class="accw">' + back + '<div class="acard"><div class="th"><span class="ti">' + (it.img ? '<img src="' + esc(it.img) + '" alt="">' : '📦') + '</span><span><b>' + esc(it.name || '') + (o.items.length > 1 ? ' +' + (o.items.length - 1) : '') + ' · ' + tk(o.total) + '</b><small>Order #' + o.no + (o.courier ? ' · ' + esc(o.courier) : '') + (o.tracking ? ' · ' + esc(o.tracking) : '') + '</small></span></div></div>' +
      '<div class="acard">' + (cx ? '<p style="color:#dc2626;font-weight:700;margin:0 0 10px">✕ ' + stn('cancelled') + '</p>' : '') + tl + '<div data-ret="' + o.no + '" data-rst="' + esc(o.status || '') + '"></div></div>' +
      (tu ? '<a class="btn alt" style="margin:8px 0" href="' + tu + '" target="_blank" rel="noopener">📍 ' + (LANG === 'bn' ? 'কুরিয়ারের সাইটে লাইভ দেখুন' : 'Live on the courier site') + '</a>' : '') +
      (window.__roseRw && S.live ? window.__roseRw.trackCards(S, LANG, k === 4) : '') +
      '<a class="btn alt" style="margin:8px 0" href="#/invoice/' + o.no + '">🧾 ' + t('invoice') + '</a>' +
      (ph ? '<a class="btn alt" style="margin:8px 0" href="https://wa.me/88' + esc(ph) + '" target="_blank" rel="noopener">💬 ' + (LANG === 'bn' ? 'দোকানকে মেসেজ দিন' : 'Message the shop') + '</a>' : '') + '</div>';
  }
  function policiesPage() {
    return '<div class="accw"><div class="ahd"><a href="#/account">‹</a><b>' + (LANG === 'bn' ? 'নীতিমালা' : 'Policies') + '</b></div><div class="acard sl">' +
      ['delivery', 'return', 'privacy', 'terms', 'about'].map(function (k) { return '<a class="srow" href="#/page/' + k + '"><span>' + esc(PAGES[k][0]) + '</span><small>›</small></a>'; }).join('') + '</div></div>';
  }
  window.openAuth = function (mode) {
    if (mode === 'facebook') { location.href = SB_URL + '/auth/v1/authorize?provider=facebook&scopes=email&redirect_to=' + encodeURIComponent(authTo()); return; }
    if (mode !== 'google') { closeAuth(); location.hash = mode === 'login' ? '#/account/signin?login' : '#/account/signin'; return; }
    var m = document.getElementById('authM');
    if (S.live) {
      if (mode === 'google') { location.href = SB_URL + '/auth/v1/authorize?provider=google&prompt=select_account&redirect_to=' + encodeURIComponent(authTo()); return; }
      m.innerHTML = '<div class="mbox"><button class="mx" onclick="closeAuth()">✕</button><h3 style="margin-top:0">' + t('emailLogin') + '</h3><p class="small">We send a login link to your email. Open it on this phone. No password needed.</p>' +
        '<div class="field"><span>Email</span><input id="aMail" type="email" autocomplete="email" placeholder="name@gmail.com"></div><button class="btn" id="aSend" onclick="sendLink()">Send login link</button></div>';
      m.hidden = false; return;
    }
    // Google opens the phone's own Gmail chooser, the same as on real stores
    if (mode === 'google') { location.href = SB_URL + '/auth/v1/authorize?provider=google&prompt=select_account&redirect_to=' + encodeURIComponent(authTo()); return; }
    var titles = { google: 'Continue with Google', login: 'Log in', signup: 'Create account', forgot: 'Forgot password' };
    m.innerHTML = '<div class="mbox"><button class="mx" onclick="closeAuth()">✕</button><h3 style="margin-top:0">' + titles[mode] + '</h3>' +
      (mode === 'google' ? '<p class="small">Choose your Gmail account (demo).</p><div class="field"><span>Gmail</span><input id="aMail" type="email" placeholder="yourname@gmail.com"></div><button class="btn" onclick="doAuth(\'google\')">Continue</button>'
        : mode === 'forgot' ? '<div class="field"><span>Email</span><input id="aMail" type="email"></div><button class="btn" onclick="doAuth(\'forgot\')">Send reset link</button><p class="small"><a href="#" onclick="openAuth(\'login\');return false" style="color:var(--c)">Back to log in</a></p>'
        : (mode === 'signup' ? '<div class="field"><span>' + t('fullName') + '</span><input id="aName"></div>' : '') + '<div class="field"><span>Email</span><input id="aMail" type="email" placeholder="name@gmail.com"></div><div class="field"><span>Password</span><input id="aPass" type="password" placeholder="At least 8 characters"></div><button class="btn" onclick="doAuth(\'' + mode + '\')">' + titles[mode] + '</button>' +
          '<p class="small" style="display:flex;justify-content:space-between"><a href="#" onclick="openAuth(\'forgot\');return false" style="color:var(--c)">Forgot password?</a><a href="#" onclick="openAuth(\'' + (mode === 'login' ? 'signup' : 'login') + '\');return false" style="color:var(--c)">' + (mode === 'login' ? 'Create account' : 'Log in') + '</a></p>') + '</div>';
    m.hidden = false;
  };
  window.roseInfo = function () {
    var C = window.ROSE_CONTACT, m = document.getElementById('authM');
    var wa = function (n) { return 'https://wa.me/880' + n.replace(/^0/, ''); };
    m.innerHTML = '<div class="mbox rosebox"><button class="mx" onclick="closeAuth()">✕</button>' +
      '<div style="text-align:center"><img src="/tiya-home.jpg?v=3" alt="ROSE" style="width:76px;height:76px;border-radius:99px;object-fit:cover;object-position:center 30%;border:3px solid #2dd4bf"><h3 style="margin:8px 0 2px">ROSE · ' + C.site + '</h3><p class="small" style="margin:0">This store is made with ROSE Store Builder. Want a store like this? Contact us.</p></div>' +
      C.phones.map(function (n) { return '<div class="rrow"><span>📞</span><b>' + n + '</b><a href="tel:' + n + '">Call</a><a class="wa" href="' + wa(n) + '" target="_blank" rel="noopener">WhatsApp</a></div>'; }).join('') +
      C.emails.map(function (e) { return '<div class="rrow"><span>✉️</span><b style="font-size:13px">' + e + '</b><a href="mailto:' + e + '">Email</a></div>'; }).join('') +
      '<a class="btn" style="margin-top:12px;padding:12px" href="https://www.myrosebd.com/demos" target="_blank" rel="noopener">Make my own store</a></div>';
    m.hidden = false;
  };
  window.closeAuth = function () { document.getElementById('authM').hidden = true; };
  window.doAuth = function (mode) {
    var g = function (x) { var e = document.getElementById(x); return e ? e.value.trim() : ''; };
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(g('aMail'))) return toast('Write a correct email');
    if (mode === 'forgot') { closeAuth(); return toast('Reset link sent to ' + g('aMail') + ' (demo)'); }
    if ((mode === 'login' || mode === 'signup') && g('aPass').length < 8) return toast('Password needs at least 8 characters');
    cust.email = g('aMail'); if (g('aName')) cust.name = g('aName'); saveCust(); closeAuth(); toast('Signed in (demo)'); route();
  };
  var PAGES = {
    about: ['About us', S.live ? S.name + ': ' + S.tagline : S.name + ' is a demo store made with ROSE Store Builder. A real store writes its own story here.'],
    contact: ['Contact', 'Phone, e-mail, address and map. Live chat is at the bottom right.'],
    return: ['Return policy', 'Example: return or exchange within 7 days with the invoice. Each store writes its own rules.'],
    privacy: ['Privacy policy', 'How the store uses customer data. ROSE gives every store a ready template. Fake-order protection: when you place an order, the shop keeps your IP address, a device code made by your browser and the order time, only to stop fake, duplicate and robot orders. Risky orders may be asked for an SMS code or an advance payment.'],
    terms: ['Terms', 'Store terms and conditions.'],
    delivery: ['Delivery & courier', S.note || 'Delivery all over Bangladesh. Cash on delivery.'],
  };
  // Dec 2 2026 (owner): each shop writes its own policies in ADMIN › SHOP INFO › POLICIES; empty ones keep the text above
  (function () { var po = S.policies || {}; ['delivery', 'return', 'about', 'privacy', 'terms'].forEach(function (k) { if (po[k] && String(po[k]).trim()) PAGES[k] = [PAGES[k][0], String(po[k]).trim()]; }); })();
  // Dec 12 2026: a shop that chose a return rule but wrote no text yet shows a plain line built from that rule
  (function () { var po = S.policies || {}; var d = po.return_days; if ((!po.return || !String(po.return).trim()) && d != null && d !== '') { d = +d; PAGES.return = [PAGES.return[0], d > 0 ? (LANG === 'bn' ? 'পণ্য হাতে পাওয়ার ' + bnNum(d) + ' দিনের মধ্যে অব্যবহৃত অবস্থায়, ট্যাগ ও প্যাকেটসহ ফেরত বা বদল করা যাবে। ভুল বা ভাঙা পণ্য পেলে ডেলিভারির সময়ই জানান।' : 'Return or exchange within ' + d + ' days of delivery, unused, with tags and packet. Tell us at delivery if an item is wrong or damaged.') : (LANG === 'bn' ? 'এই দোকানে পছন্দ না হলে ফেরত নেওয়া হয় না। ভুল বা ভাঙা পণ্য ডেলিভারির সময় জানালে বদলে দেওয়া হয়।' : 'No returns for change of mind. Wrong or damaged items are replaced when reported at delivery.')]; } })();

  // Google: each product sets its own title, description and Product data (price, stock) while it is open
  var baseTitle = document.title, mdEl = document.querySelector('meta[name="description"]'), baseDesc = mdEl ? mdEl.getAttribute('content') : '';
  function productSeo(p) {
    if (!S.live) return;
    var sd = p.seo || {};
    document.title = sd.title || (p.name + ' | ' + S.name);
    if (mdEl) mdEl.setAttribute('content', sd.description || (p.short || p.name + ' · ' + S.name));
    var ld = document.getElementById('roseLd') || document.head.appendChild(Object.assign(document.createElement('script'), { id: 'roseLd', type: 'application/ld+json' }));
    ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: p.name, sku: p.sku || undefined, image: p.imgs && p.imgs.length ? p.imgs : (p.img ? [p.img] : undefined),
      description: sd.description || p.short || p.desc || p.name, brand: { '@type': 'Brand', name: sd.brand || S.name }, keywords: (sd.tags || []).join(', ') || undefined,
      offers: { '@type': 'Offer', priceCurrency: 'BDT', price: p.price, availability: 'https://schema.org/' + (p.stock > 0 ? 'InStock' : 'OutOfStock'), url: location.origin + '/?p=' + (sd.slug || p.uuid) } });
    var im = document.querySelector('.gal img'); if (im && sd.alt) im.setAttribute('alt', sd.alt);
  }
  window.addEventListener('hashchange', function () { if (S.live && !/^#\/p\//.test(location.hash)) { document.title = baseTitle; if (mdEl) mdEl.setAttribute('content', baseDesc); var l = document.getElementById('roseLd'); if (l) l.remove(); } });
  // links like shop.myrosebd.com/?p=green-cotton-hoodie open that product (Google and the Facebook catalog use these)
  // 🔒 Dec 12 2026 (owner: SEO "6"): a list page Google found (?page=2 …) opens the shop's ALL PRODUCTS list
  (function () { try { var q = new URLSearchParams(location.search); if (q.get('page') && !q.get('p') && (!location.hash || location.hash === '#/')) location.hash = '#/all'; } catch (e) {} })();
  (function () { try { /* Dec 16 2026 (owner: ranking): ?c=<category> opens that category (api/_category_seo.js) */ var c = new URLSearchParams(location.search).get('c'); if (!c || (location.hash && location.hash !== '#/')) return; var d = window.__SHOP_DATA, cs = (d && d.cats) || []; var sl = function (t) { return String(t || '').toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-').slice(0, 60); }; var k = c.toLowerCase(); var hit = cs.filter(function (x) { return (sl(x.name) || String(x.id)) === k || String(x.id) === k; })[0]; if (!hit) return; var par = hit.parent_id && cs.filter(function (x) { return x.id === hit.parent_id; })[0]; location.hash = '#/c/' + encodeURIComponent(par ? par.name + '/' + hit.name : hit.name); } catch (e) {} })();
  (function () { try { var ps = new URLSearchParams(location.search).get('p'); if (!ps) return; var hit = P.filter(function (x) { return (x.seo && x.seo.slug) === ps || x.uuid === ps; })[0]; if (hit && !/^#\/p\//.test(location.hash)) location.hash = '#/p/' + hit.id; } catch (e) {} })();
  window.route = function () {
    var h = decodeURIComponent((location.hash || '#/').slice(1));
    var v = document.getElementById('view'), html;
    var ft = document.querySelector('footer'); if (ft) ft.style.display = h === '/' || h === '' ? '' : 'none'; document.body.classList.toggle('nofoot', !(h === '/' || h === '')); /* 🔒 Dec 26 2026: shopfoot.js keeps room above the bottom bar */
    document.body.classList.toggle('pdpm', h.indexOf('/p/') === 0); if (window.__pdp2) { document.body.classList.remove('p2'); window.__pdp2.clear(); }
    document.body.classList.toggle('accm', h.indexOf('/account') === 0);
    if (h === '/' || h === '') html = home();
    // Dec 3 2026 (owner OK): categories on the left, the chosen one's sub-categories and products on the right (catsplit.js)
    else if (h === '/categories' || h.indexOf('/categories/') === 0) html = window.__catSplit ? window.__catSplit(S, P, card, esc, h.slice(12)) : '<div class="head"><h3>All categories</h3></div>' + catTiles(false);
    else if (h.indexOf('/c/') === 0) {
      var cp = h.slice(3).split('/'), cat = cp[0], sc = cp.slice(1).join('/'), subl = (S.subs || {})[cat] || [], so = subl.filter(function (x) { return x[0] === sc; })[0];
      var cb = so && so[2] ? so[2] : (S.categories.filter(function (c) { return c[0] === cat; })[0] || [])[2], ds = (S.catDesc || {})[sc ? cat + '/' + sc : cat];
      var chips = (ds ? '<p class="catdesc">' + esc(ds) + '</p>' : '') + (subl.length ? '<div class="subchips"><a class="' + (sc ? '' : 'on') + '" href="#/c/' + encodeURIComponent(cat) + '">All</a>' + subl.map(function (x) { return '<a class="' + (x[0] === sc ? 'on' : '') + '" href="#/c/' + encodeURIComponent(cat + '/' + x[0]) + '">' + (x[3] ? '<img src="' + esc(x[3]) + '" alt="' + esc(x[0]) + '">' : x[1] + ' ') + esc(x[0]) + '</a>'; }).join('') + '</div>' : '');
      html = list(sc ? cat + ' › ' + sc : cat, P.filter(function (p) { return p.cat === cat && (!sc || p.sub === sc); }), cb, chips);
    }
    else if (h === '/all') html = list('All products', P);
    else if (h.indexOf('/p/') === 0) { var p = P[+h.slice(3)]; html = p ? product(p) : list('Not found', []); if (p) productSeo(p); }
    else if (h.indexOf('/s/') === 0) {
      var q = h.slice(3).toLowerCase(), ph = window.__photoHits; window.__photoHits = null;
      var words = q.split(/\s+/).filter(function (w) { return w.length > 1; });
      var found = ph && ph.length ? ph : P.filter(function (p) { var t = (p.name + ' ' + p.cat).toLowerCase(); return t.indexOf(q) >= 0 || (words.length > 1 && words.every(function (w) { return t.indexOf(w) >= 0; })); });
      if (!found.length) found = P.filter(function (p) { var t = (p.name + ' ' + p.cat).toLowerCase(); return words.some(function (w) { return w.length > 2 && t.indexOf(w) >= 0; }); });
      html = list('Search: ' + q, found);
    }
    else if (h === '/cart') html = cartPage();
    else if (h === '/checkout') html = checkout();
    else if (h === '/done') { var lo = myOrders()[0]; html = lo ? invoice(lo.no) : home(); }
    else if (h.indexOf('/invoice/') === 0) html = invoice(h.slice(9));
    else if (h === '/wishlist') html = wishPage();
    else if (h === '/offers') html = offersPage();
    else if (h === '/account') html = account();
    else if (h.indexOf('/account/') === 0) html = accSub(h.slice(9));
    else if (h === '/about' && window.__aboutPage) html = window.__aboutPage({ S: S, id: id, lang: LANG, din: DIN, dout: DOUT }); /* 🔒 Dec 16 2026: About · Contact (aboutpage.js) */
    else if (h.indexOf('/page/') === 0) { var pg = PAGES[h.slice(6)] || PAGES.about; html = '<a class="crumb" href="#/account" onclick="if(history.length>1){history.back();return false}" style="display:block">‹ ' + (LANG === 'bn' ? 'পিছনে' : 'Back') + '</a><div class="panel"><h2 style="margin-top:0">' + esc(pg[0]) + '</h2><p style="white-space:pre-line">' + esc(pg[1]) + '</p></div>'; }
    else html = home();
    document.body.classList.remove('onp'); document.getElementById('buybar').innerHTML = ''; document.getElementById('authM').hidden = true; paintAcc();
    v.innerHTML = html;
    window.scrollTo(0, 0);
    renderNav();
    if (h === '/' || h === '') startSlider();
    bindMore();
    if (h.indexOf('/p/') === 0 && P[+h.slice(3)]) bindProduct(+h.slice(3));
    if (h === '/checkout' && st.cart.length && !(window.__minOrder && window.__minOrder.left(st.cart, P, LANG))) bindCheckout();
    if (h === '/cart' && st.cart.length && window.__cartPlus) { var cTot = st.cart.reduce(function (a, c) { return a + (P[c.id] ? upr(c) * c.q : 0); }, 0); showBar(window.__cartPlus.bar({ lang: LANG, tk: tk, total: cTot, count: st.cart.reduce(function (a, c) { return a + c.q; }, 0), checkout: t('checkout') })); } /* 🔒 Dec 16 2026: total + Checkout bar (cartplus.js) */
    clearInterval(window.__obT); if (h === '/offers') { var obs = document.querySelector('.obs'); if (obs && obs.children.length > 1) window.__obT = setInterval(function () { if (!document.body.contains(obs)) return clearInterval(window.__obT); var w = obs.clientWidth, n = Math.round(obs.scrollLeft / w) + 1; obs.scrollTo({ left: (n >= obs.children.length ? 0 : n) * w, behavior: 'smooth' }); }, 3500); }
  };
  window.toast = toast;
  document.addEventListener('gesturestart', function (e) { if (!document.getElementById('zoomV')) e.preventDefault(); });
  document.getElementById('searchForm').onsubmit = function (e) { e.preventDefault(); var q = document.getElementById('q').value.trim(); if (q) location.hash = '#/s/' + encodeURIComponent(q); };
  window.addEventListener('hashchange', route);

  // search by photo (camera or gallery)
  var camFile = document.getElementById('camFile');
  document.getElementById('camBtn').onclick = function () { camFile.value = ''; camFile.click(); };
  camFile.onchange = function () {
    var f = camFile.files && camFile.files[0]; if (!f) return;
    toast('Looking at your photo…');
    var img = new Image(), url = URL.createObjectURL(f);
    img.onload = function () {
      var k = Math.min(1, 512 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      var b64 = c.toDataURL('image/jpeg', 0.7).split(',')[1];
      fetch(SB_URL + '/functions/v1/store-image-search', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SB_KEY }, body: JSON.stringify({ image: b64, slug: S.live ? S.slug : '', names: P.map(function (p) { return p.name; }) }) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j.query) throw new Error(j.error || 'Could not find it');
          var exact = P.find(function (p) { return p.name.toLowerCase() === j.query.toLowerCase(); });
          if (exact) { location.hash = '#/p/' + exact.id; return; }
          document.getElementById('q').value = j.query;
          var words = j.query.toLowerCase().split(/\s+/).filter(function (w) { return w.length > 2; });
          var hit = P.filter(function (p) { var t = (p.name + ' ' + p.cat).toLowerCase(); return words.some(function (w) { return t.indexOf(w) >= 0; }); });
          window.__photoHits = hit; location.hash = '#/s/' + encodeURIComponent(j.query);
        })
        .catch(function (e) { toast(e.message || 'Photo search failed'); });
    };
    img.onerror = function () { toast('Could not read that photo'); };
    img.src = url;
  };

  // live chat (demo answers)
  // ---------------- live chat (ROSE answers for ROSE Business shops and in demos) ----------------
  var chat = document.getElementById('chat'), cm = document.getElementById('chatM');
  var CHAT_URL = SB_URL + '/functions/v1/rose-chat', VKEY = 'rose_chat_v', vis;
  try { vis = localStorage.getItem(VKEY); } catch (e) {}
  if (!vis) { vis = 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); try { localStorage.setItem(VKEY, vis); } catch (e) {} }
  /* 🔒 Dec 18 2026 (owner OK, Inbox-mockup-v2): tell the server once per visit that this chat id and the visitor-log id are the same phone, so the owner's INBOX can show what this customer looked at and ordered */
  try { if (S.live && VIS && VIS.id && !sessionStorage.getItem('rose_vlink')) { sessionStorage.setItem('rose_vlink', '1'); sb('rpc/link_shop_visitor', { p_slug: S.slug, p_chat: vis, p_vid: VIS.id }).catch(function () {}); } } catch (e) {}
  window.__roseLinkOrder = function (no, phone) { try { if (S.live && VIS && VIS.id && no) sb('rpc/link_shop_visitor', { p_slug: S.slug, p_chat: vis, p_vid: VIS.id, p_order_no: +no, p_phone: String(phone || '') }).catch(function () {}); } catch (e) {} };
  var chatAI = !S.live, lastAt = '', seen = {}, pollT = 0, typing = null;
  var demoInfo = function () { return 'Shop type: ' + S.type + '. ' + (S.note || '') + ' Delivery ' + DIN + ' Tk inside Dhaka, ' + DOUT + ' Tk outside. Products: ' + P.slice(0, 60).map(function (p) { return p.name + ' ' + p.price + ' Tk' + (off(p) ? ' (was ' + p.old + ')' : ''); }).join('; '); };
  var chatBody = function (extra) { var b = { visitor: vis }; if (S.live) b.slug = S.slug; else { b.demo = id; b.name = S.name; b.info = demoInfo(); } for (var k in extra) b[k] = extra[k]; return b; };
  var chatCall = function (extra) { return fetch(CHAT_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY }, body: JSON.stringify(chatBody(extra)) }).then(function (r) { return r.json(); }); };
  document.getElementById('chatTitle').textContent = S.name;
  document.getElementById('chatLogo').innerHTML = S.logoUrl ? '<img src="' + esc(S.logoUrl) + '" alt="">' : S.logo;
  function chatSub() { document.getElementById('chatSub').textContent = chatAI ? (LANG === 'bn' ? '🌹 MIRA · ROSE AI · লিখুন বা 🎤 বলুন' : '🌹 MIRA · ROSE AI · type or 🎤 speak') : (LANG === 'bn' ? 'সাধারণত দ্রুত উত্তর দেয়' : 'Usually replies soon'); }
  function say(t, who, label) {
    if (label) { var w = document.createElement('div'); w.className = 'who'; w.textContent = label; cm.appendChild(w); }
    var d = document.createElement('div'); d.className = who; d.textContent = t; cm.appendChild(d); cm.scrollTop = 99999; return d;
  }
  // LOCKED (owner, Nov 28 11:30 PM): a ROSE discount code from the chat is kept and fills the checkout by itself
  function keepCode(body) { var m = String(body || '').match(/ROSE-[A-Z0-9]{4,6}/); if (m) { try { localStorage.setItem('rose_cp_' + (S.slug || id), m[0]); } catch (e) {} } }
  function showMsgs(list) {
    (list || []).forEach(function (m) {
      if (seen[m.id]) return; seen[m.id] = 1; lastAt = m.created_at; if (m.sender === 'rose') keepCode(m.body);
      if (m.sender === 'customer') say(m.body, 'u'); else say(m.body, 'b', m.sender === 'rose' ? '🌹 MIRA' : S.name);
    });
  }
  var hello = function () { return LANG === 'bn' ? 'হ্যালো! 👋 ' + S.name + '-এ স্বাগতম। দাম, স্টক, ডেলিভারি বা কীভাবে অর্ডার করবেন — লিখুন অথবা 🎤 চেপে বলুন।' : 'Hi! 👋 Welcome to ' + S.name + '. Ask about price, stock, delivery or how to order — type or tap 🎤 to speak.'; };
  var opened = false;
  function openChat() {
    chat.classList.add('on'); chatSub();
    if (!opened) {
      opened = true; var hi = say(hello(), 'b', chatAI ? '🌹 MIRA' : S.name);
      // 🔒 Dec 14 2026: a website-only shop's own welcome (AUTO REPLIES) replaces the default hello
      chatCall({ action: 'info' }).then(function (r) { if (r && typeof r.ai === 'boolean') { chatAI = r.ai; chatSub(); } if (r && r.welcome && hi) { hi.textContent = r.welcome; if (hi.previousSibling && hi.previousSibling.className === 'who') hi.previousSibling.textContent = S.name; } }).catch(function () {});
      chatCall({ action: 'poll', after: '' }).then(function (r) { showMsgs(r && r.messages); }).catch(function () {});
    }
    clearInterval(pollT);
    if (S.live) pollT = setInterval(function () { if (!chat.classList.contains('on')) return clearInterval(pollT); chatCall({ action: 'poll', after: lastAt }).then(function (r) { showMsgs(r && r.messages); }).catch(function () {}); }, 7000);
  }
  document.getElementById('chatBtn').onclick = function () { if (chat.classList.contains('on')) chat.classList.remove('on'); else openChat(); };
  document.getElementById('chatX').onclick = function () { chat.classList.remove('on'); };
  var chatLastT = '', chatLastAt = 0;
  document.getElementById('chatF').onsubmit = function (e) {
    e.preventDefault();
    var i = document.getElementById('chatI'), t = i.value.trim(); if (!t) return; i.value = '';
    // 🔒 Dec 16 2026 (owner: one message went twice): the Bangla keyboard put the sent text back into the box after it was
    // emptied, so the next tap sent it again. Now the same text inside 5 s is not sent twice, and the box is emptied again
    // when the keyboard puts the sent text back.
    var now = Date.now(); if (t === chatLastT && now - chatLastAt < 5000) return; chatLastT = t; chatLastAt = now;
    [60, 250, 600].forEach(function (ms) { setTimeout(function () { if (i.value.trim() === t) i.value = ''; }, ms); });
    var mine = say(t, 'u');
    var bn = /[ঀ-৿]/.test(t);
    if (chatAI) { typing = say('• • •', 'b ty'); }
    chatCall({ action: 'send', text: t }).then(function (r) {
      if (typing) { typing.remove(); typing = null; }
      if (r && r.error) return say(r.error, 'b');
      if (r && r.reply) { seen[r.reply.id] = 1; lastAt = r.reply.created_at; keepCode(r.reply.body); say(r.reply.body, 'b', r.auto ? S.name : '🌹 MIRA'); if (window.__miraSell) window.__miraSell.after(r.reply.body, t); }
      else if (r && r.ai === false) say(bn ? 'ধন্যবাদ! আপনার মেসেজ দোকানে পৌঁছেছে, খুব শিগগির উত্তর দেওয়া হবে।' + (S.whatsapp || S.phone ? ' জরুরি হলে WhatsApp: ' + (S.whatsapp || S.phone) : '') : 'Thanks! The shop got your message and will reply soon.' + (S.whatsapp || S.phone ? ' Urgent? WhatsApp ' + (S.whatsapp || S.phone) : ''), 'b', S.name);
    }).catch(function () {
      if (typing) { typing.remove(); typing = null; }
      say(bn ? 'এখন পাঠানো গেল না। ইন্টারনেট দেখে আবার চেষ্টা করুন।' : 'Could not send now. Check the internet and try again.', 'b');
    });
    mine.title = new Date().toLocaleTimeString();
  };

  ['compositionend', 'input'].forEach(function (ev) { document.getElementById('chatI').addEventListener(ev, function () { var i = this; if (chatLastT && Date.now() - chatLastAt < 5000 && i.value.trim() === chatLastT) i.value = ''; }); }); // Dec 16 2026: keyboard put the sent text back
  // 🔒 Dec 29 2026 (owner 17:16, 17:23): the new chat box (writing, voice, products, order form) in every shop: public/shopchat/. It takes the place of chatvoice.js and mira-sell.js
  // (files stay, not loaded). Only what the bridge host-store.js needs is handed over here; the old box below the button is no longer opened.
  try {
    window.__miraHook = { P: P, S: S, st: st, LANG: LANG, add: addCart, tk: tk, cm: cm, say: say, open: openChat, close: function () { chat.classList.remove('on'); },
      x: { pass: freshTok, google: function () { location.href = SB_URL + '/auth/v1/authorize?provider=google&prompt=select_account&redirect_to=' + encodeURIComponent(authTo()); }, lang: function () { return LANG; }, url: SB_URL, key: SB_KEY, vis: vis, keepCode: keepCode, optX: optX, upr: upr, del: delFor, kg: cartKg, valid: valid, BD: BD, cs: coState, save: save, route: route, specs: function () { try { var pk = prodKind(p); return (window.ROSE_ALL_SPECS ? window.ROSE_ALL_SPECS(pk) : pk.specs) || []; } catch (e) { return []; } } } };
    var sc = document.createElement('script'); sc.src = '/shopchat/door-store.js?v=16'; sc.defer = true; document.body.appendChild(sc);
  } catch (e) {}
  counts(); route();
}
