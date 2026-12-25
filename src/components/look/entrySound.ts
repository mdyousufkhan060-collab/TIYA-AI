/**
 * 🔒 Dec 25 2026 (owner OK): the short sound of an entry — made in the browser, no files. Soft for the team (it must not
 * wake the mic while he talks), deep thunder for RAFI and NO laugh. Silent when the page may not play sound yet.
 */
export function entrySound(id: string): () => void {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ac = new AC();
    if (ac.state !== 'running') { void ac.close().catch(() => undefined); return () => undefined; }
    const rafi = id === 'iris';
    const out = ac.createGain(); out.gain.value = rafi ? 0.55 : 0.16; out.connect(ac.destination);
    const now = ac.currentTime + 0.05;
    const noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const hiss = (at: number, len: number, f0: number, f1: number, g: number) => {
      const s = ac.createBufferSource(); s.buffer = noise; const b = ac.createBiquadFilter(); b.type = rafi ? 'lowpass' : 'bandpass'; b.frequency.setValueAtTime(f0, now + at); b.frequency.exponentialRampToValueAtTime(f1, now + at + len);
      const v = ac.createGain(); v.gain.setValueAtTime(0.0001, now + at); v.gain.exponentialRampToValueAtTime(g, now + at + (rafi ? 0.02 : len * 0.7)); v.gain.exponentialRampToValueAtTime(0.0001, now + at + len);
      s.connect(b).connect(v).connect(out); s.start(now + at); s.stop(now + at + len + 0.05);
    };
    const tone = (at: number, f0: number, f1: number, len: number, g: number) => {
      const o = ac.createOscillator(); o.frequency.setValueAtTime(f0, now + at); o.frequency.exponentialRampToValueAtTime(f1, now + at + len);
      const v = ac.createGain(); v.gain.setValueAtTime(0.0001, now + at); v.gain.exponentialRampToValueAtTime(g, now + at + 0.015); v.gain.exponentialRampToValueAtTime(0.0001, now + at + len); o.connect(v).connect(out); o.start(now + at); o.stop(now + at + len + 0.05);
    };
    if (rafi) {
      tone(0, 44, 38, 3.8, 0.5);
      for (const [at, g] of [[0.95, 1], [1.35, 0.6], [1.6, 0.6], [2.35, 1]]) { hiss(at, 1.8, 900, 60, g); tone(at, 70, 28, 1.6, g); }
    } else {
      const hit = id === 'rose' ? 2.35 : 1.95; const base: Record<string, number[]> = { rose: [523, 659, 784, 1047], mira: [587, 740, 880, 1175], arin: [440, 554, 659, 880], zayan: [494, 622, 740, 988], naira: [523, 622, 784, 1047] };
      hiss(0.1, hit - 0.15, 300, 4200, 0.6); tone(hit, 95, 40, 0.9, 0.9); (base[id] || base.rose).forEach((f, i) => tone(hit + i * 0.05, f, f, 1.1, 0.25));
    }
    const end = window.setTimeout(() => void ac.close().catch(() => undefined), 5500);
    return () => { window.clearTimeout(end); void ac.close().catch(() => undefined); };
  } catch { return () => undefined; }
}
