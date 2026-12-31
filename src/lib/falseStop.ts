/**
 * 🔒 SHE IS NOT STOPPED BY HER OWN VOICE (owner MD YOUSUF KHAN, Dec 31 2026 12:30: "কথা কিছু দূর বলে স্টপ হয়ে যাচ্ছে কেন"). voice_diag 12:27-12:30: three answers were cut by the app
 * itself ("barges 1") and not one word of his was heard after it: the phone's mic had given silence for a while, the app had learned "her echo is nothing",
 * and the next bit of echo or room noise was taken for him. Now a sound over her only makes her HOLD: her voice stands still at once (he notices no
 * difference when he really speaks). While she is silent there is no echo: is somebody still talking → it was him, she stops for good, and the start of his
 * words goes along. Silence → it was her own sound, she goes on from the very same place. A short word of his ("থামো") goes to the server too, which stops her.
 * Own file; clientApi.ts (gateNoise) feeds it, useTiyaLiveVoice.ts holds and goes on.
 */
/* 🔒 Dec 31 2026 13:50 (his phone 13:37: cut again, "barges 2", no word of his after it): the rest of her own sound in the room was longer than the first look. A voice is now only
 * "maybe him": she keeps still, his mic is open, and she stops for good when WORDS of his arrive (clientApi) or the server says so. No words → she goes on. */
export class FalseStop {
  private at = 0; private voice = 0; private proof = 0; private loudAt = 0;
  static TAIL = 300; static LOOK = 950; static PROOF = 2200; static MOST = 4500;
  get active(): boolean { return this.at > 0; }
  get proving(): boolean { return this.proof > 0; }
  begin(now: number): void { this.at = now; this.voice = 0; this.proof = 0; }
  end(): void { this.at = 0; this.proof = 0; }
  /** one mic piece while she holds. 'maybe' = a voice, wait for his words; 'on' = nobody, she goes on */
  hear(rms: number, seconds: number, floor: number, now: number): 'maybe' | 'on' | '' {
    if (!this.at) return '';
    const loud = rms > Math.max(0.012, floor * 2.2);
    if (this.proof) {
      if (loud) this.loudAt = now;
      const t = now - this.proof;
      if ((t >= FalseStop.PROOF && now - this.loudAt > 600) || t >= FalseStop.MOST) { this.end(); return 'on'; }
      return '';
    }
    if (now - this.at > FalseStop.TAIL && loud) this.voice += seconds; // the first moment is the rest of her own sound in the room
    if (this.voice >= 0.2) { this.proof = now; this.loudAt = now; return 'maybe'; }
    if (now - this.at >= FalseStop.LOOK) { this.end(); return 'on'; }
    return '';
  }
}
/** a mic that gives dead silence (Android does it while she speaks) teaches nothing about how loud her echo is */
export const deadMic = (rms: number): boolean => rms < 0.0002;
