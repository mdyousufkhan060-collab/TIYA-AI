/**
 * 🔒 ONE SENTENCE IS NOT BEGUN TWICE (owner MD YOUSUF KHAN, Dec 30 2026 12:20: "একটা কথা দুইবার বলে"; his log 12:01:09 "ঠিক আছে," → cut → 12:01:10 "ঠিক আছে, তোমার এমডি …").
 * A breath or a last word of his cuts her after a word or two and Google makes the whole answer again from its start, so he heard the start twice. Now the new answer waits a
 * moment (0.6 s at most) for its first words: the same start → the part he has already heard is left out and she goes on from there; another start → nothing changes.
 * Own file; useTiyaLiveVoice.ts gives it her sound and words. Sound = 24 kHz mono, -1…1.
 */
const RATE = 24000, HOLD = 600, words = (t: string): string[] => t.normalize('NFC').toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);

/** did the new answer begin as the cut one did? null = too early to say. A word cut in half counts when it begins the same */
export function sameBegin(old: string, fresh: string): boolean | null {
  const a = words(old), b = words(fresh); if (!a.length) return false;
  const n = Math.min(a.length, 3); if (b.length < n) return b.length && b.some((w, i) => i < b.length - 1 && w !== a[i]) ? false : null;
  return a.slice(0, n).every((w, i) => b[i] === w || (i === a.length - 1 && b[i].startsWith(w)));
}
/** where to go on: the quietest 20 ms around the point he had heard up to */
export function cutPoint(f: Float32Array, heard: number): number {
  const at = Math.round(heard * RATE), w = 480, from = Math.max(0, at - RATE * 0.3), to = Math.min(f.length - w, at + RATE * 0.12); let best = Math.max(0, Math.min(at, f.length)), low = Infinity;
  for (let i = Math.round(from); i <= to; i += 240) { let s = 0; for (let k = i; k < i + w; k += 4) s += Math.abs(f[k]); if (s < low) { low = s; best = i; } } return best;
}

export class SameStart {
  private text = ''; private first = 0; private long = 0; // the answer that plays now: its words, when it began, how long its sound is (s)
  private old: { text: string; heard: number; at: number } | null = null;
  private held: Float32Array[] = []; private since = 0; private timer: ReturnType<typeof setTimeout> | null = null;
  /** true for the answer that went on from the cut one: its words take the place of the broken line */
  joined = false;
  constructor(private play: (f: Float32Array) => void, private now: () => number = () => Date.now()) {}
  words(t: string): void { this.text += t; if (this.held.length) this.decide(false); }
  sound(f: Float32Array): void {
    if (this.old && this.now() - this.old.at < 4000) { if (!this.held.length) { this.since = this.now(); this.timer = setTimeout(() => this.decide(true), HOLD); } this.held.push(f); this.decide(false); return; }
    this.old = null; this.out(f);
  }
  private out(f: Float32Array): void { if (!f.length) return; if (!this.first) this.first = this.now(); this.long += f.length / RATE; this.play(f); }
  private decide(late: boolean): void {
    if (!this.held.length || !this.old) return; const same = sameBegin(this.old.text, this.text), n = this.held.reduce((s, x) => s + x.length, 0);
    if (!late && (same === null || (same && n < (this.old.heard + 0.15) * RATE))) { if (this.now() - this.since < HOLD) return; }
    if (this.timer) clearTimeout(this.timer); this.timer = null; const all = new Float32Array(n); let o = 0; for (const x of this.held) { all.set(x, o); o += x.length; }
    const h = this.old.heard; this.old = null; this.held = [];
    if (same && n > (h + 0.05) * RATE) { this.joined = true; this.out(all.slice(cutPoint(all, h))); } else this.out(all);
  }
  /** she was cut (he spoke, a breath, a noise) */
  cut(): void {
    const heard = this.first ? Math.min(this.long, (this.now() - this.first) / 1000 - 0.15) : 0, w = words(this.text).length;
    this.drop(); this.old = heard > 0.15 && heard < 2.5 && w > 0 && w <= 8 ? { text: this.text, heard, at: this.now() } : null; this.fresh();
  }
  /** the answer is over */
  end(): void { if (this.held.length) this.decide(true); this.fresh(); }
  drop(): void { if (this.timer) clearTimeout(this.timer); this.timer = null; this.held = []; }
  private fresh(): void { this.text = ''; this.first = 0; this.long = 0; this.joined = false; }
}
