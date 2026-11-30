/*! LOCKED (owner MD YOUSUF KHAN, Nov 30 2026): ‹ › buttons at both ends of side-scrolling rows on a computer
 * (a mouse cannot swipe), for plain HTML pages (shops, demos). Same look as src/components/ui/HScroll.tsx.
 * Rows: anything with data-hscroll, or the shop rows .cats .subchips .obs .ofchips .gthumbs. Phones keep swiping. */
(function () {
  try { if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return; } catch (e) { return; }
  var SEL = '[data-hscroll],.cats,.subchips,.obs,.ofchips,.gthumbs';
  var css = 'position:absolute;top:50%;transform:translateY(-50%);z-index:5;width:36px;height:36px;border-radius:999px;display:none;align-items:center;justify-content:center;font-size:22px;line-height:1;cursor:pointer;color:#be185d;background:rgba(255,255,255,.95);border:1px solid rgba(190,24,93,.35);box-shadow:0 4px 14px rgba(0,0,0,.18);padding:0';
  function make(row, dir) {
    var b = document.createElement('button');
    b.type = 'button'; b.setAttribute('aria-label', dir < 0 ? 'Left' : 'Right'); b.textContent = dir < 0 ? '‹' : '›';
    b.style.cssText = css + (dir < 0 ? ';left:2px' : ';right:2px');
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
