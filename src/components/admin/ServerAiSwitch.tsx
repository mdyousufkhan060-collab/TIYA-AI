import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { loadServerAiSwitch } from '../../lib/serverAiSwitch';

/**
 * 🔒 Dec 14 2026 16:27 (owner MD YOUSUF KHAN OK, mockup server_ai_switch_mockup): SERVER AI master switch.
 * Main admin › ☰ › Money › 1.3 Prices & AI keys › "AI key & billing", first line.
 * OFF = no AI runs on OUR keys for anyone (admin too) and token packages can't be bought → ৳0 spending.
 * ON = paid users (and the admin) use the server keys again, the old way. Turning ON asks first.
 * Server side: site_settings 'server_ai_on', set_server_ai_on() (admins only), migration server_ai_master_switch.
 * Own file; AdminAiKeyPage shows it.
 */
export const ServerAiSwitch: React.FC = () => {
  const [on, setOn] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [money, setMoney] = useState(false); // 🔒 Dec 27 2026: OFF by itself because the key's money is gone (_server_ai_watch)

  useEffect(() => {
    void supabase.from('site_settings').select('value').eq('key', 'server_ai_on').maybeSingle()
      .then(({ data }) => setOn(data?.value === true));
    void supabase.from('site_settings').select('value').eq('key', 'server_ai_why').maybeSingle()
      .then(({ data }) => setMoney(data?.value === 'money'));
  }, []);

  const flip = async () => {
    if (on === null || busy) return;
    const next = !on;
    if (next && !window.confirm('চালু করলে আমাদের key দিয়ে AI চলবে, খরচ শুরু হবে। নিশ্চিত?')) return;
    setBusy(true);
    setMsg('');
    const { data, error } = await supabase.rpc('set_server_ai_on', { p_on: next });
    setBusy(false);
    if (error || !data?.ok) { setMsg('Could not change. Try again.'); return; }
    setOn(next);
    setMoney(false);
    void loadServerAiSwitch(); // this phone follows at once
    setMsg(next ? 'SERVER AI is ON.' : 'SERVER AI is OFF. ৳0 spending.');
  };

  const off = on === false;
  return (
    <div className={`rounded-2xl border p-3.5 ${off ? 'border-rose-300 bg-white dark:border-rose-500/40 dark:bg-[#11151E]' : 'border-emerald-300 bg-white dark:border-emerald-500/40 dark:bg-[#11151E]'}`}>
      <div className="flex items-center gap-2.5">
        <div className="min-w-0 flex-1">
          <p className="text-[12.5px] font-extrabold tracking-wide text-slate-900 dark:text-white">SERVER AI</p>
          <p className={`text-[10.5px] font-bold ${off ? 'text-rose-600 dark:text-rose-300' : 'text-emerald-600 dark:text-emerald-300'}`}>
            {on === null ? '…' : off ? (money ? 'OFF BY ITSELF · KEY MONEY FINISHED' : 'OFF · ৳0 spending') : 'ON · our keys are in use'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void flip()}
          disabled={on === null || busy}
          aria-label={off ? 'Turn SERVER AI on' : 'Turn SERVER AI off'}
          className={`relative h-[26px] w-[46px] shrink-0 rounded-full transition ${off ? 'bg-slate-300 dark:bg-white/15' : 'bg-emerald-500'}`}
        >
          <span className={`absolute top-[3px] h-5 w-5 rounded-full bg-white shadow transition-all ${off ? 'left-[3px]' : 'left-[23px]'}`} />
        </button>
      </div>
      <p className="mt-2 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
        {off && money
          ? 'টাকার কী-র টাকা শেষ বা কী বন্ধ, তাই সবাই এখন নিজের ফ্রি key-তে চলছে। টাকা ভরার পর এখান থেকে আপনি নিজে চালু করুন।'
          : off
          ? 'বন্ধ: আমাদের key দিয়ে কারও AI চলবে না (এডমিনসহ)। টোকেন প্যাকেজ কেনা বন্ধ। নিজের ফ্রি key-এর ব্যবহারকারীরা আগের মতো চালাবে।'
          : 'চালু: শুধু যাকে আপনি CUSTOMERS থেকে AI দিয়েছেন (বা যে টোকেন কিনেছে) সে আমাদের key দিয়ে চালাবে। আপনার নিজের Gmail, টিম আর MIRA-ও শুধু CUSTOMERS-এ আপনার Gmail-এর AI চালু থাকলে।'}
      </p>
      {msg && <p className="mt-1 text-[11px] font-bold text-slate-700 dark:text-slate-200">{msg}</p>}
    </div>
  );
};
