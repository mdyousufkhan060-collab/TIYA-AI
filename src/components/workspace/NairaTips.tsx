// 🔒 Dec 13 2026 (owner OK, mockup naira_daily_tips_shop_dashboard_mockup): NAIRA · TODAY'S TIPS on the shop Dashboard,
// right under the 4 coloured cards. No new bar or button in the menu. Tips come only from the shop's real data
// (supabase rpc shop_naira_tips): products many people open but nobody orders, chat questions the shop info can't answer,
// and chat answers NAIRA found wrong. Stock is not here (the Low stock alert below already shows it).
// Each small button opens a bar that already exists. Same in the demo admin, customers' admin and ROSE (one Dashboard).
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

type Tip = { kind: 'views' | 'missing' | 'wrong'; text_bn: string; action: string };
const LOOK: Record<Tip['kind'], [string, string]> = {
  views: ['👀', 'Open products'],
  missing: ['❓', 'Add shop info'],
  wrong: ['⚠️', 'See chats'],
};

export const NairaTips: React.FC<{ storeId: string; onOpen: (tab: string) => void }> = ({ storeId, onOpen }) => {
  const [tips, setTips] = useState<Tip[] | null>(null);
  const [at, setAt] = useState('');
  useEffect(() => {
    let live = true;
    void (async () => {
      const { data, error } = await supabase.rpc('shop_naira_tips', { p_store: storeId });
      if (!live) return;
      if (error || !data) { setTips([]); return; }
      const d = data as { tips?: Tip[]; checked_at?: string };
      setTips((d.tips || []).slice(0, 3));
      setAt(d.checked_at ? new Date(d.checked_at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '');
    })();
    return () => { live = false; };
  }, [storeId]);
  if (tips === null) return null;
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm" data-testid="naira-tips">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-pink-100 text-[13px] font-extrabold text-pink-800">N</span>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-extrabold text-slate-900">NAIRA · TODAY'S TIPS</p>
          <p className="text-[11.5px] text-slate-500">{at ? `Checked your shop · ${at}` : 'Checks your shop every morning'}</p>
        </div>
      </div>
      {tips.length === 0
        ? <p className="pt-2 text-[13px] font-bold text-emerald-700">আজ সব ঠিক আছে ✓</p>
        : tips.map((t, i) => (
          <div key={i} className={`flex gap-2 py-2 ${i < tips.length - 1 ? 'border-b border-slate-100' : ''}`}>
            <span className="text-[16px] leading-6">{LOOK[t.kind]?.[0] || '•'}</span>
            <div className="min-w-0 flex-1 text-[13px] leading-snug text-slate-800">
              {t.text_bn}
              <div className="mt-1.5">
                <button type="button" onClick={() => onOpen(t.action)} className="border border-slate-300 bg-white px-2.5 py-1 text-[12px] font-bold text-slate-700 hover:bg-slate-50">
                  {LOOK[t.kind]?.[1] || 'Open'} ›
                </button>
              </div>
            </div>
          </div>
        ))}
    </div>
  );
};
