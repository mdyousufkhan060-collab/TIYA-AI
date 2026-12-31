/* 🔒 Dec 31 2026 23:45 (owner: a long empty loading after Open). Own file. A shop's admin app shows its icon and name at once, like a phone app, until the admin stands.
   Only at /shop-app/<shop id>. Taken away by window.__shopBootOff() (App.tsx, ShopLogin.tsx) or after 25 s. */
(function () {
  var m = location.pathname.match(/^\/shop-app\/([0-9a-f-]{36})$/); if (!m) return;
  var dark = false; try { dark = matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) {}
  var d = document.createElement('div'); d.id = 'shop-boot'; d.setAttribute('role', 'status');
  d.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-family:"Noto Sans Bengali","Hind Siliguri",system-ui,sans-serif;background:' + (dark ? '#111114;color:#fff' : '#fff;color:#14141a');
  d.innerHTML = '<style>@keyframes shbt{0%{margin-left:-40%}100%{margin-left:100%}}</style><img src="/icons/shop-admin-192.png?v=1" width="112" height="112" alt="" style="border-radius:28px;background:#fff;border:1px solid #e4e4ea;box-shadow:0 10px 28px rgba(0,0,0,.18)"><b id="shop-boot-n" style="font-size:25px;margin-top:18px;min-height:34px"></b><span style="display:block;width:170px;height:6px;border-radius:6px;overflow:hidden;margin-top:20px;background:' + (dark ? '#2b3a35' : '#dcefe8') + '"><i style="display:block;width:40%;height:100%;border-radius:6px;background:#01875f;animation:shbt 1.2s ease-in-out infinite"></i></span>';
  document.body.appendChild(d);
  var k = 'rose_shopname_' + m[1], n = document.getElementById('shop-boot-n'); try { n.textContent = localStorage.getItem(k) || ''; } catch (e) {}
  fetch('/api/admin-manifest?i=' + m[1]).then(function (r) { return r.ok ? r.json() : null; }).then(function (x) { if (x && x.name) { n.textContent = x.name; try { localStorage.setItem(k, x.name); } catch (e) {} } }).catch(function () {});
  window.__shopBootOff = function () { var e = document.getElementById('shop-boot'); if (e) e.remove(); };
  setTimeout(window.__shopBootOff, 25000);
})();
