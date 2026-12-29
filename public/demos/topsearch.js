/* 🔒 SHOPS' FRONT PAGE (owner, Dec 29 2026 17:55): the logo and name bar stays on top, the banner goes from edge to edge right under it and the search box stands on the
   banner, as in SILKZO. Only on the front page and only when it has a banner; every other page keeps the search in the bar. Scrolled past the banner → the box joins the bar. */
(function () {
  var c = document.createElement('style'); c.textContent =
    'body.tsr{overflow-x:clip}body.tsr main{padding-top:0!important}body.tsr header.top{box-shadow:none}body.tsr header.top .wrap{position:relative}' +
    'body.tsr .search,body.tsr.look2 .search{position:absolute;left:12px;right:12px;top:calc(100% + 10px);z-index:2;margin:0;height:48px;background:#fff!important;border:0!important;border-radius:12px!important;padding:0 4px 0 14px!important;box-shadow:0 4px 18px rgba(0,0,0,.22)!important}' +
    'body.tsr.dark .search{background:#16181d!important;box-shadow:0 0 0 1px #3a3f48!important}body.tsr .search button{height:44px}' +
    'body.tsr.tsd .search,body.tsr.tsd.look2 .search{left:0;right:0;top:100%;border-radius:0!important;padding:0 10px 0 22px!important;box-shadow:0 4px 10px rgba(0,0,0,.08)!important}' +
    'body.tsr :is(#view,#ssrQuick)>.slider,body.tsr .hl-hs{margin:0 calc(50% - 50vw) 12px!important;border-radius:0!important;max-width:none}body.tsr :is(#view,#ssrQuick)>.slider .slide,body.tsr .hl-hero{border-radius:0!important}' +
    'body.tsr :is(#view,#ssrQuick)>.slider:not(.picsl){height:200px}body.tsr :is(#view,#ssrQuick)>.slider:not(.picsl) .slide{padding-top:66px}' +
    'body.tsr :is(#view,#ssrQuick)>.slider .slide.pic{padding:0!important}' +
    'body.tsr .hl{display:flex;flex-direction:column}body.tsr .hl>*{min-width:0}body.tsr .hl-hs{order:-1}body.tsr .hl-hs,body.tsr .hl-hero{height:252px!important}body.tsr .hl-ht{top:76px}' +
    '@media(min-width:761px){body.tsr .search,body.tsr.look2 .search{left:50%;right:auto;width:min(1080px,calc(100% - 28px));transform:translateX(-50%);top:calc(100% + 16px);height:54px}body.tsr.tsd .search,body.tsr.tsd.look2 .search{top:100%;width:100%;left:50%}' +
    'body.tsr :is(#view,#ssrQuick)>.slider:not(.picsl){height:300px}body.tsr :is(#view,#ssrQuick)>.slider:not(.picsl) .slide{padding:84px max(24px,calc(50vw - 640px)) 20px}body.tsr .hl-hs,body.tsr .hl-hero{height:min(420px,34vw)!important}body.tsr .hl-ht{top:100px;left:max(24px,calc(50vw - 640px))}body.tsr .hl-stk{right:max(24px,calc(50vw - 640px))}}';
  document.head.appendChild(c);
  var v = document.getElementById('view'), B = document.body; if (!v) return;
  function ban() { return v.querySelector(':scope > .slider, #ssrQuick > .slider, .hl-hs'); }
  function look() { var b = ban(); B.classList.toggle('tsr', !!b && /^#?\/?(\?.*)?$/.test(location.hash)); roll(); }
  function roll() { if (!B.classList.contains('tsr')) return B.classList.remove('tsd'); var b = ban(), h = document.querySelector('header.top'); if (b && h) B.classList.toggle('tsd', b.getBoundingClientRect().bottom < h.getBoundingClientRect().bottom + 74); }
  new MutationObserver(look).observe(v, { childList: true }); addEventListener('hashchange', look); addEventListener('scroll', roll, { passive: true }); look();
})();
