/* 🔒 ONE COMPUTER + ONE PHONE on /demos (owner MD YOUSUF KHAN, Jan 2 2027 16:27: "এখানে একটা মোবাইলের সাইট, একটা পিসি দেখানোর কথা ছিল"). The same two real pictures of each shop as on /start
   (StartScreens.tsx, public/start-pc/<shop>.webp and <shop>-phone.webp), in place of the nine drawn cards of Dec 11. Small pictures, loaded only when near: the page opens faster than before. Own file. */
(function () {
  var css = document.createElement('style');
  css.textContent = '.twv{display:flex;align-items:flex-end;gap:clamp(8px,2.2vw,26px);margin-top:6px}.twv a{display:block;color:inherit;min-width:0}.twv .pc{flex:3.52 1 0}.twv .ph{flex:1 1 0}' +
    '.twv .sc{background:#17181d;padding:clamp(4px,.7vw,9px);box-shadow:0 14px 34px rgba(109,15,63,.2)}.twv .ph .sc{padding:clamp(3px,.5vw,7px)}.twv img{display:block;width:100%;height:auto;background:#f9d5e3}.twv .pc img{aspect-ratio:1093/649}.twv .ph img{aspect-ratio:335/726}' +
    '.twv .ft{height:clamp(7px,1.2vw,16px);width:24%;margin:0 auto;background:#2a2c34;clip-path:polygon(16% 0,84% 0,100% 100%,0 100%)}.twv small{display:block;text-align:center;margin-top:8px;font:700 clamp(12px,1.1vw,14px) "Noto Sans Bengali","Hind Siliguri",Poppins,sans-serif;color:var(--m)}' +
    '@media(max-width:640px){.twv{gap:10px}.twv .pc{flex:2.5 1 0}}';
  document.head.appendChild(css);
  window.ROSE_TWO_VIEW = function (k, name) {
    var u = '/demos/store.html?s=' + k;
    return '<div class="twv"><a class="pc" href="' + u + '"><div class="sc"><img loading="lazy" width="1093" height="649" src="/start-pc/' + k + '.webp" alt="' + name + ' কম্পিউটারে"></div><div class="ft"></div><small>কম্পিউটারে</small></a>' +
      '<a class="ph" href="' + u + '"><div class="sc"><img loading="lazy" width="335" height="726" src="/start-pc/' + k + '-phone.webp" alt="' + name + ' মোবাইলে"></div><small>মোবাইলে</small></a></div>';
  };
})();
