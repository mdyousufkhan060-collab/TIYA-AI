/**
 * 🔒 Dec 31 2026 09:38 (owner: "কথাগুলো ভেঙ্গে ভেঙ্গে উঠতেছে কেন"): ONE VOICE, ONE ANSWER. His log of 09:37: she began "দোকানের পুরো…", an app result came in and
 * cut her, she began "আজ কারো মেয়াদ…", the next result cut that too. A text sent to the live line stops the sentence she is saying, and the server is
 * done long before the phone has played it. Now every app note waits until her last word has really been PLAYED, and results that come together are
 * given to her as one, so he hears one whole answer. Her own rule stays: first a short line, then the result. Own file; clientApi.ts wraps the line with it.
 */
type Line = { sendRealtimeInput: (m: any) => void }; // eslint-disable-line @typescript-eslint/no-explicit-any
const isResult = (t: string) => /^\[App result/.test(t) || /result \(real data/.test(t.slice(0, 160));

export function joinNotes(list: string[]): string {
  const uniq = [...new Set(list)];
  const res = uniq.filter(isResult);
  const all = res.length ? [...res, ...uniq.filter((x) => !isResult(x) && !/You have not told him/.test(x))] : uniq;
  if (all.length === 1) return all[0];
  return `[App result, not his words] ${all.length} things came in together. Give him ONE joined spoken Bangla answer, 1 to 5 short sentences: what he asked comes first, each fact once, leave out everything that does not answer his question.\n${all.map((x, i) => `(${i + 1}) ${x.replace(/^\[App (result|note)[^\]]*\]\s*/, '')}`).join('\n')}`;
}

export class SpeakGap {
  private until = 0;
  private q: Array<{ t: string; at: number }> = [];
  private timer: ReturnType<typeof setInterval> | null = null;
  private send: ((m: { text: string }) => void) | null = null;
  lastPut = 0;
  constructor(private busy: () => boolean) {}
  /** a piece of her voice (24 kHz, 16 bit, base64): how long the phone needs to play it */
  audio(b64: string): void { this.until = Math.max(Date.now(), this.until) + ((b64.length * 3) / 4 / 2 / 24000) * 1000; }
  /** he spoke into it: nothing is playing any more */
  stop(): void { this.until = 0; }
  /** she held for a moment and goes on (falseStop.ts) */
  shift(ms: number): void { if (this.until) this.until += ms; }
  playing(): boolean { return Date.now() < this.until + 250; }
  /** a new line (start, another speaker, healed): what still waits goes to this one */
  wrap<T extends Line>(line: T): T {
    const raw = line.sendRealtimeInput.bind(line);
    this.send = raw;
    line.sendRealtimeInput = (m) => { if (typeof m?.text === 'string' && m.text.startsWith('[App')) this.put(m.text); else raw(m); };
    if (this.q.length) this.watch();
    return line;
  }
  /** 🔒 Dec 31 2026 12:02: said at once, also into a guess that is being thrown away (the short "একটু দেখে বলছি" came 6 s late because it waited for the end of the guess) */
  now(t: string): void { this.until = 0; this.go(t); }
  put(t: string): void {
    this.lastPut = Date.now();
    if (!this.q.length && !isResult(t) && !this.busy() && !this.playing()) { this.go(t); return; }
    this.q.push({ t, at: Date.now() });
    this.watch();
  }
  private watch(): void { if (!this.timer) this.timer = setInterval(() => this.tick(), 120); }
  tick(now = Date.now()): void {
    if (!this.q.length) { if (this.timer) clearInterval(this.timer); this.timer = null; return; }
    const age = now - this.q[0].at;
    if ((this.busy() && age < 15000) || (this.playing() && age < 60000) || age < 450) return; // 🔒 Dec 31 2026: a long answer (over 15 s) was cut by the next note // 0.45 s: two results of one question meet
    const list = this.q.map((x) => x.t);
    this.q = [];
    this.go(joinNotes(list));
  }
  private go(text: string): void { try { this.send?.({ text }); } catch { /* the call ended */ } }
  end(): void { this.q = []; this.until = 0; this.send = null; if (this.timer) clearInterval(this.timer); this.timer = null; }
}
