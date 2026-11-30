/** Nov 30 2026 (owner): live update progress from the Android app ('rose-update' events, AppUpdater.kt). Own file. */
import { useEffect, useState } from 'react';
import { UpdateProgress, updateNow } from './BetaShared';

export function useUpdateProgress(): UpdateProgress {
  const [p, setP] = useState<UpdateProgress>(() => updateNow());
  useEffect(() => {
    const on = (e: Event) => setP(((e as CustomEvent).detail as UpdateProgress) || updateNow());
    window.addEventListener('rose-update', on);
    return () => window.removeEventListener('rose-update', on);
  }, []);
  return p;
}
