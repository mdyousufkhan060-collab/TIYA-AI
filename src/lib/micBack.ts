/**
 * 🔒 Dec 30 2026 14:29 (owner, picture from his phone: "একই কথা কয়বার বলতাছে"): "দুঃখিত বস, তোমার কথা মাঝপথে কেটে গিয়েছিল। আরেকবার বলবে?" three times in a row.
 * Why: after a job in Facebook the phone gave the mic only zeros; it was opened again three times, and every time ROSE was told that his voice had been cut,
 * although he had said nothing. Now she is told only when he was really speaking just before the cut (his voice, not hers), and once in a talk at most.
 * Own file, no imports; useTiyaLiveVoice.ts asks it.
 */
export class MicBack {
  private loud = 0; private run = 0; private cut = false; private told = false;
  /** every mic block: how loud, and is ROSE herself talking now (then the mic may hear her) */
  block(rms: number, zero: boolean, hers: boolean, now = Date.now()): void {
    if (zero) { if (!this.run++) this.cut = now - this.loud < 900 && this.loud > 0; return; }
    this.run = 0;
    if (!hers && rms > 0.012) this.loud = now;
  }
  /** the mic was opened again: may ROSE ask him to say it once more? */
  mayAsk(): boolean { if (!this.cut || this.told) return false; this.told = true; return true; }
}
