// 🔒 Dec 13 2026 (owner OK 13:10, mockup review_ask_after_delivery_mockup): ASK FOR A REVIEW AFTER DELIVERY (MIRA).
// One switch right under the WHATSAPP AUTO CONFIRM card in Orders (no new bar). ON → when an order becomes Delivered,
// one day later the owner's ROSE app (phone or PC, the same way as order confirm) sends ONE WhatsApp from the shop's own
// number with the product link. Once per order; a phone that got one in the last 30 days is skipped.
// The engine is src/lib/waReviewAsk.ts. Same in the demo admin, customers' admin and ROSE (StorePanel).
import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';

export const ReviewAskSwitch: React.FC<{ store: { id: string; review_ask?: boolean }; readOnly?: boolean }> = ({ store, readOnly }) => {
  const [on, setOn] = useState(Boolean(store.review_ask));
  const [msg, setMsg] = useState('');
  const flip = async () => {
    if (readOnly) return;
    const next = !on;
    const { error } = await supabase.from('stores').update({ review_ask: next, updated_at: new Date().toISOString() }).eq('id', store.id);
    if (error) return setMsg(error.message);
    setOn(next);
    setMsg(next ? 'ON. One day after delivery, MIRA sends one review link from your WhatsApp.' : 'OFF.');
    window.dispatchEvent(new Event('rose-wa-auto-changed'));
  };
  return (
    <div data-testid="review-ask" className="-mt-1 mb-2 border border-t-0 border-white/10 bg-white/[0.04] px-3 py-2.5">
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-400 text-lg">⭐</span>
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-extrabold tracking-wider text-white">ASK FOR A REVIEW AFTER DELIVERY</p>
          <p className="text-[11px] text-slate-400">ডেলিভারির ১ দিন পর MIRA একবার রিভিউর লিংক পাঠাবে</p>
        </div>
        <button type="button" role="switch" aria-checked={on} disabled={readOnly} onClick={() => void flip()}
          className={`relative h-6 w-11 shrink-0 rounded-full transition ${on ? 'bg-emerald-500' : 'bg-slate-600'}`}>
          <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} />
        </button>
      </div>
      {msg && <p className="mt-1.5 text-[11.5px] text-teal-200">{msg}</p>}
    </div>
  );
};
