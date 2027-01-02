import { afterEach, beforeEach, expect, test, vi } from 'vitest';
vi.mock('./voiceTrace', () => ({ vtrace: vi.fn() }));
let allowed = false;
class Ctx { state = 'suspended'; onstatechange: (() => void) | null = null; destination = {}; currentTime = 0;
  resume() { if (allowed && this.state !== 'running') { this.state = 'running'; this.onstatechange?.(); } return allowed ? Promise.resolve() : new Promise<void>(() => undefined); }
  close = vi.fn(async () => { this.state = 'closed'; });
  createGain() { return { gain: { value: 1 }, connect() {}, disconnect() {} }; } }
const ear: Record<string, () => void> = {};
beforeEach(() => { allowed = false; vi.resetModules(); vi.stubGlobal('AudioContext', Ctx); vi.stubGlobal('window', { AudioContext: Ctx, addEventListener: (e: string, f: () => void) => { ear[e] = f; }, removeEventListener: () => undefined }); });
afterEach(() => vi.unstubAllGlobals());
test('shut until one click, then open, told once, and it stays open after her voice ended', async () => {
  const m = await import('./pcSpeaker'); const told = vi.fn(); m.keepSpeaker(told);
  expect(await m.speakerOpen()).toBe(false); expect(told).not.toHaveBeenCalled();
  allowed = true; ear.pointerdown(); await Promise.resolve();
  expect(told).toHaveBeenCalledTimes(1);
  await m.speakerPlayer().end(); m.speakerPlayer().pause();
  expect(await m.speakerOpen()).toBe(true);
});
