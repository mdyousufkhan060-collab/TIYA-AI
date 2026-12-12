/** 🔒 Dec 12 2026 (ROSE 45): "ঠিক সময়ে বাজাতে অনুমতি দিন" — only when the phone may ring late. Own file. */
import React, { useState } from 'react';
import { askExact, phoneNeedsExact, syncAlarms } from '../../lib/phoneAlarms';

export const ExactAlarmNote: React.FC = () => {
  const [msg, setMsg] = useState('');
  const [, tick] = useState(0);
  if (!phoneNeedsExact()) return null;
  return (
    <div className="rounded-2xl border-2 border-amber-200 bg-amber-50 p-3 text-[12.5px] text-amber-900">
      ⏰ ফোন অ্যালার্ম কয়েক মিনিট দেরিতে বাজাতে পারে। ঠিক মিনিটে বাজাতে একবার অনুমতি দিন।
      <button type="button" onClick={() => { setMsg(askExact()); window.setTimeout(() => { void syncAlarms().then(() => tick((x) => x + 1)); }, 4000); }}
        className="mt-2 block w-full rounded-xl bg-amber-500 px-3 py-2 text-[13px] font-extrabold text-white">ঠিক সময়ে বাজাতে অনুমতি দিন</button>
      {msg && <p className="mt-1.5">{msg}</p>}
    </div>
  );
};
