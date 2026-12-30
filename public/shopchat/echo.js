/* 🔒 Dec 30 2026 (owner 08:32: "অল্প একটু বলে থেমে যায়"): MIRA heard HERSELF. Her voice came out of the speaker into the microphone, Google took it for the buyer and stopped her.
   Two walls, own file: 1) loop(): her voice is played the way call apps do it (a WebRTC line from this page to itself), so the browser takes it out of the microphone;
   2) guard(): while she speaks only a voice clearly louder than her own echo goes to her, so the buyer can still stop her by speaking. Anything fails → as before. */
(function () {
  // gives a node to play into; it plays straight at first and moves to the line when that really works
  window.SHOPCHAT_LOOP = function (ac) {
    var out = ac.createGain(), a, b, el, dest, dead = false; out.connect(ac.destination);
    function close() { dead = true; try { a && a.close(); b && b.close(); } catch (e) { /* closed */ } if (el) { try { el.pause(); el.srcObject = null; el.remove(); } catch (e) { /* gone */ } } el = null; }
    async function go() {
      if (!window.RTCPeerConnection || !ac.createMediaStreamDestination) return;
      dest = ac.createMediaStreamDestination(); a = new RTCPeerConnection(); b = new RTCPeerConnection(); var ready = false, qa = [], qb = [];
      a.onicecandidate = function (e) { if (e.candidate) ready ? b.addIceCandidate(e.candidate).catch(function () {}) : qa.push(e.candidate); };
      b.onicecandidate = function (e) { if (e.candidate) ready ? a.addIceCandidate(e.candidate).catch(function () {}) : qb.push(e.candidate); };
      var got = new Promise(function (ok, no) { b.ontrack = function (e) { ok(e.streams[0] || new MediaStream([e.track])); }; setTimeout(no, 4000); });
      dest.stream.getAudioTracks().forEach(function (t) { a.addTrack(t, dest.stream); });
      var o = await a.createOffer(); await a.setLocalDescription(o); await b.setRemoteDescription(o); var r = await b.createAnswer(); await b.setLocalDescription(r); await a.setRemoteDescription(r);
      ready = true; qa.forEach(function (c) { b.addIceCandidate(c).catch(function () {}); }); qb.forEach(function (c) { a.addIceCandidate(c).catch(function () {}); });
      var s = await got, up = function () { return /connected|completed/.test(b.iceConnectionState); };
      if (!up()) await new Promise(function (ok, no) { var t = setTimeout(no, 3000); b.oniceconnectionstatechange = function () { if (up()) { clearTimeout(t); ok(); } }; });
      if (dead) return; el = document.createElement('audio'); el.autoplay = true; el.setAttribute('playsinline', ''); el.style.display = 'none'; el.srcObject = s; document.body.appendChild(el); await el.play();
      if (dead) return close(); out.connect(dest); out.disconnect(ac.destination); me.on = true;
    }
    var me = { out: out, close: close, on: false }; me.ready = go().catch(close); return me;
  };
  // one piece = 0.1 s. p = how loud the microphone is, talks = is she speaking now. Gives back the pieces that may go to her
  window.SHOPCHAT_GUARD = function () {
    var echo = 0, spoke = 0, hits = 0, open = false, tail = 0, peak = 0, wait = [];
    var still = function (buf) { return new ArrayBuffer(buf.byteLength); };
    return function (buf, p, talks) {
      if (talks) tail = 4; else if (tail) tail--;
      if (!talks && !tail) { spoke = hits = peak = 0; open = false; var l = wait; wait = []; l.push(buf); return l; }
      if (open) return [buf];
      if (talks) spoke++;
      var loud = spoke > 4 && p > Math.max(0.014, echo * 1.7); // her first 0.4 s only teaches how loud her echo is
      if (!loud) { echo = Math.max(p, peak, echo * 0.985); peak = 0; var n = wait.length + 1; wait = []; hits = 0; return Array.from({ length: n }, function () { return still(buf); }); }
      wait.push(buf); peak = Math.max(peak, p); if (++hits < 3) return []; // 0.3 s in one go = the buyer, not a syllable of hers
      open = true; l = wait; wait = []; return l; // his first letters go along too
    };
  };
})();
