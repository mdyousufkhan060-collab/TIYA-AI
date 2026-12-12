/** 🔒 Dec 12 2026: shared look for the Personal / Student daily pages (same as the Settings pages). Own file. */
import React from 'react';
export const card = 'rounded-2xl border-2 border-slate-100 bg-white p-3 shadow-[0_3px_10px_rgba(15,23,42,.06)]';
export const btn = 'rounded-xl px-3 py-2 text-[13px] font-extrabold disabled:opacity-50';
export const input = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-[13.5px] text-slate-900 outline-none focus:border-teal-500';
export const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => <p className="text-[11px] font-extrabold tracking-widest text-teal-700">{children}</p>;
export const Note: React.FC<{ children: React.ReactNode }> = ({ children }) => <p className="px-1 text-[12.5px] leading-relaxed text-slate-500">{children}</p>;
export const bn = (n: number | string) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
export const tk = (n: number) => `৳${bn(Math.round(n).toLocaleString('en-IN'))}`;
export const ymd = (d = new Date()) => d.toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
export const dayStart = (d = new Date()) => new Date(`${ymd(d)}T00:00:00+06:00`);
export const hm = (t: Date | string) => new Date(t).toLocaleTimeString('bn-BD', { timeZone: 'Asia/Dhaka', hour: 'numeric', minute: '2-digit' });
export const dayName = (t: Date | string) => new Date(t).toLocaleDateString('bn-BD', { timeZone: 'Asia/Dhaka', weekday: 'short', day: 'numeric', month: 'short' });
