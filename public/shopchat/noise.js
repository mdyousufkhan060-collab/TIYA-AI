/* 🔒 Dec 29 2026 (owner 19:08: "রাস্তায় থেকে মানুষ কথা বলে যেন অর্ডার দিতে পারে"): street noise. Learns how loud the street is; between the buyer's words the noise is turned
   down to a tenth, so MIRA hears where a sentence ends and a horn does not stop her. In a quiet room nothing is touched. Own file; the same code for the test: _shared/noiseGate.ts. */
(function () {
  window.SHOPCHAT_NOISE = function () {
    var floor = 0.001, open = 0, held = null, last = [];
    // one piece = 0.1 s, 16 kHz; it goes out one piece later, so the first letter of a word is never cut
    return function (buf, sheSpeaks) {
      var s = new Int16Array(buf), p = 0; for (var i = 0; i < s.length; i++) p += Math.abs(s[i]); p = p / (s.length || 1) / 32767;
      last.push(p); if (last.length > 30) last.shift(); floor = last.length < 8 ? 0.001 : Math.min(0.06, last.slice().sort(function (a, b) { return a - b; })[2]); // the quietest moments of the last 3 s = the street
      var loud = p > Math.max(0.006, floor * (sheSpeaks ? 2.6 : 1.8)); open = loud ? 7 : Math.max(0, open - 1);
      var out = held; held = { s: s, soft: !open && floor > 0.005 };
      if (!out) return null; if (out.soft && !loud) for (i = 0; i < out.s.length; i++) out.s[i] = out.s[i] / 10;
      return out.s.buffer;
    };
  };
})();
