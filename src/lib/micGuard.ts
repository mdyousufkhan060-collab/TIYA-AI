/**
 * 🔒 Dec 25 2026 (owner MD YOUSUF KHAN 22:05, freshly installed ROSE 65: "ভয়েস দিচ্ছি কিন্তু কোনো কথা বলতেছে না"):
 * the voice said READY, but not one block of sound came from the mic (voice_trace: start, ready, then nothing; no voice_diag
 * row at all — on every earlier day there were rows). The older guards only look at blocks that DO come (zeros).
 * Now: no block 2.5 s after READY → why is written down (voice_trace mic_none), the sound engines are woken, the mic is
 * opened again on a new engine read the old simple way (ScriptProcessor). Still nothing after that → he is told what to do.
 * Own file; useTiyaLiveVoice.ts only calls guardMic(). A working mic is never touched.
 */
import { vtrace } from './voiceTrace';

export interface MicGuard {
  alive: () => boolean; // the talk is still on
  blocks: () => number; // mic blocks received so far
  ctx: AudioContext;
  out: AudioContext | null;
  stream: MediaStream;
  onBlock: (raw: Float32Array) => void;
  take: (ctx: AudioContext, stream: MediaStream, tap: { disconnect(): void }) => void;
  tell: (bn: string) => void;
}

const trackInfo = (s: MediaStream) => {
  const t = s.getAudioTracks()[0];
  return t ? `${t.readyState}${t.muted ? ' muted' : ''}${t.enabled ? '' : ' off'}` : 'no track';
};

export function guardMic(g: MicGuard, first = 2500, second = 4000): void {
  // 🔒 Dec 28 2026 11:03: the phone gave the mic but its engine was still asleep ("in suspended"), his first words were lost for 2.5 s → woken at 0.3 / 0.8 / 1.4 s
  for (const t of [300, 800, 1400]) setTimeout(() => { if (g.alive() && !g.blocks() && g.ctx.state === 'suspended') { try { void g.ctx.resume(); } catch { /* the check below opens it again */ } } }, t);
  setTimeout(() => {
    if (!g.alive() || g.blocks() > 0) return;
    void (async () => {
      vtrace('mic_none', `in ${g.ctx.state} out ${g.out?.state || '-'} mic ${trackInfo(g.stream)}`);
      try { if (g.out?.state !== 'running') void g.out?.resume(); } catch { /* ignore */ }
      let why = 'new';
      try {
        g.stream.getTracks().forEach((t) => t.stop()); // Android gives the mic to one reader: let go first
        const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
        const ctx = new AudioContext({ sampleRate: g.ctx.sampleRate });
        if (!g.alive()) { st.getTracks().forEach((t) => t.stop()); void ctx.close(); return; }
        const src = ctx.createMediaStreamSource(st);
        const sp = ctx.createScriptProcessor(4096, 1, 1);
        sp.onaudioprocess = (ev) => g.onBlock(ev.inputBuffer.getChannelData(0));
        src.connect(sp);
        sp.connect(ctx.destination);
        g.take(ctx, st, { disconnect: () => { try { sp.onaudioprocess = null; sp.disconnect(); src.disconnect(); } catch { /* gone */ } } });
        if (ctx.state !== 'running') void ctx.resume();
        why = `in ${ctx.state} mic ${trackInfo(st)}`;
      } catch (e) { why = e instanceof Error ? `${e.name}: ${e.message}` : String(e); }
      setTimeout(() => {
        if (!g.alive()) return;
        const ok = g.blocks() > 0;
        vtrace(ok ? 'mic_fixed' : 'mic_dead', why);
        if (!ok) g.tell('মাইক থেকে কোনো আওয়াজ পাচ্ছি না। ফোনে আরেকটা ROSE বা কল চালু থাকলে বন্ধ করুন, তারপর ফোনের Settings → Apps → ROSE AI → Permissions → Microphone → Allow দেখে আবার চালু করুন।');
      }, second);
    })();
  }, first);
}
