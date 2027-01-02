/* 🔒 Jan 2 2027 11:07-11:18 (owner MD YOUSUF KHAN, demo "Size button demo": "কালো দাগটা সরাও, চাপ দিলে যেন ডায়নামিকভাবে বোঝা যায় … চার্ট আর নিচের কিছুই পরিবর্তন হবে না"). Own file. LOCKED.
   Only the size buttons of a product page, the same in every shop, SILKZO too: equal boxes with just S M L, no black line; a press fills the box with pink from the finger on.
   The weight under each size goes away only where the size chart below already shows it. The chart, the quantity and everything under it stay as they are.
   Two or more sizes: nobody has chosen for the customer. Add to cart / Buy now without a size asks for one first (as SILKZO always did). Other choices (500 g, 1 kg …) keep their first one.
   11:36 (owner): more than five sizes: the boxes do not get small, they are pulled left and right (a piece of the next one shows); the pressed one comes to the middle.
   Quantity in every shop looks as in SILKZO: the word on top, a rounded box with - 1 + under it. What the buttons do is the shop's own work.
   If this file is ever missing the shop sells on as before: store-app.js still holds the first size. */
(function () {
  if (window.__sizebtn || !document.body) return; window.__sizebtn = 1;
  var bn = function () { return window.MRF_UI ? !(window.MRF_LANG && window.MRF_LANG.en) : /[\u0980-\u09FF]/.test((document.getElementById('addBtn2') || {}).textContent || ''); };
  var still = false; try { still = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* old browser */ }
  var G = 'linear-gradient(100deg,#f0127a,#f4344c)', s = document.createElement('style'); s.textContent =
    'body .szb.szb.szb{display:flex;flex-wrap:wrap;gap:9px;overflow:visible;padding:0}body .szb.szb.szb.eq{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));max-width:calc(var(--n)*86px)}' +
    'body .szb.szb.szb button{position:relative;isolation:isolate;overflow:hidden;min-width:0;min-height:52px;height:auto;padding:6px 14px;border:1.5px solid #e1e3e9!important;border-radius:14px!important;background:#f7f7f9!important;color:#15171c!important;font-size:16px;font-weight:700;line-height:1.2;text-align:center;box-shadow:none;transition:transform .16s cubic-bezier(.3,1.6,.5,1),box-shadow .25s,color .18s;-webkit-tap-highlight-color:transparent;touch-action:manipulation}' +
    'body .szb.szb.szb.pull{display:grid;grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:min(calc((100% - 36px)/4.6),78px);max-width:none;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;overscroll-behavior-x:contain;touch-action:auto;cursor:grab;padding:7px 12px 18px!important;margin:-7px -12px -18px!important;scroll-padding:12px}.szb.pull::-webkit-scrollbar{display:none}body .szb.szb.szb.pull button{touch-action:auto}' +
    'body #opts.szb.szb.pull{margin:0 -12px -5px!important}' +
    'body .szq.szq{flex-wrap:wrap;gap:9px 14px!important}body .szq.szq>b{width:100%}body .szq.szq .qty{display:flex;align-items:center;height:48px;width:160px;border:1.5px solid #e1e3e9!important;border-radius:14px!important;overflow:hidden;background:transparent!important}body .szq.szq .qty button{flex:1;height:100%;width:auto;border:0!important;border-radius:0!important;background:transparent!important;font-size:22px;line-height:1;color:inherit;touch-action:manipulation;transition:background .15s,color .15s,transform .15s}body .szq.szq .qty button:active{background:#f0127a!important;color:#fff!important}body .szq.szq .qty span{flex:1;width:auto;text-align:center;font-size:17px;font-weight:700;border:0!important;background:transparent!important}.dark .szq.szq .qty{border-color:#363841!important}' +
    'body .szb.szb.szb.eq button{padding:6px 2px}body .szb.szb.szb button b{font-size:16px;display:block}body .szb.nokg .szg{display:none!important}' +
    'body .szb.szb.szb button::before{content:"";position:absolute;z-index:-1;left:var(--x,50%);top:var(--y,50%);width:240%;aspect-ratio:1;border-radius:50%!important;background:' + G + ';transform:translate(-50%,-50%) scale(0)}' +
    'body .szb.szb.szb button:active{transform:scale(.92)}' +
    'body .szb.szb.szb button.on{color:#fff!important;border-color:transparent!important;background:' + G + ' border-box!important;box-shadow:0 7px 16px -6px rgba(240,18,122,.6)}body .szb.szb.szb button.on small{color:#fff!important}' +
    'body .szb.szb.szb button.on.go{background:#f7f7f9!important;animation:szpop .42s}body .szb.szb.szb button.on.go::before{animation:szfill .42s cubic-bezier(.2,.8,.3,1) forwards}' +
    '.dark .szb.szb.szb button{background:#1b1c20!important;color:#f4f4f6!important;border-color:#363841!important}.dark .szb.szb.szb button.on{background:' + G + ' border-box!important}.dark .szb.szb.szb button.on.go{background:#1b1c20!important}' +
    'body .szb.szb.szb.need button{border-color:#e9146f!important}.szn{color:#d60f5f;font-weight:700;font-size:13.5px;margin-top:8px}.dark .szn{color:#ff6aa5}.szv{color:#d60f5f}.dark .szv{color:#ff6aa5}' +
    '@keyframes szfill{to{transform:translate(-50%,-50%) scale(1)}}@keyframes szpop{40%{transform:scale(1.09)}70%{transform:scale(.97)}}' +
    '@media(prefers-reduced-motion:reduce){body .szb button,body .szb button::before{animation:none!important;transition:none!important}body .szb.szb.szb button.on.go{background:' + G + '!important}}';
  document.head.appendChild(s);
  var label = function (o) { var h = o.previousElementSibling; return h && h.querySelector('b'); };
  function say(o) { // "Size: M" beside the heading (SILKZO writes its own)
    var l = label(o), on = o.querySelector('.on'), v = l && l.querySelector('.szv'); if (!l || o.id !== 'opts') return;
    if (!v) { v = document.createElement('span'); v.className = 'szv'; l.appendChild(v); } var w = on ? ': ' + on.dataset.v : ''; if (v.textContent !== w) v.textContent = w;
  }
  var at = { h: '', l: 0 }; // where they were pulled to: SILKZO draws them again after every press
  function hand(o) { // a computer's mouse pulls them too
    if (at.h !== location.hash) at = { h: location.hash, l: 0 };
    o.scrollLeft = at.l; o.addEventListener('scroll', function () { if (o.isConnected) at = { h: location.hash, l: o.scrollLeft }; }, { passive: true });
    var x0 = null, l0 = 0, far = 0;
    o.addEventListener('mousedown', function (e) { x0 = e.clientX; l0 = o.scrollLeft; far = 0; });
    window.addEventListener('mousemove', function (e) { if (x0 === null || !o.isConnected) return; if (!e.buttons) { x0 = null; return; } var d = e.clientX - x0; if (Math.abs(d) > 6) far = 1; if (far) o.scrollLeft = l0 - d; });
    o.addEventListener('click', function (e) { if (far) { e.stopPropagation(); e.preventDefault(); far = 0; } }, true);
  }
  function dress() {
    var q = document.getElementById('qm'), qr = q && q.parentNode.parentNode; if (qr && !qr.classList.contains('szq')) qr.classList.add('szq');
    [].forEach.call(document.querySelectorAll('#opts,#buy .op'), function (o) {
      if (o.__sz) return; o.__sz = 1; var B = [].slice.call(o.children), val = function (b) { return b.dataset.v || b.dataset.opt || ''; }; if (!B.length) return;
      var short = B.every(function (b) { return val(b).length < 6; }), n = B.length;
      B.forEach(function (b) { [].forEach.call(b.querySelectorAll('small'), function (k) { if (/kg\s*$/.test(k.textContent)) k.className = 'szg'; }); b.setAttribute('aria-pressed', b.classList.contains('on')); });
      var chart = document.querySelector('.p2t tr[data-s]'), kg = o.querySelector('.szg'), inChart = chart && /kg|কেজি/.test((chart.closest('table').tHead || {}).textContent || '');
      o.classList.add('szb'); if (kg && inChart) o.classList.add('nokg');
      if (short && !(kg && !inChart)) { o.classList.add('eq'); if (n > 5) { o.classList.add('pull'); hand(o); } else o.style.setProperty('--n', Math.max(n, 4)); }
      var h = o.nextElementSibling; if (h && h.className === 'szhint') h.remove();
      if (o.id === 'opts' && n > 1 && /size|সাইজ/i.test((label(o) || {}).textContent || '')) { // nothing chosen yet
        o.__ask = 1; B.forEach(function (b) { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); }); if (chart) [].forEach.call(document.querySelectorAll('.p2t tr.on'), function (t) { t.className = ''; });
      }
      say(o);
    });
  }
  function press(x, y, left) { // after the shop has marked the new one (SILKZO draws them all again)
    dress(); var o = document.querySelector('#opts,#buy .op'), on = o && o.querySelector('.on'); if (!on) return;
    [].forEach.call(o.children, function (b) { b.classList.remove('go'); b.setAttribute('aria-pressed', b === on); }); o.classList.remove('need'); var m = document.getElementById('szn'); if (m) m.remove(); say(o);
    if (o.classList.contains('pull')) { o.scrollLeft = left; o.scrollTo({ left: on.offsetLeft - o.offsetLeft - (o.clientWidth - on.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' }); }
    var r = on.getBoundingClientRect(); if (x) { on.style.setProperty('--x', x - r.left + 'px'); on.style.setProperty('--y', y - r.top + 'px'); }
    if (!still) { void on.offsetWidth; on.classList.add('go'); setTimeout(function () { on.classList.remove('go'); }, 430); }
  }
  window.addEventListener('click', function (e) { // before everybody else
    var t = e.target.closest ? e.target : null; if (!t) return;
    if (t.closest('.szb button')) { var x = e.clientX, y = e.clientY, l = t.closest('.szb').scrollLeft; setTimeout(function () { press(x, y, l); }, 0); return; }
    if (!t.closest('#addBtn2,#buyBtn2,#bbAdd,#bbBuy')) return;
    var o = document.getElementById('opts'); if (!o || !o.__ask || o.querySelector('.on')) return;
    e.stopPropagation(); e.preventDefault(); o.classList.add('need');
    if (!document.getElementById('szn')) { var m = document.createElement('div'); m.id = 'szn'; m.className = 'szn'; m.setAttribute('role', 'alert'); m.textContent = bn() ? 'আগে সাইজ বাছুন' : 'Please choose a size first'; o.parentNode.insertBefore(m, o.nextSibling); }
    o.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });
    if (!still && o.animate) o.animate([0, -7, 7, -5, 5, 0].map(function (d) { return { transform: 'translateX(' + d + 'px)' }; }), { duration: 420, delay: 180 });
  }, true);
  var wait = 0; new MutationObserver(function () { if (!wait) wait = requestAnimationFrame(function () { wait = 0; dress(); }); }).observe(document.body, { childList: true, subtree: true });
  dress();
})();
