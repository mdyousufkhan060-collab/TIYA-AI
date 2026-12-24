// Dec 24 2026 23:05 (owner: big banners like CapCut's, set from their own bar in the main admin). Own file.
// The Editor's home banners: site_settings 'editor_banners' (main admin › myrosebd.com site › Editor banners, only admins write).
// Nothing saved yet → data/home-banners.json. phone = 1080 × 1080, fills the top; pc = 1600 × 533, shown whole on computers.
// The last list is kept on the device, so it shows at once and without internet.
const API = 'https://ukgwipazzjstjkdfaozg.supabase.co', KEY = 'sb_publishable_CRMgURG899vqIqUIsADWgw_p90ZliES', CK = 'mrbd-edit-home-banners';
const esc = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const link = l => /^https:\/\/[^\s"'<>]+$/i.test(l || '') ? l : 'https://www.myrosebd.com/';
function pic(u) {
  if (!u) return '';
  try { const x = new URL(u, location.origin); if (x.origin === location.origin || /(^|\.)myrosebd\.com$/.test(x.hostname)) return x.pathname + x.search; if (x.origin === API) return x.href; } catch (e) { /* skip */ }
  return '';
}
const slides = rows => (Array.isArray(rows) ? rows : []).filter(b => b && b.on !== false).map(b => ({ phone: pic(b.phone), pc: pic(b.pc), href: link(b.link), t: b.title })).filter(b => b.phone || b.pc).slice(0, 10)
  .map(b => ({ html: on => `<a class="sl hb${on ? ' on' : ''}" href="${esc(b.href)}" aria-label="${esc(b.t || 'MY ROSE BD')}"><img class="hb-p" src="${esc(b.phone || b.pc)}" alt="${esc(b.t)}"><img class="hb-b" loading="lazy" src="${esc(b.pc || b.phone)}" alt=""><img class="hb-w" loading="lazy" src="${esc(b.pc || b.phone)}" alt=""></a>` }));

export async function homeBanners(put) {
  let old = '';
  const show = rows => { const l = slides(rows); if (l.length) { document.body.classList.add('has-hb'); put(l); } };
  try { old = localStorage.getItem(CK) || ''; localStorage.removeItem('mrbd-edit-banners'); if (old) show(JSON.parse(old)); } catch (e) { /* first visit */ }
  let rows = null;
  try {
    const r = await fetch(API + '/rest/v1/site_settings?select=value&key=eq.editor_banners', { headers: { apikey: KEY } });
    if (r.ok) { const d = await r.json(); if (d[0] && Array.isArray(d[0].value)) rows = d[0].value; }
    if (!rows && r.ok) rows = await (await fetch('/edit/data/home-banners.json')).json();
  } catch (e) { /* offline: the kept list stays */ }
  if (!rows && !old) { try { rows = await (await fetch('/edit/data/home-banners.json')).json(); } catch (e) { return; } }
  if (!rows) return;
  const now = JSON.stringify(rows);
  if (now === old) return;
  try { localStorage.setItem(CK, now); } catch (e) { /* full */ }
  show(rows);
}
