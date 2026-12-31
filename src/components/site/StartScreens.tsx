/**
 * 🔒 Jan 1 2027 00:48 (owner MD YOUSUF KHAN: "একটা মোবাইল রাখো, একটা পিসি রাখো, ওটার নিচে একটা জিমেইল, প্রত্যেকটা দোকানে একটা একটা") — own file.
 * One shop of /start as it looks on a computer, with a phone standing in front. The computer opens the shop wide, the phone opens it as a phone.
 * Pictures: public/start-pc/<shop>.webp (1093×649) and <shop>-phone.webp (335×726). After a change of the shops' look take them again (docs/work-notes/2027-01-01-…).
 */
import React from 'react';
import { PhoneBanner } from './PhoneBanner'; // 🔒 Dec 31 2026 20:56: the phone's banner changes by itself

type P = { k: string; n: number; name: string; photo: string; nav: Array<[string, string]>; mark: boolean; onOpen: (at: string, wide?: boolean) => void };
export const StartScreens: React.FC<P> = ({ k, n, name, photo, nav, mark, onOpen }) => {
  const swap = (e: React.SyntheticEvent<HTMLImageElement>) => { const i = e.currentTarget; if (photo && i.src !== photo) { i.src = photo; i.style.objectFit = 'cover'; } }; // a new shop without a picture yet
  return (
    <div className="relative pb-[4%] pr-[5%]" style={{ outline: mark ? '4px solid #e5337f' : undefined, outlineOffset: 8 }}>
      <button type="button" data-testid={`pc-${k}`} aria-label={`${name} · কম্পিউটারে দেখুন`} onClick={() => onOpen('', true)} className="block w-full">
        <span className="block bg-[#14161c] p-[1.6%] shadow-[0_14px_28px_rgba(80,10,50,0.22)]" style={{ borderRadius: 10 }}>
          <img src={`/start-pc/${k}.webp`} alt={`${name} কম্পিউটারে`} width={1093} height={649} loading="lazy" className="block aspect-[1093/649] h-auto w-full bg-[#f9d5e3]" style={{ borderRadius: 4 }} onError={swap} />
        </span>
        <span className="mx-auto block h-[14px] w-[14%] bg-[linear-gradient(180deg,#8d93a1,#c3c8d2)]" />
        <span className="mx-auto block h-[7px] w-[34%] bg-[#aab0bd]" style={{ borderRadius: '6px 6px 0 0' }} />
      </button>
      <div className="absolute bottom-0 right-0 w-[25%] bg-[#14161c] p-[1.1%] shadow-[0_10px_22px_rgba(60,8,38,0.4)]" style={{ borderRadius: 14 }}>
        <div className="relative overflow-hidden bg-white" style={{ borderRadius: 10 }}>
          <button type="button" aria-label={`${name} · মোবাইলে দেখুন`} onClick={() => onOpen('')} className="relative block w-full">
            <img src={`/start-pc/${k}-phone.webp`} alt={`${name} মোবাইলে`} width={335} height={726} loading="lazy" className="block aspect-[335/726] h-auto w-full bg-[#f9d5e3]" onError={swap} />
            <PhoneBanner k={k} n={n} />
          </button>
          <div className="absolute inset-x-0 bottom-0 grid h-[10%] grid-cols-5">
            {nav.map(([at, t]) => <button key={t} type="button" aria-label={`${name} · ${t}`} onClick={() => onOpen(at)} className="active:bg-[#e5337f]/20" />)}
          </div>
        </div>
      </div>
    </div>
  );
};
