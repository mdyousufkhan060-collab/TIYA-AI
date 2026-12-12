/**
 * 🔒 Dec 12 2026 (owner OK, personal-student-mockup: PRAYER TIMES · azan alert · on/off). Own file. LOCKED.
 * Prayer times worked out on the phone itself (no internet): Bangladesh way — Fajr and Isha at 18°, Asr Hanafi (shadow ×2),
 * Dhuhr noon +1 min, Maghrib sunset +1 min. Place: the phone's location if allowed, otherwise Dhaka.
 */
export type PrayerKey = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
export const PRAYER_BN: Record<PrayerKey, string> = { fajr: 'ফজর', sunrise: 'সূর্যোদয়', dhuhr: 'যোহর', asr: 'আসর', maghrib: 'মাগরিব', isha: 'এশা' };
export const PRAYERS: PrayerKey[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
const PLACE = 'rose_prayer_place_v1';
export type Place = { lat: number; lng: number; name: string };
export const DHAKA: Place = { lat: 23.8103, lng: 90.4125, name: 'ঢাকা' };

export function loadPlace(): Place { try { return { ...DHAKA, ...(JSON.parse(localStorage.getItem(PLACE) || '{}') as Partial<Place>) }; } catch { return DHAKA; } }
export function findPlace(): Promise<Place> {
  return new Promise((ok) => {
    if (!navigator.geolocation) return ok(loadPlace());
    navigator.geolocation.getCurrentPosition((p) => {
      const pl = { lat: p.coords.latitude, lng: p.coords.longitude, name: 'আমার এলাকা' };
      try { localStorage.setItem(PLACE, JSON.stringify(pl)); } catch { /* fine */ }
      ok(pl);
    }, () => ok(loadPlace()), { timeout: 8000, maximumAge: 6 * 3600000 });
  });
}

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const fix = (a: number, b: number) => { a -= b * Math.floor(a / b); return a < 0 ? a + b : a; };

function sun(jd: number) {
  const D = jd - 2451545.0;
  const g = fix(357.529 + 0.98560028 * D, 360), q = fix(280.459 + 0.98564736 * D, 360);
  const L = fix(q + 1.915 * Math.sin(rad(g)) + 0.02 * Math.sin(rad(2 * g)), 360);
  const e = 23.439 - 0.00000036 * D;
  const RA = fix(deg(Math.atan2(Math.cos(rad(e)) * Math.sin(rad(L)), Math.cos(rad(L)))) / 15, 24);
  return { decl: deg(Math.asin(Math.sin(rad(e)) * Math.sin(rad(L)))), eqt: q / 15 - RA };
}

/** times for one day as Date objects (local Bangladesh clock, tz +6) */
export function prayerTimes(day: Date, pl: Place = loadPlace(), tz = 6): Record<PrayerKey, Date> {
  const y = day.getFullYear(), m = day.getMonth() + 1, d = day.getDate();
  const Y = m <= 2 ? y - 1 : y, M = m <= 2 ? m + 12 : m, A = Math.floor(Y / 100), B = 2 - A + Math.floor(A / 4);
  const jd = Math.floor(365.25 * (Y + 4716)) + Math.floor(30.6001 * (M + 1)) + d + B - 1524.5 - pl.lng / 360;
  const noonAt = (t: number) => fix(12 - sun(jd + t).eqt, 24);
  const angle = (a: number, t: number, ccw: boolean) => {
    const s = sun(jd + t);
    const v = deg(Math.acos((-Math.sin(rad(a)) - Math.sin(rad(s.decl)) * Math.sin(rad(pl.lat))) / (Math.cos(rad(s.decl)) * Math.cos(rad(pl.lat))))) / 15;
    return noonAt(t) + (ccw ? -v : v);
  };
  const asr = (f: number, t: number) => { const s = sun(jd + t); return angle(-deg(Math.atan(1 / (f + Math.tan(rad(Math.abs(pl.lat - s.decl)))))), t, false); };
  const h = { fajr: angle(18, 5 / 24, true), sunrise: angle(0.833, 6 / 24, true), dhuhr: noonAt(12 / 24) + 1 / 60, asr: asr(2, 13 / 24), maghrib: angle(0.833, 18 / 24, false) + 1 / 60, isha: angle(18, 18 / 24, false) };
  const out = {} as Record<PrayerKey, Date>;
  for (const k of PRAYERS) {
    const hrs = h[k] + tz - pl.lng / 15;
    const t = new Date(Date.UTC(y, m - 1, d, 0, 0, 0) - tz * 3600000 + Math.round(hrs * 60) * 60000);
    out[k] = t;
  }
  return out;
}
export const clock = (t: Date) => t.toLocaleTimeString('bn-BD', { timeZone: 'Asia/Dhaka', hour: 'numeric', minute: '2-digit' });
