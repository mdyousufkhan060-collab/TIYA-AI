/* 🔒 Dec 29 2026 00:18 (owner): the verified tick after our name (header and account), the same badge as every verified MY ROSE BD shop (public/demos/vtick.js).
   Shown only when the main admin has marked the shop as verified in the database (stores.verified).
   🔒 Jan 1 2027 01:57 (owner): the sign is ROSE red everywhere, never blue or green. */
(function () {
  var SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#e11d48" d="M12 1.5l2.4 1.8 3-.2 1 2.8 2.6 1.6-.7 2.9 1.3 2.7-2.2 2 .1 3-2.9.8-1.5 2.6-2.9-.8L12 22.5l-2.2-1.8-2.9.8-1.5-2.6-2.9-.8.1-3-2.2-2 1.3-2.7-.7-2.9 2.6-1.6 1-2.8 3 .2z"/><path fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M7.5 12.3l3 3 6-6.3"/></svg>';
  window.MRF_TICK = function (S) { return S && S.verified ? '<span class="vtk" role="img" aria-label="Verified">' + SVG + '</span>' : ''; };
})();
