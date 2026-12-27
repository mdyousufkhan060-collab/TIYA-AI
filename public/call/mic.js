// CALL MIRA: the microphone in small pieces, made 16 kHz (own file: runs on the sound thread)
class Mic extends AudioWorkletProcessor {
  constructor() { super(); this.r = sampleRate / 16000; this.pos = 0; this.sum = 0; this.n = 0; this.out = []; }
  process(inp) {
    const x = inp[0] && inp[0][0]; if (!x) return true;
    for (let i = 0; i < x.length; i++) { // mean of the samples between two outputs = a simple low-pass, enough for speech
      this.sum += x[i]; this.n++; this.pos++;
      if (this.pos >= this.r) { this.pos -= this.r; const v = Math.max(-1, Math.min(1, this.sum / this.n)); this.out.push(v * 32767); this.sum = 0; this.n = 0; }
    }
    if (this.out.length >= 1600) { const b = Int16Array.from(this.out.splice(0, 1600)); let p = 0; for (const s of b) p += Math.abs(s); this.port.postMessage({ b: b.buffer, p: p / b.length / 32767 }, [b.buffer]); }
    return true;
  }
}
registerProcessor('mira-mic', Mic);
