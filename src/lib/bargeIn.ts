/**
 * 🔒 HE SPEAKS → SHE IS QUIET (owner MD YOUSUF KHAN, Dec 30 2026 12:08 and 12:20: "মাঝখানে কথা বললে চুপ হয়ে যাবে … সব জায়গায় বসাও"). The same measure as SHOPCHAT_BARGE in
 * public/shopchat/echo.js, for ROSE herself on phone and PC. The old bar learned his own voice as her echo when he spoke over her in a normal voice, so she went on talking.
 * Here her echo is measured against what she is really saying at that moment, so in her small pauses he is heard at once. It only ADDS to the old bar (clientApi.gateNoise);
 * on the PC it is stricter, because her voice comes out of the speaker loud there. Own file.
 */
let env: Array<[number, number]> = [];
/** her voice, queued to play: at = when (ms), f = 24 kHz sound */
export function herSound(at: number, f: Float32Array): void {
  for (let k = 0, t = at; k < f.length; k += 1200, t += 50) { let s = 0; const e = Math.min(f.length, k + 1200); for (let i = k; i < e; i += 4) s += f[i] * f[i]; env.push([t, Math.sqrt((s * 4) / (e - k))]); }
  if (env.length > 1500) { const n = Date.now() - 2000; env = env.filter((x) => x[0] > n); }
}
export const herStop = (): void => { env = []; };
/** she held for a moment (falseStop.ts) and goes on: what is still to come moves on by that time */
export const herShift = (from: number, ms: number): void => { env = env.map((x) => (x[0] > from ? [x[0] + ms, x[1]] : x)); };
export const herLoud = (now: number): number => env.reduce((m, x) => (x[0] > now - 600 && x[0] < now + 60 && x[1] > m ? x[1] : m), 0);

export class BargeIn {
  private ratio = 0; private floor = 0.004; private spoke = 0; private seen = 0; private marks: boolean[] = [];
  constructor(private pc = false) {}
  /** one mic piece (about 0.085 s). true = he is speaking over her */
  hear(p: number, talks: boolean, out: number): boolean {
    if (!talks) { this.floor = Math.min(0.02, this.floor * 0.9 + p * 0.1); this.spoke = 0; this.marks = []; return false; }
    this.spoke++; if (p < 0.0002) { this.marks.push(false); if (this.marks.length > (this.pc ? 7 : 5)) this.marks.shift(); return false; } // 🔒 Dec 31 2026: a dead mic teaches nothing (falseStop.ts)
    const o = Math.max(out, 0.004), loud = this.spoke > 4 && p > Math.max(this.pc ? 0.02 : 0.012, this.floor * 2.2, this.ratio * o * (this.pc ? 2.2 : 1.7) + this.floor);
    if (!loud && o > 0.03) { const now = Math.max(0, p - this.floor) / o; this.ratio = now > this.ratio ? Math.min(now, this.seen++ < 7 ? 3 : this.ratio * 1.12 + 0.01) : this.ratio + (now - this.ratio) * 0.02; }
    this.marks.push(loud); const size = this.pc ? 7 : 5; if (this.marks.length > size) this.marks.shift();
    return this.marks.filter(Boolean).length >= (this.pc ? 5 : 3);
  }
}
