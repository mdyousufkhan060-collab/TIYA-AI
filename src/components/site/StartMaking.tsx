/**
 * 🔒 Dec 31 2026 22:46 (owner MD YOUSUF KHAN: the price page showed for a moment after the Gmail login and people thought they must pay):
 * the calm screen between the Gmail login and the new shop. No price ever stands here. Own file.
 */
import React from 'react';

export const StartMaking: React.FC<{ ready: boolean }> = ({ ready }) => (
  <div role="status" data-testid="start-making" className="fixed inset-0 z-[70] grid place-items-center bg-[#fde8f0] px-6 text-center text-[#3b0a24]" style={{ fontFamily: 'Poppins, system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans Bengali", sans-serif' }}>
    <style>{'@keyframes stmk{0%{transform:translateX(-100%)}100%{transform:translateX(250%)}}'}</style>
    <div className="w-full max-w-[340px]">
      <p className="text-[15px] font-bold text-[#0f7a43]">✓ লগইন হয়েছে</p>
      <p className="mt-2 text-[24px] font-extrabold leading-snug text-[#6d0f3f]">{ready ? 'আপনার দোকান তৈরি হচ্ছে' : 'একটু অপেক্ষা করুন'}</p>
      <div className="mt-5 h-[6px] overflow-hidden bg-[#f6c3d7]"><div className="h-full w-2/5 bg-[#c21f66]" style={{ animation: 'stmk 1.2s ease-in-out infinite' }} /></div>
      <p className="mt-5 text-[16px] font-semibold">১৫ দিন সম্পূর্ণ ফ্রি</p>
      <p className="text-[14.5px] text-[#6b5160]">এখন কোনো টাকা লাগবে না</p>
    </div>
  </div>
);
