/* 🔒 SHOPS' FRONT PAGE (owner, Dec 29 2026 17:55): the logo and name bar stays on top, the banner goes from edge to edge right under it and the search box stands on the
   banner, as in SILKZO. Only on the front page and only when it has a banner; every other page keeps the search in the bar. Scrolled past the banner → the box joins the bar. */
(function () {
  var c = document.createElement('style'); c.textContent =
    'body.tsr{overflow-x:clip}body.tsr main{padding-top:0!important}body.tsr header.top{box-shadow:none}body.tsr header.top .wrap{position:relative}' +
    'body.tsr .search,body.tsr.look2 .search{position:absolute;left:12px;right:12px;top:calc(100% + 10px);z-index:2;margin:0;height:48px;background:#fff!important;border:0!important;border-radius:12px!important;padding:0 4px 0 14px!important;box-shadow:0 4px 18px rgba(0,0,0,.22)!important}' +
    'body.tsr.dark .search{background:#16181d!important;box-shadow:0 0 0 1px #3a3f48!important}body.tsr .search button{height:44px}' +
    // 🔒 Dec 29 2026 19:53 (owner): on the banner the box is clear like water, low, with small light buttons; past the banner it is the plain box again
    'body.tsr:not(.tsd) .search,body.tsr.look2:not(.tsd) .search{height:40px;background:rgba(255,255,255,.46)!important;-webkit-backdrop-filter:blur(9px) saturate(1.3);backdrop-filter:blur(9px) saturate(1.3);border:1.5px solid rgba(255,255,255,.85)!important;border-radius:99px!important;padding:0 2px 0 12px!important;box-shadow:0 2px 12px rgba(0,0,0,.12)!important}' +
    'body.tsr:not(.tsd) .search input{color:#111;padding:6px 8px}body.tsr:not(.tsd) .search input::placeholder{color:#16181c;opacity:.92}body.tsr:not(.tsd) .search .si,body.tsr:not(.tsd) .search button,body.tsr:not(.tsd) .search button.cam{color:#111}body.tsr:not(.tsd) .search button{height:34px;width:42px}body.tsr:not(.tsd) .search #sBtn{background:rgba(255,255,255,.5)}' +
    'body.tsr:not(.tsd) .search input{background:transparent!important;border:0!important}body.tsr:not(.tsd) .search #sBtn{border-radius:99px!important}' +
    ':is(body.tsr.tsp,body.tsr.dark):not(.tsd) .search{background:rgba(14,17,22,.36)!important;border-color:rgba(255,255,255,.62)!important}:is(body.tsr.tsp,body.tsr.dark):not(.tsd) .search :is(input,.si,button,button.cam),:is(body.tsr.tsp,body.tsr.dark):not(.tsd) .search input::placeholder{color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.5)}:is(body.tsr.tsp,body.tsr.dark):not(.tsd) .search #sBtn{background:rgba(255,255,255,.22)}' +
    'body.tsr.tsd .search,body.tsr.tsd.look2 .search{left:0;right:0;top:100%;border-radius:0!important;padding:0 10px 0 22px!important;box-shadow:0 4px 10px rgba(0,0,0,.08)!important}' +
    'body.tsr :is(#view,#ssrQuick)>.slider,body.tsr .hl-hs{margin:0 calc(50% - 50vw) 12px!important;border-radius:0!important;max-width:none}body.tsr :is(#view,#ssrQuick)>.slider .slide,body.tsr .hl-hero{border-radius:0!important}' +
    'body.tsr :is(#view,#ssrQuick)>.slider:not(.picsl){height:200px}body.tsr :is(#view,#ssrQuick)>.slider:not(.picsl) .slide{padding-top:66px}' +
    'body.tsr :is(#view,#ssrQuick)>.slider .slide.pic{padding:0!important}' +
    'body.tsr .hl{display:flex;flex-direction:column}body.tsr .hl>*{min-width:0}body.tsr .hl-hs{order:-1}body.tsr .hl-hs,body.tsr .hl-hero{height:252px!important}body.tsr .hl-ht{top:76px}' +
    '@media(min-width:761px){body.tsr .search,body.tsr.look2 .search{left:50%;right:auto;width:min(1080px,calc(100% - 28px));transform:translateX(-50%);top:calc(100% + 16px);height:54px}body.tsr:not(.tsd) .search,body.tsr.look2:not(.tsd) .search{height:46px}body.tsr.tsd .search,body.tsr.tsd.look2 .search{top:100%;width:100%;left:50%}' +
    'body.tsr :is(#view,#ssrQuick)>.slider:not(.picsl){height:300px}body.tsr :is(#view,#ssrQuick)>.slider:not(.picsl) .slide{padding:84px max(24px,calc(50vw - 640px)) 20px}body.tsr .hl-hs,body.tsr .hl-hero{height:min(420px,34vw)!important}body.tsr .hl-ht{top:100px;left:max(24px,calc(50vw - 640px))}body.tsr .hl-stk{right:max(24px,calc(50vw - 640px))}}';
  document.head.appendChild(c);
  var v = document.getElementById('view'), B = document.body; if (!v) return;
  function ban() { return v.querySelector(':scope > .slider, #ssrQuick > .slider, .hl-hs'); }
  // white letters over a photo, dark ones over a light colour: the banner that is showing now decides
  function tone() { var b = ban(); if (!b || document.hidden) return; var r = b.getBoundingClientRect(), l = document.elementsFromPoint(innerWidth / 2, r.top + r.height * .6), s = null; for (var i = 0; i < l.length && !s; i++) s = l[i].closest('.slide'); if (s || b.matches('.hl-hs')) B.classList.toggle('tsp', !s || s.matches('.pic')); }
  setInterval(function () { if (B.classList.contains('tsr') && !B.classList.contains('tsd')) tone(); }, 500);
  function look() { var b = ban(); tone(); B.classList.toggle('tsr', !!b && /^#?\/?(\?.*)?$/.test(location.hash)); roll(); }
  function roll() { if (!B.classList.contains('tsr')) return B.classList.remove('tsd'); var b = ban(), h = document.querySelector('header.top'); if (b && h) B.classList.toggle('tsd', b.getBoundingClientRect().bottom < h.getBoundingClientRect().bottom + 74); }
  new MutationObserver(look).observe(v, { childList: true }); addEventListener('hashchange', look); addEventListener('scroll', roll, { passive: true }); look();
})();
