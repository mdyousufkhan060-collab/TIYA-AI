/**
 * LOCKED (owner MD YOUSUF KHAN OK, Dec 3 2026 11:14 AM): SYSTEM ECHO CANCEL — PC app AND phone (one web file, both use it).
 * Before, the mic only removed ROSE's own voice; a YouTube waz / song playing on the same PC or phone went straight into
 * the mic and drowned his words. Chrome / Edge WebView2 / Android WebView 141+ can remove EVERYTHING the device plays
 * (echoCancellation "all"), like Alexa hears you over her own music. Older engines read it as plain `true` (as before).
 * Own file; used by quietMic.ts, useTiyaLiveVoice.ts and voiceAudioPipeline.ts.
 */
export const ECHO_ALL = { ideal: 'all' } as unknown as ConstrainBoolean;

let active = false;
/** call with the new mic stream: remembers whether the device really removes all its own sound */
export function noteEcho(stream: MediaStream | null | undefined): boolean {
  try {
    const s = stream?.getAudioTracks?.()[0]?.getSettings?.() as { echoCancellation?: unknown } | undefined;
    active = s?.echoCancellation === 'all';
  } catch {
    active = false;
  }
  return active;
}
/** true = a waz / song playing on this device is taken out of the mic */
export const echoAllActive = () => active;
