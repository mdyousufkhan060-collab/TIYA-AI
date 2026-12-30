/** who is talking now, without loading the whole agentTalk.ts (roseLook.ts is used by it). Same key and 30-minute rule. */
import { onlyRose } from './onlyRose';
export function talkAgent(): string | null {
  if (onlyRose()) return null; // 🔒 Dec 30 2026
  try {
    const v = JSON.parse(localStorage.getItem('rose_talk_agent') || 'null') as { id: string; at: number } | null;
    return v && Date.now() - v.at < 30 * 60 * 1000 ? v.id : null;
  } catch { return null; }
}
