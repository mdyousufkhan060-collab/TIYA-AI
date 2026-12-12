import { openOutside } from './openOutside';
/**
 * 🔒 LOCKED (owner MD YOUSUF KHAN OK, Dec 12 2026 21:56, how-to-setup-mockup): HOW TO SET UP — Personal / Student only.
 * His YouTube how-to (API key + APK setup). Phone: opens in the YouTube app; PC / browser: a new tab.
 */
export const HOW_TO_VIDEO = 'https://youtube.com/shorts/E1upGrDT5l0';

export function openHowToVideo(): void {
  const native = (window as unknown as { TiyaNative?: unknown }).TiyaNative;
  try {
    if (native) window.location.href = HOW_TO_VIDEO; // the ROSE Android app hands a YouTube link to the YouTube app
    else openOutside(HOW_TO_VIDEO); // PC app → the PC's browser; web → a new tab
  } catch { /* nothing to open with */ }
}
