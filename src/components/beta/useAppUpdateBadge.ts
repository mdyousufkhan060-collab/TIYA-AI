/** Nov 30 2026 (owner): the APP UPDATE bar's value — "NEW 12.0.2" when a newer APK is out, "DOWNLOADING 45%" while it
 *  comes down, else nothing. Own file. */
import { useEffect, useState } from 'react';
import { appVersion, isAndroidApp, loadBeta, newer, updateLabel } from './BetaShared';
import { useUpdateProgress } from './useUpdateProgress';

export function useAppUpdateBadge(): string | undefined {
  const [ver, setVer] = useState('');
  const p = useUpdateProgress();
  useEffect(() => {
    if (!isAndroidApp()) return;
    void loadBeta().then((b) => { if (b.version && newer(b.version, appVersion() || '0')) setVer(b.version); }).catch(() => undefined);
  }, []);
  return updateLabel(p) || (ver ? `NEW ${ver}` : undefined);
}
