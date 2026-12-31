// 🔒 Dec 31 2026 21:22 (owner: "এরকম করো … SILKZO-র মতো, ওখানে ডাবল, এখানে সিঙ্গেল"): the category boxes on every shop's home = the picture alone in a rounded box, the name small under it, some room above, one row.
// Own file, packed into shop-a.js. A category without a picture and "More": the shop's colour with its sign. Undo: take 'demos/catpic' out of scripts/shop-pack.mjs.
(function () {
  var s = document.createElement('style'); s.id = 'catpic';
  s.textContent = 'body .cats{gap:12px!important;padding:20px 6px 6px;flex-wrap:nowrap}'
    + 'body .cats .cat{flex:0 0 72px;width:72px;height:auto;padding:0;border:0;background:none;box-shadow:none;overflow:visible;gap:6px;justify-content:flex-start;align-items:stretch;text-align:center;font-size:12.5px;font-weight:700;line-height:1.2;color:var(--ink)}'
    + 'body .cats:not(.wrapall) .cat:first-child{margin-left:auto}body .cats:not(.wrapall) .cat:last-child{margin-right:auto}'
    + 'body .cats .cat .ci{position:relative;display:grid;place-items:center;width:100%;height:auto;aspect-ratio:1;border-radius:14px!important;overflow:hidden;font-size:34px;background:color-mix(in srgb,var(--c) 16%,var(--card))}'
    + 'body .cats .cat .ci img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:14px!important;transition:transform .35s}'
    + 'body .cats .cat.more .ci{background:var(--c)}body .cats .cat .ci svg{width:34px;height:34px;color:#fff}'
    + 'body .cats.wrapall .cat{width:auto}body.dark .cats .cat{background:none!important;border:0!important}'
    + '@media (hover:hover){body .cats .cat:hover .ci img{transform:scale(1.06)}}'
    + '@media (min-width:761px){body .cats{gap:20px!important;padding-top:26px}body .cats .cat{flex-basis:112px;width:112px;font-size:14.5px;gap:8px}body .cats .cat .ci,body .cats .cat .ci img{border-radius:18px!important}body .cats .cat .ci{font-size:50px}}';
  document.head.appendChild(s);
})();
