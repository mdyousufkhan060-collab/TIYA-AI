/* Dec 16 2026 (owner: "দোকানগুলো যেন বানানো মনে না হয়, ডিজাইন সুন্দর করো"): shop polish, own file.
   1) demo shops: a clean letter-mark logo (shop colour + initials) instead of an emoji
   2) trust row: line icons in the shop colour instead of emojis; 4 in a row on wide screens
   Real shops keep their own uploaded logo. Undo: remove the script tag in store.html. */
(function () {
  var D = window.ROSE_STORES || {};
  function initials(n) {
    var caps = String(n || '').match(/[A-Z]/g) || [];
    var s = caps.length >= 2 ? caps[0] + caps[1] : String(n || '?').slice(0, 2);
    return s.toUpperCase();
  }
  Object.keys(D).forEach(function (k) {
    var S = D[k]; if (!S || S.logoUrl || !S.name) return;
    var c = S.color || '#111827', a = S.accent || '#f59e0b';
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" rx="24" fill="' + c + '"/>' +
      '<circle cx="78" cy="18" r="8" fill="' + a + '"/>' +
      '<text x="48" y="62" text-anchor="middle" font-family="Poppins,Arial,sans-serif" font-size="40" font-weight="800" fill="#fff" letter-spacing="-1">' + initials(S.name) + '</text></svg>';
    S.logoUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    S.__mark = 1;
  });
  var P = function (d) { return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  window.__shopTrustIcons = [
    P('<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/>'),
    P('<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9v.01M18 15v.01"/>'),
    P('<path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 4v4h4"/>'),
    P('<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>')
  ];
  var css = document.createElement('style');
  css.textContent = '.look2 .trust2 i{color:var(--c);border-radius:12px}' +
    '@media(min-width:900px){.look2 .trust2{grid-template-columns:repeat(4,1fr)}.look2 .trust2 div{border-right:1px solid #e5e7eb;border-bottom:0}.look2 .trust2 div:last-child{border-right:0}}' +
    'body.dark .look2 .trust2 div{border-color:#1f2937}';
  document.head.appendChild(css);
})();
