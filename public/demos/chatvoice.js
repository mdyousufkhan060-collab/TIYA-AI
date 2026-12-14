/* 🔒 SHOP CHAT VOICE (owner MD YOUSUF KHAN, Dec 14 2026 11:30: "দোকানে মানুষ ভয়েস দিলে… কাস্টমারের সাথে কথা বলতে পারে,
 * শুধু অতটুকুই"). Own file; store-app.js only loads it. Every shop's chat box gets a 🎤 button: the customer speaks
 * (Bangla or English, the phone's own speech-to-text — nothing is recorded or kept), the words go as a chat message,
 * and MIRA's reply is read aloud when the customer used the voice. Browsers without speech-to-text show no 🎤. */
(function () {
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var f = document.getElementById('chatF'), inp = document.getElementById('chatI'), cm = document.getElementById('chatM');
  if (!SR || !f || !inp || !cm || document.getElementById('chatMic')) return;
  var voiceTurn = false, rec = null, on = false;
  var b = document.createElement('button');
  b.type = 'button'; b.id = 'chatMic'; b.setAttribute('aria-label', 'Speak');
  b.style.cssText = 'border:0;background:none;color:var(--c);padding:0 10px;display:flex;align-items:center';
  var ico = function (live) { b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="' + (live ? '#e11d48' : 'currentColor') + '"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V22h2v-3.08A7 7 0 0 0 19 12z"/></svg>'; };
  ico(false);
  f.insertBefore(b, f.firstChild);
  var stop = function () { on = false; ico(false); try { rec && rec.stop(); } catch (e) {} };
  b.onclick = function () {
    if (on) return stop();
    try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {}
    rec = new SR();
    rec.lang = (document.documentElement.lang || '').indexOf('en') === 0 && !/[ঀ-৿]/.test(cm.textContent) ? 'en-US' : 'bn-BD';
    rec.interimResults = true; rec.maxAlternatives = 1; rec.continuous = false;
    var final = '';
    rec.onresult = function (e) {
      var t = '';
      for (var i = e.resultIndex; i < e.results.length; i++) { t += e.results[i][0].transcript; if (e.results[i].isFinal) final = t; }
      inp.value = t;
    };
    rec.onerror = function () { stop(); };
    rec.onend = function () {
      var t = (final || inp.value || '').trim();
      on = false; ico(false);
      if (t) { inp.value = t; voiceTurn = true; if (f.requestSubmit) f.requestSubmit(); else f.dispatchEvent(new Event('submit', { cancelable: true })); }
    };
    on = true; ico(true);
    try { rec.start(); } catch (e) { stop(); }
  };
  // read MIRA's next reply aloud when the customer spoke
  new MutationObserver(function (ms) {
    if (!voiceTurn || !window.speechSynthesis) return;
    ms.forEach(function (m) {
      m.addedNodes.forEach(function (n) {
        if (!voiceTurn || !n.classList || !n.classList.contains('b') || n.classList.contains('ty')) return;
        voiceTurn = false;
        var t = String(n.textContent || '').trim(); if (!t) return;
        var u = new SpeechSynthesisUtterance(t), bn = /[ঀ-৿]/.test(t);
        u.lang = bn ? 'bn-BD' : 'en-US';
        var v = (window.speechSynthesis.getVoices() || []).find(function (x) { return x.lang && x.lang.toLowerCase().indexOf(bn ? 'bn' : 'en') === 0; });
        if (v) u.voice = v; else if (bn) return; // no Bangla voice on this phone: the text stays, nothing odd is read
        window.speechSynthesis.speak(u);
      });
    });
  }).observe(cm, { childList: true });
})();
