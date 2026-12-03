/**
 * LOCKED (owner MD YOUSUF KHAN OK, Dec 3 2026 11:40 AM): "এটা আমার অমুক ফোল্ডারে সেভ করো" — "এটা" is ROSE's last
 * answer. App.tsx keeps it here; the PC agent (pcAgent.ts) gets it as the text to save. Own file.
 */
let last = '';
export const setLastReply = (t: string) => { last = String(t || '').slice(0, 20000); };
export const lastReply = () => last;
