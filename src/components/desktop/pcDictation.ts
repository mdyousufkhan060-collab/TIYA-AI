/**
 * 🔒 LOCKED (owner, Dec 1 8:26 PM): PC home message box mic = DICTATION only.
 * What he says is written into "Type your message..." (he can fix it, then send). It does NOT start a voice talk.
 * Browser speech (Chrome / Edge). Its own file.
 */
type Rec = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: any) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: any) => void) | null;
  start: () => void;
  stop: () => void;
};

export const canDictate = (): boolean =>
  typeof window !== 'undefined' && Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

/** Starts listening. onText gets the full text so far (final + live). Returns a stop function. */
export function startDictation(lang: string, onText: (t: string) => void, onDone: () => void): () => void {
  const C = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!C) { onDone(); return () => {}; }
  const r: Rec = new C();
  r.lang = lang;
  r.continuous = true;
  r.interimResults = true;
  let finalText = '';
  r.onresult = (e: any) => {
    let live = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const t = e.results[i][0]?.transcript || '';
      if (e.results[i].isFinal) finalText += (finalText ? ' ' : '') + t.trim();
      else live += t;
    }
    onText((finalText + (live ? ' ' + live : '')).trim());
  };
  r.onend = onDone;
  r.onerror = () => onDone();
  try { r.start(); } catch { onDone(); }
  return () => { try { r.stop(); } catch { /* ignore */ } };
}
