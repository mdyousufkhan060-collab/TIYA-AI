/**
 * 🔒 LOCKED Jan 2 2027 (owner MD YOUSUF KHAN 19:34 + 19:53 "ওইভাবেই চালাও"): 3 MONTHS stands first and big in every price table, the other lengths under it, 1 month last and small.
 * Live prices only; the old price (3 × one month) is real because one month is still sold. The plain-HTML pages show the same card from public/webprice.js: change both together. Own file.
 */
import React from 'react';

const bn = (n: number) => Math.round(n).toLocaleString('en-US').replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);

export const ThreeFirst: React.FC<{ one: number; three: number; dark?: boolean; className?: string }> = ({ one, three, dark, className = 'mb-2.5' }) => {
  if (!(one > 0) || !(three > 0)) return null;
  const was = one * 3, pct = Math.round((1 - three / was) * 100), cut = was > three;
  return (
    <div className={`border-2 border-[#0f7a43] text-left ${dark ? 'bg-[#0d1711] text-white' : 'bg-[#f1faf4] text-[#14141a]'} ${className}`} data-testid="three-first">
      <div className="flex items-center justify-between gap-3 bg-[#0f7a43] px-3 py-2 text-white"><b className="text-[16px]">৩ মাস একসাথে</b>{cut && <b className="shrink-0 text-[16px]">{bn(pct)}% ছাড়</b>}</div>
      <div className="flex flex-wrap items-baseline gap-x-3 px-3 pt-2.5">
        {cut && <s className={`text-[19px] ${dark ? 'text-[#b4b4be]' : 'text-[#5b5b66]'}`}>{bn(was)}</s>}
        <b className={`text-[32px] leading-none ${dark ? 'text-[#4ade80]' : 'text-[#0f7a43]'}`}>{bn(three)} <span className="text-[16px]">টাকা</span></b>
      </div>
      <p className="px-3 pb-2.5 pt-1.5 text-[14.5px]">মাসে পড়ে <b>{bn(three / 3)} টাকা</b>। তিন মাস নিশ্চিন্তে দোকান দাঁড় করানোর সময় পাবেন।</p>
    </div>
  );
};
