/*
 * LOCKED (owner, Nov 29 2026): ROSE SITE STUDIO — the BIG design changes the ROSE admin made for ONE store
 * (Admin → 27 SITE STUDIO). store.html calls ROSE_STUDIO.apply(S.studio) after the shop loads.
 * Only safe things: CSS, a top notice, a home banner, hiding parts, product columns, a WhatsApp button.
 * No scripts, no HTML from outside: every text is written as plain text. Orders, payments and customers are never touched.
 * Preview (?studio=preview inside the admin page): the admin page sends the draft by postMessage; nothing is saved here.
 * Its own file, so the shared design (store.html) and the other shops never change.
 */
(function () {
  var HIDE = {
    search: '.search', slider: '.slider', trust: '.trust', cats: '.cats', promos: '.promos', offers: '.ofg',
    reviews: '.review', footer: 'footer', bottom_nav: 'nav.bottom', demo_bar: '#demoBar', city: '.city',
  };
  var FONTS = {
    rounded: '"Nunito","Varela Round",system-ui,sans-serif', serif: 'Georgia,"Times New Roman",serif',
    bold: '"Arial Black",system-ui,sans-serif', modern: 'Inter,"Segoe UI",system-ui,sans-serif', bangla: '"Hind Siliguri","Noto Sans Bengali",system-ui,sans-serif',
  };
  // LOCKED (owner, Nov 29 2:55 PM): one name = ONE part. Colouring "add_to_cart" changes ONLY the Add to Cart buttons, nothing else.
  var PAINT = {
    add_to_cart: '.card .body .btn, #addBtn2', order_now: '#buyBtn2', second_buttons: '.btn.alt', all_buttons: '.btn',
    header: 'header.top', shop_name: '.logo b', search: '.search', bottom_nav: 'nav.bottom', bottom_nav_active: 'nav.bottom a.on',
    offers_button: 'nav.bottom a.mid .mi', chat_button: '.chatbtn', price: '.price b', old_price: '.price s', discount_badge: '.off',
    wishlist_heart: '.heart', section_title: '.head h3', see_all: '.head a', categories: '.cat', trust_row: '.trust', product_card: '.card',
    product_name: '.card .t', footer: 'footer', page_bg: 'html,body',
  };
  function hex(v) { return /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(v || '') ? v : ''; }
  function txt(v, n) { return String(v == null ? '' : v).replace(/[<>{}]/g, '').slice(0, n || 120); }
  function link(v) { v = String(v || ''); return /^(https:\/\/|#|\/)/.test(v) && !/["'<>\s]/.test(v) ? v : ''; }
  function cleanCss(c) {
    c = String(c || '').slice(0, 20000).replace(/--[ca]\s*:[^;}]*;?/g, '').replace(/:root\s*\{[^}]*\}/g, '');
    return c.replace(/<\/?[a-z][^>]*>/gi, '').replace(/@import[^;]*;?/gi, '').replace(/expression\s*\(/gi, '(').replace(/javascript:/gi, '')
      .replace(/behavio(u)?r\s*:/gi, '').replace(/-moz-binding/gi, '').replace(/url\(\s*(['"]?)(?!https:\/\/)[^)]*\)/gi, 'none');
  }
  var preview = /[?&]studio=preview\b/.test(location.search);
  var current = null, gotPreview = false;

  function apply(d) {
    current = d || null;
    d = d || {};
    var css = [];
    (Array.isArray(d.hide) ? d.hide : []).forEach(function (k) { if (HIDE[k]) css.push(HIDE[k] + '{display:none!important}'); });
    var cm = +d.cols_mobile, cp = +d.cols_pc;
    if (cm >= 1 && cm <= 3) css.push('@media (max-width:760px){.grid{grid-template-columns:repeat(' + cm + ',minmax(0,1fr))!important}}');
    if (cp >= 2 && cp <= 6) css.push('@media (min-width:761px){.grid{grid-template-columns:repeat(' + cp + ',minmax(0,1fr))!important}}');
    if (FONTS[d.font]) css.push('body{font-family:' + FONTS[d.font] + '!important}');
    var pt = d.paint && typeof d.paint === 'object' ? d.paint : {};
    Object.keys(pt).forEach(function (k) {
      var sel = PAINT[k], v = pt[k] || {}; if (!sel) return;
      var r = [];
      if (hex(v.bg)) r.push('background:' + v.bg + '!important');
      if (hex(v.color)) r.push('color:' + v.color + '!important');
      if (hex(v.border)) r.push('border-color:' + v.border + '!important');
      if (v.radius != null && +v.radius >= 0 && +v.radius <= 40) r.push('border-radius:' + (+v.radius) + 'px!important');
      if (r.length) css.push(sel.split(',').map(function (x) { return x.trim(); }).join(',') + '{' + r.join(';') + '}');
      if (hex(v.color) && (k === 'add_to_cart' || k === 'order_now' || k === 'all_buttons' || k === 'offers_button' || k === 'chat_button')) css.push(sel.split(',').map(function (x) { return x.trim() + ' svg'; }).join(',') + '{color:' + v.color + '!important}');
    });
    css.push(cleanCss(d.css));
    if (preview) css.push('#roseStudioBanner,#roseStudioNotice,#roseStudioWa{outline:2px dashed #22c55e;outline-offset:-2px}');
    var st = document.getElementById('roseStudioCss');
    if (!st) { st = document.createElement('style'); st.id = 'roseStudioCss'; document.head.appendChild(st); }
    st.textContent = css.join('\n');

    // top notice line (all pages)
    var old = document.getElementById('roseStudioNotice'); if (old) old.remove();
    if (d.notice && d.notice.text) {
      var n = document.createElement('div'); n.id = 'roseStudioNotice';
      n.style.cssText = 'text-align:center;padding:7px 12px;font:600 13px/1.4 system-ui,sans-serif;background:' + (hex(d.notice.bg) || 'var(--c)') + ';color:' + (hex(d.notice.color) || '#fff');
      n.textContent = txt(d.notice.text, 140);
      var hd = document.querySelector('header.top'); if (hd && hd.parentNode) hd.parentNode.insertBefore(n, hd);
    }

    // big banner on the home page
    old = document.getElementById('roseStudioBanner'); if (old) old.remove();
    var b = d.banner;
    if (b && (b.title || b.img)) {
      var w = document.createElement('section'); w.id = 'roseStudioBanner';
      var bg = /^https:\/\//.test(b.img || '') && !/["'()\s]/.test(b.img) ? 'url("' + b.img + '") center/cover' : (hex(b.bg) ? b.bg : 'linear-gradient(115deg,#0f0f10 30%,var(--c))');
      if (b.bg2 && hex(b.bg) && hex(b.bg2)) bg = 'linear-gradient(115deg,' + b.bg + ' 30%,' + b.bg2 + ')';
      w.style.cssText = 'background:' + bg + ';color:' + (hex(b.color) || '#fff') + ';padding:clamp(22px,5vw,56px) clamp(16px,4vw,40px);margin:0 0 4px';
      var inner = document.createElement('div'); inner.className = 'wrap';
      var h = document.createElement('h2'); h.style.cssText = 'margin:0;font-size:clamp(22px,4.6vw,40px);line-height:1.1'; h.textContent = txt(b.title, 80);
      inner.appendChild(h);
      if (b.sub) { var p = document.createElement('p'); p.style.cssText = 'margin:8px 0 0;font-size:clamp(13px,1.6vw,17px);opacity:.88'; p.textContent = txt(b.sub, 160); inner.appendChild(p); }
      if (b.button) {
        var a = document.createElement('a'); a.textContent = txt(b.button, 30); a.href = link(b.link) || '#';
        a.style.cssText = 'display:inline-block;margin-top:14px;padding:10px 18px;font-weight:800;font-size:14px;text-decoration:none;background:' + (hex(b.btn_bg) || '#facc15') + ';color:' + (hex(b.btn_color) || '#111') + ';border-radius:' + (b.square ? '0' : '10px');
        inner.appendChild(a);
      }
      w.appendChild(inner);
      var main = document.querySelector('main'); if (main && main.parentNode) main.parentNode.insertBefore(w, main);
      homeOnly();
    }

    // floating WhatsApp button
    old = document.getElementById('roseStudioWa'); if (old) old.remove();
    var wa = String(d.whatsapp || '').replace(/\D/g, '');
    if (wa.length >= 10) {
      if (wa.length === 11 && wa[0] === '0') wa = '88' + wa;
      var x = document.createElement('a'); x.id = 'roseStudioWa'; x.href = 'https://wa.me/' + wa; x.target = '_blank'; x.rel = 'noopener'; x.textContent = '💬';
      x.style.cssText = 'position:fixed;right:16px;bottom:96px;z-index:40;width:54px;height:54px;border-radius:50%;background:#25d366;color:#fff;font-size:26px;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 20px rgba(0,0,0,.25);text-decoration:none';
      document.body.appendChild(x);
    }
  }
  // the home banner shows only on the home page (the page with the slider or categories)
  function homeOnly() {
    var w = document.getElementById('roseStudioBanner'), v = document.getElementById('view');
    if (w && v) w.style.display = v.querySelector('.slider,.cats') ? '' : 'none';
  }
  var mo = new MutationObserver(homeOnly);
  function watch() { var v = document.getElementById('view'); if (v) mo.observe(v, { childList: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();

  if (preview) {
    window.addEventListener('message', function (e) {
      if (!/^https:\/\/([a-z0-9-]+\.)?myrosebd\.com$|^https:\/\/[a-z0-9-]+\.vercel\.app$|^http:\/\/localhost(:\d+)?$/.test(e.origin)) return;
      if (e.data && e.data.type === 'rose-studio') { gotPreview = true; apply(e.data.data); }
      if (e.data && e.data.type === 'rose-studio-scan') { try { e.source.postMessage({ type: 'rose-studio-parts', parts: scan() }, e.origin); } catch (x) {} }
    });
    try { parent.postMessage({ type: 'rose-studio-ready' }, '*'); } catch (e) {}
  }
  // what is on the page now, so ROSE knows which part the admin means (name, how many, a sample text, colours)
  var PARTS = [
    ['header.top', 'top bar (paint: header)'], ['.search', 'search box'], ['.slider', 'big slides at the top'], ['.trust', 'row of 4 promises'],
    ['.cats', 'categories row'], ['.cat', 'one category box'], ['.head h3', 'section titles'], ['.grid', 'product list'], ['.card', 'product card'],
    ['.card .t', 'product name'], ['.price b', 'price (paint: price)'], ['.card .body .btn', 'Add to Cart buttons under products (paint: add_to_cart)'], ['.btn', 'all buttons (paint: all_buttons)'], ['.btn.alt', 'second buttons'], ['.promos', 'offer boxes'],
    ['.off', 'discount badge (-30%)'], ['.heart', 'wishlist heart'], ['nav.bottom', 'bottom menu (paint: bottom_nav)'],
    ['nav.bottom a.mid .mi', 'round Offers button (paint: offers_button)'], ['.chatbtn', 'chat button (paint: chat_button)'], ['footer', 'footer'], ['#roseStudioNotice', 'studio notice line'], ['#roseStudioBanner', 'studio banner'],
  ];
  function scan() {
    return PARTS.map(function (p) {
      var all = document.querySelectorAll(p[0]); if (!all.length) return null;
      var el = all[0], cs = getComputedStyle(el);
      return { sel: p[0], what: p[1], count: all.length, text: txt((el.innerText || '').replace(/\s+/g, ' '), 50), bg: cs.backgroundColor, color: cs.color, radius: cs.borderRadius };
    }).filter(Boolean);
  }
  window.ROSE_STUDIO = { apply: apply, fromStore: function (d) { if (!gotPreview) apply(d); }, get: function () { return current; } };
})();
