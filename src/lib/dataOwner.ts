/**
 * 🔒 Jan 2 2027 (seen in the data: another Gmail on the same phone took over the chat of the Gmail before it, also into its cloud). Own file. LOCKED.
 * WHAT ROSE KEEPS ON THE PHONE BELONGS TO ONE GMAIL: chat, settings (with the API keys) and memories. Another Gmail signs in → the first one's are put
 * aside under its own id and come back when it signs in again; the new Gmail starts with its own or with nothing.
 */
import { SLOT } from './shopLogin';

export const KEPT = ['tiya_settings_v1', 'tiya_chats_v1', 'tiya_memories_v1'];
const WHO = 'rose_data_uid';
let moving = false;
/** nothing may be written while the page starts again for another Gmail */
export const dataMoving = (): boolean => moving;

/** true = the things on the phone were another Gmail's and have been changed over: the page must start again */
export function claimData(uid: string, s: Storage = window.localStorage, slot = SLOT): boolean {
  try {
    const was = s.getItem(WHO + slot);
    if (was === uid) return false;
    s.setItem(WHO + slot, uid);
    if (!was) return false;
    KEPT.forEach((k) => {
      const key = k + slot, old = s.getItem(key), own = s.getItem(`${key}#${uid}`);
      s.removeItem(key); s.removeItem(`${key}#${uid}`);
      if (old !== null) s.setItem(`${key}#${was}`, old);
      if (own !== null) s.setItem(key, own);
    });
    moving = true;
    return true;
  } catch { return false; }
}
