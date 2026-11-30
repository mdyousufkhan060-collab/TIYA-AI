/*! LOCKED (owner MD YOUSUF KHAN, Nov 30 2026): ‹ › buttons at both ends of side-scrolling rows on a computer
 * (a mouse cannot swipe), for plain HTML pages (shops, demos). Same look as src/components/ui/HScroll.tsx.
 * Rows: anything with data-hscroll, or the shop rows .cats .subchips .obs .ofchips .gthumbs. Phones keep swiping. */
(function () {
  try { if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return; } catch (e) { return; }
  var SEL = '[data-hscroll],.cats,.subchips,.obs,.ofchips,.gthumbs';
  var css = 'position:absolute;top:50%;transform:translateY(-50%);z-index:5;width:48px;height:48px;border-radius:999px;display:none;align-items:center;justify-content:center;cursor:pointer;color:#0f172a;background:#fff;border:1px solid rgba(15,23,42,.08);box-shadow:0 6px 20px rgba(0,0,0,.22);padding:0;transition:transform .15s';
  function make(row, dir) {
    var b = document.createElement('button');
    b.type = 'button'; b.setAttribute('aria-label', dir < 0 ? 'Left' : 'Right');
    b.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="' + (dir < 0 ? 'M15 18l-6-6 6-6' : 'M9 6l6 6-6 6') + '"/></svg>';
    b.onmouseenter = function () { b.style.transform = 'translateY(-50%) scale(1.08)'; }; b.onmouseleave = function () { b.style.transform = 'translateY(-50%)'; };
    b.style.cssText = css + (dir < 0 ? ';left:4px' : ';right:4px');
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); row.scrollBy({ left: dir * Math.max(200, row.clientWidth * 0.8), behavior: 'smooth' }); });
    return b;
  }
  function setup(row) {
    if (row.__hs || !row.parentNode) return;
    row.__hs = 1;
    var wrap = document.createElement('div');
    wrap.style.position = 'relative';
    row.parentNode.insertBefore(wrap, row);
    wrap.appendChild(row);
    var l = make(row, -1), r = make(row, 1);
    wrap.appendChild(l); wrap.appendChild(r);
    function check() {
      var over = row.scrollWidth > row.clientWidth + 8;
      l.style.display = over && row.scrollLeft > 8 ? 'flex' : 'none';
      r.style.display = over && row.scrollLeft + row.clientWidth < row.scrollWidth - 8 ? 'flex' : 'none';
    }
    row.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    if (window.ResizeObserver) new ResizeObserver(check).observe(row);
    if (window.MutationObserver) new MutationObserver(check).observe(row, { childList: true });
    setTimeout(check, 300); setTimeout(check, 1500);
  }
  function scan() { var a = document.querySelectorAll(SEL); for (var i = 0; i < a.length; i++) setup(a[i]); }
  scan();
  if (window.MutationObserver) {
    var t = 0;
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(scan, 200); }).observe(document.body, { childList: true, subtree: true });
  }
})();
