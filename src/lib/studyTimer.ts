/** 🔒 Dec 12 2026 (owner OK): STUDY TIMER minutes per day (this device). Own file. */
const KEY = 'rose_study_minutes_v1';
type Log = Record<string, number>;
const load = (): Log => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') as Log; } catch { return {}; } };
const day = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
export const studyToday = () => load()[day()] || 0;
export function addStudy(min: number) { const l = load(); l[day()] = (l[day()] || 0) + min; try { localStorage.setItem(KEY, JSON.stringify(l)); } catch { /* fine */ } }
export function studyWeek(): number { const l = load(); let s = 0; for (let i = 0; i < 7; i++) s += l[new Date(Date.now() - i * 864e5).toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' })] || 0; return s; }
