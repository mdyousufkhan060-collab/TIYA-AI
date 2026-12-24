// Dec 24 2026 22:57 (owner: "দোকানের অ্যাডমিনের ব্যানার এখানে বসবে, আমরা বদলালে এখানেও বদলাবে"). Own file.
// The Editor's home banner = the same banners as every shop admin (table shop_banners, set in main admin › All Shops Banner).
// Any picture size fits by itself: the whole picture is shown, the space around it is filled with the same picture, blurred.
// The last list is kept on the phone, so it shows at once and without internet. No banner set → the Editor's own text slides.
const API = 'https://ukgwipazzjstjkdfaozg.supabase.co', KEY = 'sb_publishable_CRMgURG899vqIqUIsADWgw_p90ZliES', CK = 'mrbd-edit-banners';
const esc = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// a shop admin's own page ("tab:…") → the page about it that everyone can open
const TAB = { shield: '/courier-fraud-check', delivery: '/courier-management', print: '/invoice-generator', orders: '/order-management', askrose: '/app', autopilot: '/app', plan: '/pricing' };
function link(l) {
  l = String(l || '').trim();
  if (l.startsWith('tab:')) return 'https://www.myrosebd.com' + (TAB[l.slice(4)] || '/start');
  if (/^https:\/\//i.test(l)) return l;
  if (/^\/(?!\/)/.test(l)) return 'https://www.myrosebd.com' + l;
  return 'https://www.myrosebd.com/start';
}
function pic(u) {
  try { const x = new URL(u, location.origin); if (/(^|\.)myrosebd\.com$/.test(x.hostname)) return x.pathname + x.search; if (x.origin === API) return x.href; } catch (e) { /* skip */ }
  return '';
}
const slides = rows => (Array.isArray(rows) ? rows : []).map(b => ({ img: pic(b.image_url), href: link(b.link), t: b.title })).filter(b => b.img).slice(0, 12)
  .map(b => ({ html: on => `<a class="sl sb${on ? ' on' : ''}" href="${esc(b.href)}" aria-label="${esc(b.t || 'MY ROSE BD')}"><img class="sb-b" src="${esc(b.img)}" alt=""><img class="sb-f" src="${esc(b.img)}" alt="${esc(b.t)}"></a>` }));

export async function shopBanners(put) {
  let old = '';
  const show = rows => { const l = slides(rows); document.body.classList.toggle('has-sb', l.length > 0); if (l.length) put(l); };
  try { old = localStorage.getItem(CK) || ''; if (old) show(JSON.parse(old)); } catch (e) { /* first visit */ }
  try {
    const r = await fetch(API + '/rest/v1/shop_banners?select=image_url,title,link&active=eq.true&order=sort', { headers: { apikey: KEY } });
    if (!r.ok) return;
    const now = JSON.stringify(await r.json());
    if (now === old) return;
    try { localStorage.setItem(CK, now); } catch (e) { /* full */ }
    show(JSON.parse(now));
  } catch (e) { /* offline: the kept list stays */ }
}
