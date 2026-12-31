/* 🔒 Dec 31 2026 16:11 (owner MD YOUSUF KHAN: "আঙুলটা অনেক বড় করে দেখাও যেন মানুষ বুঝে কোথায় যাবে … প্রত্যেকটা জিনিস আঙুল দিয়ে দিয়ে দেখাও"). Own file, no login, no data.
   THE BIG HAND: everything else goes dim, the one button to press stays bright inside a beating frame, a big hand points at it, big words say what to do.
   One guide in five steps for a NEW shop owner: 1 Account · 2 the admin app · 3 into the admin · 4 name and number · 5 first products.
   Used by ownerdoor.js (shop), shop-admin.html (install page) and src/lib/bigHand.ts (admin). The dim part never catches a press, so nobody is locked in.
   __bigHand({ key, step, title, words, target(), voice?, skip? , onSkip? }) → true when shown. Seen (key) = never again on this phone. */
(function () {
  if (window.__bigHand) return;
  var V = 'https://ukgwipazzjstjkdfaozg.supabase.co/storage/v1/object/public/guide/start1/', now = null, aud = null, TOTAL = '৫', BN = '০১২৩৪৫';
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set = function (k) { try { localStorage.setItem(k, '1'); } catch (e) {} };
  var css = document.createElement('style');
  css.textContent = '.bh,.bh *{border-radius:0!important;box-sizing:border-box}.bh-h{position:fixed;z-index:99990;pointer-events:none;box-shadow:0 0 0 200vmax rgba(8,8,14,.74);outline:4px solid #fff;outline-offset:0;transition:left .15s,top .15s}' +
    '.bh-h:after{content:"";position:absolute;inset:-4px;border:4px solid #ffcf3f;animation:bhp 1.3s ease-out infinite}@keyframes bhp{0%{inset:-4px;opacity:1}100%{inset:-26px;opacity:0}}' +
    '.bh-f{position:fixed;z-index:99992;width:112px;height:112px;pointer-events:none;filter:drop-shadow(0 6px 8px rgba(0,0,0,.55))}.bh-f svg{width:100%;height:100%;display:block;animation:bhm 1s ease-in-out infinite}.bh-f.up svg{animation-name:bhu}@keyframes bhm{50%{transform:translateY(16px)}}@keyframes bhu{50%{transform:translateY(-16px)}}' +
    '.bh-c{position:fixed;z-index:99991;left:14px;right:14px;max-width:470px;margin:0 auto;background:#fff;color:#14141a;padding:18px 18px 16px;font-family:"Noto Sans Bengali","Hind Siliguri",system-ui,sans-serif;text-align:left}.bh-c em{display:inline-block;font-style:normal;font-size:15px;font-weight:700;background:#c21f66;color:#fff;padding:3px 11px;margin:0 0 9px}.bh-c b{display:block;font-size:25px;line-height:1.35;font-weight:800;margin:0 0 5px;color:inherit}.bh-c p{margin:0;font-size:18px;line-height:1.55;color:#3f3f4a}' +
    '.bh-r{display:flex;gap:10px;margin-top:14px}.bh-r button{flex:1;min-height:50px;font:700 17px "Noto Sans Bengali","Hind Siliguri",system-ui,sans-serif;border:1.5px solid #9a9aa6;background:none;color:inherit;cursor:pointer}.dark .bh-c,body.dark .bh-c{background:#17171b;color:#fff;border:1px solid #4a4a55}.dark .bh-c p,body.dark .bh-c p{color:#d3d3db}@media(max-width:359px){.bh-c b{font-size:21px}.bh-c p{font-size:16px}}@media(prefers-reduced-motion:reduce){.bh-h:after,.bh-f svg{animation:none}}';
  document.head.appendChild(css);
  var HAND = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M19 4a4 4 0 0 1 4 4v13l2-.4a4 4 0 0 1 4 2 4 4 0 0 1 4.500 1.200A4 4 0 0 1 40 27v7c0 6-4.500 10-10.500 10H26c-4 0-6.800-1.700-9-5l-6.300-9.400c-1.700-2.700 1.300-5.700 4-4l.3.200V8a4 4 0 0 1 4-4Z" fill="#ffd9b8" stroke="#14141a" stroke-width="2.400" stroke-linejoin="round"/><path d="M29 22v5M33.500 24v4" stroke="#14141a" stroke-width="2" stroke-linecap="round"/></svg>';
  function close() { if (aud) { aud.pause(); aud = null; } if (!now) return; cancelAnimationFrame(now.raf); now.els.forEach(function (x) { x.remove(); }); now.t.removeEventListener('click', now.hit, true); now = null; }
  window.__bigHandOff = close;
  window.__bigHand = function (o) {
    if (now || get(o.key)) return false;
    var t = o.target(); if (!t || !t.getBoundingClientRect().width) return false;
    t.scrollIntoView({ block: 'center' });
    var hole = document.createElement('div'), fin = document.createElement('div'), c = document.createElement('div');
    hole.className = 'bh bh-h'; fin.className = 'bh bh-f'; c.className = 'bh bh-c'; c.setAttribute('role', 'status'); fin.innerHTML = HAND;
    c.innerHTML = '<em></em><b></b><p></p><div class="bh-r"></div>';
    c.children[0].textContent = 'ধাপ ' + BN[o.step] + ' / ' + TOTAL; c.children[1].textContent = o.title; c.children[2].textContent = o.words;
    var row = c.children[3], btn = function (txt, f) { var b = document.createElement('button'); b.type = 'button'; b.textContent = txt; b.onclick = f; row.appendChild(b); };
    if (o.voice !== undefined) btn('শুনুন', function () {
      if (aud) { aud.pause(); aud = null; return; }
      fetch(V + 'files.json').then(function (x) { return x.json(); }).then(function (f) { aud = new Audio(V + f[o.voice]); aud.onended = function () { aud = null; }; return aud.play(); }).catch(function () { aud = null; });
    });
    btn(o.skip || 'বুঝেছি', function () { set(o.key); close(); if (o.onSkip) setTimeout(o.onSkip, 60); });
    var hit = function () { set(o.key); setTimeout(close, 0); };
    t.addEventListener('click', hit, true);
    [hole, c, fin].forEach(function (x) { document.body.appendChild(x); });
    now = { els: [hole, c, fin], t: t, hit: hit, raf: 0 };
    var last = '';
    (function place() { // follows the button when the page moves; gone with it
      if (!now) return; now.raf = requestAnimationFrame(place);
      if (!t.isConnected) return close();
      var r = t.getBoundingClientRect(), k = [r.left, r.top, r.width, r.height, innerWidth, innerHeight, c.offsetHeight].map(Math.round).join(); if (k === last) return; last = k;
      var W = innerWidth, H = innerHeight, p = 5, h = c.offsetHeight, F = 112;
      hole.style.cssText = 'left:' + (r.left - p) + 'px;top:' + (r.top - p) + 'px;width:' + (r.width + 2 * p) + 'px;height:' + (r.height + 2 * p) + 'px';
      var above = r.top - F - h - 12 > 4 || r.top > H - r.bottom; // the card and the hand stand where there is room; the finger always touches the button
      fin.className = 'bh bh-f' + (above ? '' : ' up'); fin.firstChild.style.transform = '';
      fin.style.transform = above ? 'rotate(180deg)' : 'none';
      fin.style.left = Math.max(2, Math.min(W - F - 2, r.left + r.width / 2 - F * (above ? .58 : .42))) + 'px';
      fin.style.top = (above ? r.top - F - 2 : r.bottom + 2) + 'px';
      c.style.top = Math.max(8, Math.min(H - h - 8, above ? r.top - F - h - 8 : r.bottom + F + 8)) + 'px';
      if (W > 900) { var x = Math.max(14, Math.min(W - 484, r.left + r.width / 2 - 235)); c.style.left = x + 'px'; c.style.right = 'auto'; c.style.width = '470px'; } else c.style.cssText = 'top:' + c.style.top;
    })();
    return true;
  };
})();
