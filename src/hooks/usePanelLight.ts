import { useEffect, useState } from 'react';

/**
 * LOCKED (owner, Nov 30 2026): ☀️ / 🌙 for ROSE's Settings, WORKSPACE and Admin panel. Dark by default; light uses the
 * same .adm-light rules as the shop admin. Remembered on this device; every open page follows at once. Its own file.
 */
const KEY = 'rose_panel_light';
const EV = 'rose-panel-theme';
const read = () => {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
};

export function usePanelLight(): [boolean, () => void] {
  const [light, setLight] = useState(read);
  useEffect(() => {
    const on = () => setLight(read());
    window.addEventListener(EV, on);
    return () => window.removeEventListener(EV, on);
  }, []);
  const flip = () => {
    try {
      const next = !read();
      localStorage.setItem(KEY, next ? '1' : '0');
      localStorage.setItem('rose_admin_theme', next ? 'light' : 'dark'); // Dec 18 2026: the shop admin follows too
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new Event(EV));
  };
  return [light, flip];
}
