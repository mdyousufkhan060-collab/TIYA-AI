/**
 * 🔒 Dec 25 2026 (owner MD YOUSUF KHAN 22:55 / 22:58 "হ্যাঁ"): TWO SEPARATE ROSEs — ছোট রোজ on the phone, বড় রোজ on the PC.
 * Before, both used one talk (user_chat_messages), so what he said on the phone came up on the PC.
 * Now each message carries where it was said (source "voice:phone" / "chat:pc") and each ROSE reads only her own talk.
 * Rows from before (no mark) stay visible on both until they roll off (last 200). MEMORY, name, shop and settings stay shared.
 * A sentence that begins with the other one's name gets no reply here. Own file; App.tsx, clientApi.ts and prompts.ts only call it.
 */
export type RoseSide = 'phone' | 'pc';

export function roseSide(): RoseSide {
  try {
    if ((window as unknown as { TiyaNative?: unknown }).TiyaNative) return 'phone';
    return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ? 'phone' : 'pc';
  } catch { return 'pc'; }
}

/** what is written to the cloud (never empty: an empty source made the whole save fail) */
export const cloudSource = (s: string | null | undefined): string => `${s === 'voice' ? 'voice' : 'chat'}:${roseSide()}`;
export const localSource = (s: string | null | undefined): 'voice' | 'chat' => (String(s || '').startsWith('voice') ? 'voice' : 'chat');
/** PostgREST filter: everything except the other ROSE's own rows */
export const otherRoseRows = (): string => `%:${roseSide() === 'phone' ? 'pc' : 'phone'}`;

const RO = '(?:রোজ|রোজা|রোস|rose|roz)';
const SMALL = new RegExp(`^(?:এই|ও|ওই|আচ্ছা|হ্যালো|hey|ok)?\\s*(?:ছোট|ছোটো|choto|small)\\s*${RO}(?![\\u0980-\\u09FFa-z])`, 'i');
const BIG = new RegExp(`^(?:এই|ও|ওই|আচ্ছা|হ্যালো|hey|ok)?\\s*(?:ব(?:ড়|ড\\u09BC|র)(?:ো)?|boro|big)\\s*${RO}(?![\\u0980-\\u09FFa-z])`, 'i');

/** "ছোট রোজ, …" heard by the PC (or "বড় রোজ, …" heard by the phone): not for this one. "বড় রোজকে কল দাও" IS for this one. */
export function forOtherRose(heard: string, side: RoseSide = roseSide()): boolean {
  const h = String(heard || '').trim().normalize('NFC');
  return side === 'pc' ? SMALL.test(h) : BIG.test(h);
}

export function twoRosesRule(side: RoseSide = roseSide()): string {
  const me = side === 'phone' ? 'ছোট রোজ (the ROSE on the PHONE)' : 'বড় রোজ (the ROSE on the PC / laptop)';
  const she = side === 'phone' ? 'বড় রোজ, the ROSE on his PC' : 'ছোট রোজ, the ROSE on his phone';
  return `TWO ROSEs: you are ${me}. Your name is still ROSE / রোজ; he may call you "${side === 'phone' ? 'ছোট রোজ' : 'বড় রোজ'}". There is also ${she}. You two have separate talks: you do not see what he said to her, so never claim it; his saved memories, name and shop are shared.${side === 'phone' ? ' When he wants something from her ("বড় রোজকে ফোন দাও / বলো …") call call_big_rose at once with what he wants; tell him only what she really answered.' : ' She can ring you from the phone; what comes in that way is his own request, do it like any other. You cannot ring the phone: say so honestly if he asks.'}`;
}
