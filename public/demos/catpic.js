// 🔒 Dec 31 2026 21:08 (owner: "সাদা অংশ যেন না থাকে, পুরোটা যেন একটা ইমেজের উপরে লেখা হয়"): the category boxes on every shop's home = one full picture with the name on it, no white.
// Own file, packed into shop-a.js. A category without a picture: the shop's colour with its sign big in the middle, the name in the same place. Undo: take 'demos/catpic' out of scripts/shop-pack.mjs.
(function () {
  var s = document.createElement('style'); s.id = 'catpic';
  s.textContent = 'body .cats{gap:7px;padding:2px 0}'
    + 'body .cats .cat{position:relative;isolation:isolate;flex:1 0 104px;height:128px;padding:0 7px 9px;border:0;overflow:hidden;gap:0;background:var(--c,#334155);color:#fff;justify-content:flex-end;align-items:stretch;text-align:left;font-size:13.5px;font-weight:700;line-height:1.2;text-shadow:0 1px 3px rgba(0,0,0,.75);box-shadow:0 3px 10px rgba(15,23,42,.18);word-break:break-word}'
    + 'body .cats .cat .ci{position:absolute;inset:0;z-index:-1;width:100%;height:100%;font-size:46px;padding-bottom:26px}'
    + 'body .cats .cat .ci img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .35s}'
    + 'body .cats .cat .ci::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 38%,rgba(0,0,0,.78) 100%)}'
    + 'body .cats .cat.more .ci{background:none;color:#fff}body .cats .cat .ci svg{width:44px;height:44px;color:#fff}'
    + '@media (hover:hover){body .cats .cat:hover .ci img{transform:scale(1.06)}}'
    + '@media (min-width:761px){body .cats .cat{flex-basis:130px;height:170px;font-size:15.5px;padding:0 12px 13px}body .cats .cat .ci{font-size:60px;padding-bottom:34px}}';
  document.head.appendChild(s);
})();
