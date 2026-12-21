/**
 * 🔒 Dec 21 2026 (owner MD YOUSUF KHAN: "ওরে দেখা যায় না মোবাইলে", OK on rafi_home_mockup + red colour):
 * when RAFI is the one talking, the phone home stage shows his turning globe with the eye (no video exists for him).
 * Black background, a few red stars, the globe glows while he talks. Owner only (RAFI is only ever on stage for the owner).
 * Own file; LiveAvatar.tsx shows it for agent id 'iris'.
 */
import React, { useMemo } from 'react';
import { RafiGlobe } from '../iris/RafiGlobe';

export const RafiHomeStage: React.FC<{ talking: boolean }> = ({ talking }) => {
  const size = Math.min(320, Math.round(Math.min(window.innerWidth, window.innerHeight) * 0.74));
  const stars = useMemo(
    () => Array.from({ length: 70 }, () => ({ x: Math.random() * 100, y: Math.random() * 100, o: 0.25 + Math.random() * 0.6 })),
    [],
  );
  return (
    <div className="absolute inset-0 overflow-hidden bg-black">
      {stars.map((s, i) => (
        <i key={i} className="absolute block h-[2px] w-[2px] bg-[#FCA5A5]" style={{ left: `${s.x}%`, top: `${s.y}%`, opacity: s.o }} />
      ))}
      <div className="absolute left-1/2 top-[40%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
        <RafiGlobe size={size} talking={talking} />
        <p className="mt-6 pl-[0.4em] text-[22px] font-bold tracking-[0.4em] text-[#FCA5A5]">RAFI</p>
        <p className="mt-1 text-[13px] text-[#F87171]">রাফি</p>
      </div>
    </div>
  );
};
