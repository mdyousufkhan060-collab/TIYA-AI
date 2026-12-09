/**
 * 🔒 Dec 9 2026 16:17 (owner MD YOUSUF KHAN: "আমি দুইবার বলেছি, ভয়েস ৬-৭ বার উঠছে, রোজ ঠিকমতো কথা বলতে পারছে না"):
 * ROSE's voice was played straight from Web Audio. Chrome / Edge / WebView2 cancel echo ONLY for sound that comes
 * through a WebRTC call, so her own voice from the speaker went back into the mic, was heard as him talking, and cut
 * her off. This sends her voice through a local WebRTC loop (this device to itself) and plays it from an <audio>
 * element — the same way call apps (Meet, Zoom) play the other person — so the browser's echo canceller removes it
 * from the mic. If anything fails, her voice plays the old way (nothing breaks). Own file.
 */
export type EchoLoop = { close: () => void; ok: boolean };

export async function playThroughEchoLoop(ctx: AudioContext, node: AudioNode): Promise<EchoLoop> {
  const direct = (): EchoLoop => {
    try { node.connect(ctx.destination); } catch { /* ignore */ }
    return { close: () => undefined, ok: false };
  };
  if (typeof RTCPeerConnection === 'undefined' || typeof ctx.createMediaStreamDestination !== 'function' || typeof document === 'undefined') return direct();
  let a: RTCPeerConnection | null = null;
  let b: RTCPeerConnection | null = null;
  let el: HTMLAudioElement | null = null;
  const close = () => {
    try { a?.close(); } catch { /* ignore */ }
    try { b?.close(); } catch { /* ignore */ }
    try { if (el) { el.pause(); el.srcObject = null; el.remove(); } } catch { /* ignore */ }
    a = b = null; el = null;
  };
  try {
    const dest = ctx.createMediaStreamDestination();
    node.connect(dest);
    a = new RTCPeerConnection();
    b = new RTCPeerConnection();
    const A = a, B = b;
    A.onicecandidate = (e) => { if (e.candidate) void B.addIceCandidate(e.candidate).catch(() => undefined); };
    B.onicecandidate = (e) => { if (e.candidate) void A.addIceCandidate(e.candidate).catch(() => undefined); };
    const got = new Promise<MediaStream>((res, rej) => {
      B.ontrack = (e) => res(e.streams[0] || new MediaStream([e.track]));
      setTimeout(() => rej(new Error('loop timeout')), 4000);
    });
    dest.stream.getAudioTracks().forEach((t) => A.addTrack(t, dest.stream));
    const offer = await A.createOffer();
    // her voice is speech: keep Opus at full band, no comfort noise, mono
    await A.setLocalDescription(offer);
    await B.setRemoteDescription(offer);
    const answer = await B.createAnswer();
    await B.setLocalDescription(answer);
    await A.setRemoteDescription(answer);
    const stream = await got;
    el = document.createElement('audio');
    el.autoplay = true;
    el.setAttribute('playsinline', 'true');
    el.style.display = 'none';
    el.srcObject = stream;
    document.body.appendChild(el);
    await el.play();
    return { close, ok: true };
  } catch {
    close();
    try { node.disconnect(); } catch { /* ignore */ }
    return direct();
  }
}
