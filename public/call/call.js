/* 🔒 CALL MIRA (owner OK Dec 27 2026 14:24): the talk itself. The page gets one short token from mira-call; MIRA's job is locked inside it.
   Sound: 16 kHz up, 24 kHz down. Nothing is recorded; only the words go to the owner's INBOX. */
(function () {
  'use strict';
  var API = 'https://ukgwipazzjstjkdfaozg.supabase.co/functions/v1/mira-call', KEY = 'sb_publishable_CRMgURG899vqIqUIsADWgw_p90ZliES';
  var WS = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token=';
  var $ = function (i) { return document.getElementById(i); }, c = null; // c = the call that is running
  

  // light / dark: his own choice is kept on this phone
  var root = document.documentElement, dark = function () { return (root.dataset.t || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light')) === 'dark'; };
  try { var t0 = localStorage.getItem('mira_call_theme'); if (t0) root.dataset.t = t0; } catch (e) { /* private mode */ }
  var icon = function () { $('theme').textContent = dark() ? '☀' : '🌙'; }; icon();
  $('theme').onclick = function () { root.dataset.t = dark() ? 'light' : 'dark'; try { localStorage.setItem('mira_call_theme', root.dataset.t); } catch (e) { /* private mode */ } icon(); };
  $('back').onclick = function () { if (c) hang(); if (history.length > 1 && document.referrer.indexOf(location.origin) === 0) history.back(); else location.href = '/'; };
  for (var i = 0; i < 21; i++) $('wave').appendChild(document.createElement('i'));
  var bars = $('wave').children, wave = function (p) { for (var j = 0; j < bars.length; j++) bars[j].style.height = Math.max(6, Math.min(48, 6 + p * 260 * (0.35 + Math.random() * 0.65) * (1 - Math.abs(j - 10) / 14))) + 'px'; };

  function post(b, keep) { return fetch(API, { method: 'POST', keepalive: !!keep, headers: { 'Content-Type': 'application/json', apikey: KEY }, body: JSON.stringify(b) }).then(function (r) { return r.json(); }); }
  function show(on) { $('before').hidden = on; $('talk').hidden = !on; $('talk').style.display = on ? 'flex' : 'none'; $('clock').hidden = !on; $('m').classList.toggle('on', on); }
  function say(text, links) { var m = $('msg'); m.textContent = text; (links || []).forEach(function (l) { m.appendChild(document.createElement('br')); var a = document.createElement('a'); a.href = l[1]; a.textContent = l[0]; m.appendChild(a); }); m.hidden = false; }
  var WA = ['WhatsApp-এ লিখুন ›', 'https://wa.me/8801719188777'];
  var WHY = { you: 'আজ আপনি অনেকবার কথা বলেছেন। কাল আবার কল দিন, অথবা লিখে জানান।', full: 'আজকের কল শেষ হয়ে গেছে। কাল আবার চেষ্টা করুন, অথবা লিখে জানান।', busy: 'MIRA এখন অন্যদের সাথে কথা বলছে। দুই মিনিট পর আবার চাপুন।', closed: 'MIRA এখন কল ধরছে না। লিখে জানালে আমরা উত্তর দেব।' };
  function ready() { $('call').disabled = false; $('ct').textContent = 'CALL MIRA'; }

  function b64(buf) { var u = new Uint8Array(buf), s = ''; for (var k = 0; k < u.length; k += 0x8000) s += String.fromCharCode.apply(null, u.subarray(k, k + 0x8000)); return btoa(s); }
  function play(call, data) {
    var s = atob(data), n = s.length >> 1, a = call.ac.createBuffer(1, n, 24000), f = a.getChannelData(0), sum = 0;
    for (var k = 0; k < n; k++) { var v = s.charCodeAt(2 * k) | (s.charCodeAt(2 * k + 1) << 8); if (v > 32767) v -= 65536; f[k] = v / 32768; sum += Math.abs(f[k]); }
    if (call.held) call.held.push({ a: a, off: 0 }); else put(call, a, 0);
  }
  // 🔒 Dec 30 2026 12:20 (owner: "সব জায়গায় বসাও এটা"): the caller speaks while she speaks → she is quiet at once; only a noise → she goes on from the same place (the same as public/shopchat/chat.js)
  function put(call, a, off) {
    var q = call.ac.createBufferSource(), now = call.ac.currentTime, len = a.duration - off, f = a.getChannelData(0), sum = 0; if (len <= 0) return; q.buffer = a; q.connect(call.loop ? call.loop.out : call.ac.destination);
    if (call.next < now + 0.02) call.next = now + 0.12; // a little room, so a slow line does not crackle
    q.at = call.next; q.off = off; q.start(call.next, off);
    for (var k = Math.round(off * 24000), t = call.next; k < f.length; k += 1200, t += 0.05) { var s = 0, e = Math.min(f.length, k + 1200); for (var i = k; i < e; i += 4) s += Math.abs(f[i]); s = s * 4 / (e - k); sum += s * (e - k); call.env.push([t, s]); } if (call.env.length > 2400) call.env = call.env.filter(function (x) { return x[0] > now - 2; });
    call.next += len; call.src.push(q); q.onended = function () { call.src = call.src.filter(function (x) { return x !== q; }); }; var p = sum / f.length; setTimeout(function () { if (c === call && !call.held) wave(p); }, Math.max(0, (call.next - len - now) * 1000));
  }
  function hold(call) {
    var now = call.ac.currentTime, l = call.src, rest = []; l.forEach(function (q) { var gone = Math.max(0, now - q.at); q.onended = null; if (gone < q.buffer.duration - q.off) rest.push({ a: q.buffer, off: q.off + (gone ? Math.max(0, gone - 0.25) : 0) }); try { q.stop(); } catch (e) { /* over */ } });
    call.src = []; call.env = []; call.next = 0; call.held = rest; call.heldAt = Date.now(); call.quiet = 0;
  }
  function goOn(call) { var l = call.held; call.held = null; if (l) l.forEach(function (x) { put(call, x.a, x.off); }); }
  function listen(call, b, p) {
    var n = call.ac.currentTime, loud = call.env.reduce(function (m, x) { return x[0] > n - 0.6 && x[0] < n + 0.06 && x[1] > m ? x[1] : m; }, 0), o = call.guard ? call.guard(b, p, !!call.src.length, loud) : [b];
    if (call.held) { call.quiet = p > 0.012 ? 0 : call.quiet + 1; if (call.quiet > 12 || Date.now() - call.heldAt > 4500) goOn(call); } else if (call.guard && call.guard.open && call.src.length) hold(call);
    return o;
  }
  function hush(call) { call.held = null; call.env = []; call.src.forEach(function (q) { try { q.stop(); } catch (e) { /* over */ } }); call.src = []; call.next = 0; }

  // the two last lines on the screen; the whole talk stays in call.talk
  function word(call, me, text) {
    var l = call.talk[call.talk.length - 1];
    if (!l || l.m !== me || call.cut) { l = { m: me, t: '' }; call.talk.push(l); call.cut = false; }
    l.t += text; var box = $('tx'); box.textContent = '';
    call.talk.slice(-3).forEach(function (x) { var p = document.createElement('p'); if (x.m) { p.className = 'm'; var b = document.createElement('b'); b.textContent = 'MIRA: '; p.appendChild(b); } else p.append('আপনি: '); p.append(x.t.trim()); box.appendChild(p); });
    box.scrollTop = box.scrollHeight;
  }
  function save(call, end) {
    if (call.saved) return; if (end) call.saved = true;
    return post({ action: 'save', id: call.id, secret: call.secret, seconds: call.t0 ? (Date.now() - call.t0) / 1000 : 0, talk: call.talk, caller: call.who, end: !!end }, end).catch(function () { /* the line is gone */ });
  }
  function tool(call, f) {
    var a = f.args || {}, r = { ok: true };
    if (f.name === 'show_shop') {
      var s = call.shops[a.key]; r.ok = !!s;
      if (s) { var e = $('pr'), im = document.createElement('img'), d = document.createElement('div'), n = document.createElement('b'), w = document.createElement('span'), o = document.createElement('em'); e.textContent = ''; im.src = s.img; im.alt = ''; n.textContent = s.name; w.textContent = s.bn; o.textContent = 'দোকানটা দেখুন ›'; d.append(n, w, o); e.append(im, d); e.href = s.url; e.hidden = false; }
    } else if (f.name === 'save_caller') { ['name', 'phone', 'sells', 'wants', 'asked'].forEach(function (k) { if (a[k]) call.who[k] = String(a[k]); }); save(call); }
    else if (f.name === 'end_call') { var left = Math.max(0, call.next - call.ac.currentTime); setTimeout(function () { if (c === call) hang(); }, left * 1000 + 1500); }
    call.ws.send(JSON.stringify({ toolResponse: { functionResponses: [{ id: f.id, name: f.name, response: r }] } }));
  }
  function note(call, t) { if (call.ws && call.ws.readyState === 1) call.ws.send(JSON.stringify({ realtimeInput: { text: '[App note] ' + t } })); }

  function hang(why) {
    var call = c; if (!call) return; c = null; clearInterval(call.tick); hush(call);
    try { call.ws && call.ws.close(); } catch (e) { /* closed */ }
    call.mic && call.mic.getTracks().forEach(function (t) { t.stop(); }); if (call.loop) call.loop.close(); call.ac && call.ac.close().catch(function () { /* closed */ });
    if (call.wake) call.wake.release().catch(function () { /* gone */ });
    if (call.id) save(call, true);
    show(false); ready(); $('msg').hidden = true; $('pr').hidden = true;
    if (why) say(why, [WA]); else if (call.t0) { $('after').hidden = false; $('li').hidden = true; $('ct').textContent = 'CALL AGAIN'; }
  }

  function micError(e) {
    var app = /FBAN|FBAV|FB_IAB|Instagram|Messenger|TikTok|musical_ly/i.test(navigator.userAgent), and = /Android/i.test(navigator.userAgent);
    if (app || !navigator.mediaDevices) return say('এই অ্যাপের ভেতর থেকে মাইক চলে না। ' + (and ? 'Chrome-এ খুলে কল দিন।' : 'উপরের ⋯ চেপে Safari-তে খুলে কল দিন।'), (and ? [['Chrome-এ খুলুন ›', 'intent://www.myrosebd.com/call#Intent;scheme=https;package=com.android.chrome;end']] : []).concat([WA]));
    say(e && e.name === 'NotFoundError' ? 'কোনো মাইক্রোফোন পাওয়া যায়নি।' : 'মাইক্রোফোনের অনুমতি দেননি। ব্রাউজারের ঠিকানার পাশে 🔒 চেপে Microphone › Allow দিন, তারপর আবার চাপুন।', [WA]);
  }

  $('call').onclick = async function () {
    if (c || $('call').disabled) return;
    $('call').disabled = true; $('ct').textContent = 'CALLING…'; $('msg').hidden = true; $('after').hidden = true;
    var call = { talk: [], who: {}, src: [], env: [], held: null, next: 0, mute: false };
    var AC = window.AudioContext || window.webkitAudioContext; call.ac = new AC(); call.ac.resume(); // must start inside the tap (iPhone)
    try { call.mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }); }
    catch (e) { call.ac.close(); ready(); return micError(e); }
    var stop = function (t) { call.mic.getTracks().forEach(function (x) { x.stop(); }); call.ac.close(); ready(); say(t, [WA]); };
    var r; try { r = await post({ action: 'start' }); } catch (e) { return stop('ইন্টারনেট পাওয়া যাচ্ছে না। আবার চেষ্টা করুন।'); }
    if (!r.ok) return stop(WHY[r.reason] || WHY.busy);
    call.id = r.id; call.secret = r.secret; call.shops = r.shops || {}; c = call;
    try {
      await call.ac.audioWorklet.addModule('/call/mic.js?v=1');
      call.node = new AudioWorkletNode(call.ac, 'mira-mic'); call.ac.createMediaStreamSource(call.mic).connect(call.node);
      var quiet = call.ac.createGain(); quiet.gain.value = 0; if (window.SHOPCHAT_LOOP) { call.loop = window.SHOPCHAT_LOOP(call.ac); call.guard = window.SHOPCHAT_BARGE(); } /* 🔒 Dec 30 2026: she does not hear herself (/shopchat/echo.js) */ call.node.connect(quiet).connect(call.ac.destination);
    } catch (e) { return hang('এই ব্রাউজারে কল চলছে না। Chrome-এ খুলে চেষ্টা করুন।'); }
    if (c !== call) return;
    var ws = call.ws = new WebSocket(WS + encodeURIComponent(r.token)), late = setTimeout(function () { if (c === call && !call.t0) hang(WHY.busy); }, 15000);
    call.node.port.onmessage = function (e) {
      if (c !== call || !call.t0 || ws.readyState !== 1) return;
      if (!call.src.length) wave(call.mute ? 0 : e.data.p);
      var b = call.mute ? new ArrayBuffer(e.data.b.byteLength) : e.data.b;
      listen(call, b, call.mute ? 0 : e.data.p).forEach(function (o) { ws.send(JSON.stringify({ realtimeInput: { audio: { data: b64(o), mimeType: 'audio/pcm;rate=16000' } } })); });
    };
    ws.onopen = function () { ws.send(JSON.stringify({ setup: { model: 'models/gemini-3.8-live', generationConfig: { responseModalities: ['AUDIO'] } } })); }; // the token's own setup counts, not this one
    ws.onclose = function () { clearTimeout(late); if (c === call) hang(call.t0 ? (call.talk.length ? '' : WHY.busy) : WHY.busy); };
    ws.onmessage = async function (e) {
      var m = JSON.parse(typeof e.data === 'string' ? e.data : await e.data.text()); if (c !== call) return;
      if (m.setupComplete) {
        clearTimeout(late); call.t0 = Date.now(); show(true); $('tx').textContent = ''; $('mute').setAttribute('aria-pressed', 'false'); note(call, 'The caller is on the line. Say your first sentence now.');
        if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (w) { call.wake = w; }).catch(function () { /* not allowed */ });
        call.tick = setInterval(function () {
          var s = Math.floor((Date.now() - call.t0) / 1000); $('clock').textContent = '● ' + ('0' + Math.floor(s / 60)).slice(-2) + ':' + ('0' + s % 60).slice(-2);
          if (s >= r.seconds - 40 && !call.warned) { call.warned = true; note(call, 'Time is nearly over. Finish kindly within 30 seconds.'); }
          if (s % 30 === 0 && s && call.last !== s) { call.last = s; save(call); }
          if (s >= r.seconds) hang();
        }, 250);
      }
      var k = m.serverContent || {};
      if (k.interrupted) { hush(call); call.cut = true; }
      if (call.held && k.inputTranscription && String(k.inputTranscription.text || '').trim()) hush(call);
      if (k.inputTranscription && k.inputTranscription.text) word(call, false, k.inputTranscription.text);
      if (k.outputTranscription && k.outputTranscription.text) word(call, true, k.outputTranscription.text);
      ((k.modelTurn && k.modelTurn.parts) || []).forEach(function (p) { if (p.inlineData && p.inlineData.data) play(call, p.inlineData.data); });
      if (k.turnComplete) call.cut = true;
      ((m.toolCall && m.toolCall.functionCalls) || []).forEach(function (f) { tool(call, f); });
    };
  };
  $('end').onclick = function () { hang(); };
  $('mute').onclick = function () { if (!c) return; c.mute = !c.mute; $('mute').setAttribute('aria-pressed', String(c.mute)); };
  $('pic').onchange = function () {
    var f = this.files[0], call = c; this.value = ''; if (!f || !call) return;
    var im = new Image(), u = URL.createObjectURL(f);
    im.onload = function () {
      var z = Math.min(1, 768 / Math.max(im.width, im.height)), v = document.createElement('canvas'); v.width = Math.round(im.width * z); v.height = Math.round(im.height * z); v.getContext('2d').drawImage(im, 0, 0, v.width, v.height); URL.revokeObjectURL(u);
      if (c !== call || call.ws.readyState !== 1) return; // the photo goes only to MIRA and is not kept
      call.ws.send(JSON.stringify({ realtimeInput: { video: { data: v.toDataURL('image/jpeg', 0.8).split(',')[1], mimeType: 'image/jpeg' } } })); note(call, 'They have just shown you a photo of their product. Talk about it now.');
    };
    im.onerror = function () { URL.revokeObjectURL(u); }; im.src = u;
  };
  addEventListener('pagehide', function () { if (c) save(c, true); });
})();
