/**
 * LOCKED (owner, Dec 5 2026 10:31): "লেখা একবারে পুরো উঠে যায়, তারপর কথা বলে — যতটুকু কথা বলবে ততটুকু লেখা উঠবে".
 * In the fast voice (Gemini Live) her words arrive as text before the voice is played. This pacer shows them word by
 * word as the voice plays: about 15 letters a second × speech speed, from the moment her voice starts, and the rest at
 * once when her voice ends, he talks, or she is cut off. With REPLY STYLE "শুধু লেখা" (no voice) the text shows at once.
 * Own file; only useTiyaLiveVoice.ts uses it. Voice speed and engines are not touched.
 */
export class CaptionPacer {
  private full = '';
  private shown = 0;
  private started = false;
  private audioStart: number | null = null;
  private done = false;
  private timer: number | null = null;

  constructor(
    private readonly now: () => number | null, // audio clock (seconds) or null when there is no voice
    private readonly speed: () => number,
    private readonly voicePlaying: () => boolean,
    private readonly textOnly: () => boolean,
    private readonly show: (text: string, first: boolean) => void,
    private readonly audioEnd: () => number | null = () => null, // 🔒 Dec 21 2026: where her queued voice ends (audio clock)
  ) {}

  add(text: string): void {
    this.full += text;
    if (this.textOnly()) { this.reveal(this.full.length); return; }
    this.run();
  }

  /** her voice for this reply starts (or is queued) at this audio time */
  audio(startAt: number): void {
    if (this.audioStart === null) this.audioStart = startAt;
    this.run();
  }

  /** the model finished this reply (the voice may still be playing) */
  finish(): void {
    this.done = true;
    this.run();
  }

  /** show everything now and start clean for the next reply */
  flush(): void {
    if (this.full.length > this.shown) this.reveal(this.full.length);
    this.reset();
  }

  private reset(): void {
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
    this.full = '';
    this.shown = 0;
    this.started = false;
    this.audioStart = null;
    this.done = false;
  }

  private run(): void {
    if (this.timer !== null) return;
    this.timer = window.setInterval(() => this.tick(), 90);
  }

  private tick(): void {
    const t = this.now();
    if (t === null || this.textOnly()) { this.flush(); return; }
    if (this.audioStart !== null) {
      const played = Math.max(0, t - this.audioStart);
      // 🔒 Dec 21 2026 (owner: "রোজের লেখা অনেক স্লো"): a fixed 15 letters/s fell behind fast Bangla speech. Once ~1 s of her
      // voice is queued, the pace is her real one: letters received ÷ seconds of voice queued (never slower than before).
      let rate = 15 * Math.max(0.5, this.speed() || 1);
      const end = this.audioEnd();
      const queued = end !== null ? end - this.audioStart : 0;
      if (queued > 1) rate = Math.max(rate, Math.min(45, this.full.length / queued));
      let target = Math.min(this.full.length, Math.floor(played * rate));
      // whole words only
      while (target < this.full.length && !/\s/.test(this.full[target])) target++;
      if (target > this.shown) this.reveal(target);
      if (this.done && !this.voicePlaying()) { this.flush(); return; }
    } else if (this.done && !this.voicePlaying()) {
      // no voice came for this reply (e.g. muted): just show it
      this.flush();
    }
  }

  private reveal(n: number): void {
    this.shown = n;
    const first = !this.started;
    this.started = true;
    this.show(this.full.slice(0, n), first);
  }
}
