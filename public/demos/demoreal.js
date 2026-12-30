// Dec 30 2026 (owner 22:26, 22:27): a demo shop's front page is the SAME page a real shop has (IYABD, SHAD SODAI): store-app home() draws both.
// This small file only gives that page the demo's own banner photos and its best products first. Real shops never load it (store.html).
// The older look stays in humanlook.js; to bring it back take the script line for this file out of store.html.
(function () {
  window.__demoReal = function (key, S, P) {
    var h = window.__human && window.__human.look && window.__human.look(key); if (!h) return null;
    var OI = S.__oldIdx || null, MO = S.__hlMore || [], hf = S.__hlFirst || 0, seen = {}, top = [];
    var put = function (p) { if (p && p.img && !seen[p.id]) { seen[p.id] = 1; top.push(p); } };
    MO.slice(0, hf).forEach(function (x) { put(P[x[0]]); });
    h.list.forEach(function (x) { put(P[OI && OI[x[0]] != null ? OI[x[0]] : x[0]]); });
    P.forEach(put);
    // New Arrivals: four products of four different kinds, none of them already shown above
    var kinds = {}, first = {}, fresh = [];
    top.slice(0, 8).forEach(function (p) { first[p.id] = 1; });
    top.slice().reverse().forEach(function (p) { if (fresh.length < 4 && !first[p.id] && !kinds[p.cat]) { kinds[p.cat] = 1; fresh.push(p); } });
    var ban = (h.slides || []).map(function (x) { return { img: x[0], h: x[2], sub: x[1] }; });
    return { banners: ban.length ? ban : S.banners, top: top, fresh: fresh.length === 4 ? fresh : top.slice(-4) };
  };
})();
