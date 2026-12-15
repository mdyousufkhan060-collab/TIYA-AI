/** 🔒 Dec 15 2026 (owner OK): ROSE's diary about the admin — load it when he opens ROSE, write it when he leaves / every 20 min (lib/adminJournal.ts) */
import { useEffect } from 'react';
import { refreshJournal, writeJournal } from '../lib/adminJournal';

export function useAdminJournal(uid: string | undefined, isOwner: boolean): void {
  useEffect(() => {
    if (!uid || !isOwner) return;
    void refreshJournal(uid);
    const save = () => { if (document.visibilityState === 'hidden') void writeJournal(uid); };
    document.addEventListener('visibilitychange', save);
    const t = window.setInterval(() => void writeJournal(uid), 20 * 60000);
    return () => { document.removeEventListener('visibilitychange', save); window.clearInterval(t); };
  }, [uid, isOwner]);
}
