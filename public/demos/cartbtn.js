/* 🔒 Jan 2 2027 09:26 (owner MD YOUSUF KHAN: the Add to cart button looks made by a machine, show it for real). Own file.
   Three looks of the card's Add to cart button: 1 stitch, 2 price tag, 3 cart that drives and becomes - 1 +. PREVIEW: store.html loads this file only when
   the address has ?cartbtn=1, 2 or 3, so no customer sees it. The real add to cart (store-app.js) does the work; this file is only look and movement. */
(function () {
  var R = window.__rose; if (!R) return;
  var K = +((location.search.match(/[?&]cartbtn=([123])/) || [])[1] || 0); if (!K) return;
  var still = false; try { still = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* old browser */ }
  var CART = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 4H5l2.4 11h10.8l2-7.5H6"/><circle cx="9" cy="19.5" r="1.6"/><circle cx="17" cy="19.5" r="1.6"/></svg>';
  var OK = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var css = document.createElement('style');
  css.textContent =
    '.cbx{position:relative;height:46px!important;overflow:hidden;font-size:14.5px!important;font-weight:700!important;letter-spacing:.1px;transition:transform .14s cubic-bezier(.3,1.6,.5,1);-webkit-tap-highlight-color:transparent;touch-action:manipulation;white-space:nowrap}' +
    '.cbx:active{transform:scale(.95)}.cbx svg{flex:none}' +
    '.cb1{background:var(--c)!important;color:#fff!important;border:0!important;gap:8px}' +
    '.cb1 .sew{position:absolute;inset:0;width:100%;height:100%}.cb1 .sew rect{fill:none;stroke:rgba(255,255,255,.72);stroke-width:1.5;stroke-dasharray:7 4.5;stroke-linecap:round}' +
    '.cb1.go .sew rect{animation:cbsew 1s cubic-bezier(.3,0,.2,1)}@keyframes cbsew{to{stroke-dashoffset:-184}}' +
    '.cb1 .in,.cb2 .in{display:flex;align-items:center;gap:8px;transition:transform .25s,opacity .2s}.cbx.sw .in{transform:translateY(-14px);opacity:0}' +
    '.cb2{background:var(--c)!important;color:#fff!important;border:0!important;clip-path:polygon(17px 0,100% 0,100% 100%,17px 100%,0 50%);padding-left:20px!important;transform-origin:15px 50%}' +
    '.cb2:before{content:"";position:absolute;left:13px;top:50%;width:9px;height:9px;margin-top:-4.5px;border-radius:50%!important;background:var(--card,#fff);box-shadow:0 0 0 2px rgba(255,255,255,.45)}' +
    '.cb2:after{content:"";position:absolute;left:31px;top:7px;bottom:7px;border-left:1.5px dashed rgba(255,255,255,.5)}' +
    '.cb2.go{animation:cbsw .95s ease-out}@keyframes cbsw{15%{transform:rotate(9deg)}35%{transform:rotate(-7deg)}55%{transform:rotate(4.5deg)}75%{transform:rotate(-2deg)}}' +
    '.cb3{background:transparent!important;border:1.5px solid var(--c)!important;color:var(--c)!important;padding:0!important;justify-content:flex-start!important;gap:0!important}' +
    '.cb3 .car{width:44px;height:100%;display:grid;place-items:center;background:var(--c);color:#fff;flex:none;position:relative;z-index:1}.cb3 .w{flex:1;text-align:center;padding:0 4px}' +
    '.cb3 .road{position:absolute;inset:0;background:var(--c);transform:translateX(-100%)}' +
    '.cbq{display:flex;height:46px;border:1.5px solid var(--c);background:var(--card,#fff)}.cbq button{width:44px;border:0;background:var(--c);color:#fff;font:700 21px/1 Arial;cursor:pointer;touch-action:manipulation;padding:0;border-radius:0}.cbq button:active{filter:brightness(.82)}' +
    '.cbq span{flex:1;display:grid;place-items:center;font-size:17px;font-weight:800;color:var(--ink,inherit);overflow:hidden}body.dark .cbq span{color:#fff}' +
    '.cbf{position:fixed;z-index:9990;pointer-events:none;left:0;top:0}.cbf img{display:block;width:100%;height:100%;object-fit:cover;box-shadow:0 10px 26px rgba(0,0,0,.28)}' +
    '#cbpick{position:fixed;left:8px;bottom:92px;z-index:9980;display:flex;background:#111827;padding:4px;gap:4px}#cbpick button{width:38px;height:38px;border:0;background:transparent;color:#fff;font:700 16px Arial;cursor:pointer;border-radius:0}#cbpick button.on{background:#fff;color:#111827}';
  document.head.appendChild(css);

  function target() {
    var l = document.querySelectorAll('nav.bottom a[href="#/cart"], #pcnav a[href="#/cart"], #hCart');
    for (var i = 0; i < l.length; i++) { var r = l[i].getBoundingClientRect(); if (r.width && r.height) return l[i]; }
    return null;
  }
  function fly(card) {
    var im = card.querySelector('.img img'), to = target(); if (still || !im || !to || !im.animate) return;
    var a = im.getBoundingClientRect(), b = to.getBoundingClientRect(), s = Math.min(a.width, a.height, 150);
    var x0 = a.left + a.width / 2 - s / 2, y0 = a.top + a.height / 2 - s / 2, x1 = b.left + b.width / 2 - s / 2, y1 = b.top + Math.min(b.height / 2, 20) - s / 2;
    var o = document.createElement('div'), n = document.createElement('div'), c = im.cloneNode(); o.className = 'cbf'; n.style.cssText = 'width:' + s + 'px;height:' + s + 'px';
    c.removeAttribute('loading'); c.removeAttribute('id'); c.removeAttribute('onerror'); n.appendChild(c); o.appendChild(n); document.body.appendChild(o);
    var up = Math.min(70, Math.max(20, y0 - 60));
    o.animate([{ transform: 'translateX(' + x0 + 'px)' }, { transform: 'translateX(' + x1 + 'px)' }], { duration: 760, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' });
    n.animate([{ transform: 'translateY(' + y0 + 'px) scale(1) rotate(0)', opacity: 1, easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: 'translateY(' + (y0 - up) + 'px) scale(.72) rotate(-8deg)', opacity: 1, offset: .32, easing: 'cubic-bezier(.55,0,.9,.6)' }, { transform: 'translateY(' + y1 + 'px) scale(.13) rotate(26deg)', opacity: .9 }], { duration: 760, fill: 'forwards' })
      .onfinish = function () { o.remove(); var t = target(); if (!t) return; var g = t.querySelector('svg') || t; g.animate([{ transform: 'none' }, { transform: 'translateY(4px) scale(1.25,.8)' }, { transform: 'translateY(-5px) rotate(-10deg)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); var i = t.querySelector('i'); if (i) i.animate([{ transform: 'scale(.4)' }, { transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration: 380 }); };
  }
  function idOf(b) { return +((b.getAttribute('onclick') || '').match(/add\((\d+)\)/) || [])[1]; }
  function inner(b) {
    b.className = b.className.replace(/ ?cb[x123]\b/g, '') + ' cbx cb' + K;
    b.innerHTML = K === 1 ? '<svg class="sew" aria-hidden="true"><rect x="4.5" y="4.5" width="0" height="37"/></svg><span class="in">' + CART + 'Add to cart</span>' : K === 2 ? '<span class="in" style="margin-left:14px">Add to cart</span>' : '<span class="road"></span><span class="car">' + CART + '</span><span class="w">Add to cart</span>';
    if (K === 1) { var w = b.offsetWidth; if (w) b.querySelector('rect').setAttribute('width', w - 9); }
  }
  function step(b) { // look 3: how many are in the cart, on the card itself
    var id = idOf(b), n = R.have(id), q = b.nextElementSibling; q = q && q.className === 'cbq' ? q : null;
    if (K !== 3 || !n) { b.style.display = ''; if (q) q.remove(); return; }
    if (!q) { q = document.createElement('div'); q.className = 'cbq'; q.innerHTML = '<button type="button" aria-label="Less">−</button><span></span><button type="button" aria-label="More">+</button>'; b.parentNode.insertBefore(q, b.nextSibling);
      q.children[0].onclick = function () { R.less(id); num(q, -1); all(); }; q.children[2].onclick = function () { var h = R.have(id); R.add(id); if (R.have(id) > h) { num(q, 1); fly(b.closest('.card')); } all(); }; }
    b.style.display = 'none'; q.children[1].textContent = n;
  }
  function num(q, d) { var s = q.children[1]; if (!still && s.animate) s.animate([{ transform: 'translateY(' + (d > 0 ? 16 : -16) + 'px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'cubic-bezier(.3,1.5,.5,1)' }); }
  function all(force) { [].forEach.call(document.querySelectorAll('.card .btn2'), function (b) { if (force || !b.classList.contains('cbx')) inner(b); if (!b.__busy) step(b); }); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.cbx'); if (!b) return;
    if (b.__busy) { e.stopPropagation(); e.preventDefault(); return; }
    var id = idOf(b), had = R.have(id); b.__busy = 1;
    setTimeout(function () { // the shop has put it in (or said no: out of stock)
      b.__busy = 0; if (R.have(id) <= had) return;
      fly(b.closest('.card'));
      if (K === 3) { var c = b.querySelector('.car'), r = b.querySelector('.road'); if (still || !c || !c.animate) return step(b); b.__busy = 1; var go = b.clientWidth - 44, T = { duration: 560, easing: 'cubic-bezier(.5,-.15,.3,1)', fill: 'forwards' };
        c.animate([{ transform: 'none' }, { transform: 'translateX(' + go + 'px)' }], T); r.animate([{ transform: 'translateX(-100%)' }, { transform: 'translateX(-22px)' }], T).onfinish = function () { b.__busy = 0; inner(b); step(b); var q = b.nextElementSibling; if (q && q.className === 'cbq') num(q, 1); }; return; }
      b.classList.remove('go'); void b.offsetWidth; b.classList.add('go');
      var s = b.querySelector('.in'); var say = function (h) { b.classList.add('sw'); setTimeout(function () { s.innerHTML = h; b.classList.remove('sw'); }, 190); };
      say((K === 1 ? OK : '') + 'Added'); clearTimeout(b.__t); b.__t = setTimeout(function () { say((K === 1 ? CART : '') + 'Add to cart'); }, 1700);
    }, 0);
  }, true); // before the shop's own onclick, to know how many there were
  var wait = 0; new MutationObserver(function () { if (!wait) wait = requestAnimationFrame(function () { wait = 0; all(); }); }).observe(document.body, { childList: true, subtree: true });
  all();
  var pick = document.createElement('div'); pick.id = 'cbpick'; pick.innerHTML = '<button type="button">1</button><button type="button">2</button><button type="button">3</button>'; document.body.appendChild(pick);
  function mark() { [].forEach.call(pick.children, function (x, i) { x.className = i + 1 === K ? 'on' : ''; }); }
  [].forEach.call(pick.children, function (x, i) { x.onclick = function () { K = i + 1; mark(); all(true); }; }); mark();
})();
