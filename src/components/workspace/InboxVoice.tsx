/**
 * 🔒 INBOX · VOICE OFF / UNBLOCK (owner MD YOUSUF KHAN OK, Dec 30 2026 12:47, mockup MIRA-Voice-Limit-Design). Own file; AdminInboxHub (the one INBOX of shops and main admin) only places it.
 * Somebody who talked to MIRA by voice 3 times in a day without ordering has voice off (database: _shop_voice). The shop sees it on the chat's row and on the customer card, and opens it with one press.
 * Only the shop's owner, its people who may see the chats, or the main admin get anything here (shop_voice_list / shop_voice_free check it).
 */
import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export type VoiceOff = { store: string; visitor: string; until: string | null; talks: number; seconds: number };
type M = { channel: string; storeId?: string; visitor?: string };

export function useVoiceOff(storeIds: string[]) {
  const [rows, setRows] = useState<VoiceOff[]>([]);
  const key = storeIds.join(',');
  const load = useCallback(async () => {
    if (!key) { setRows([]); return; }
    const { data } = await supabase.rpc('shop_voice_list', { p_stores: key.split(',') });
    setRows((data as VoiceOff[]) || []);
  }, [key]);
  useEffect(() => { void load(); const t = setInterval(() => { if (!document.hidden) void load(); }, 60000); return () => clearInterval(t); }, [load]);
  const of = (m: M | null) => (m && m.channel === 'website' && m.visitor ? rows.find((r) => r.visitor === m.visitor && r.store === m.storeId) || null : null);
  return { of, load };
}

export const VoiceTag: React.FC<{ off: VoiceOff | null }> = ({ off }) => (off ? <span className="shrink-0 text-[10.5px] font-extrabold text-red-600 dark:text-red-400" data-testid="voice-off">VOICE OFF</span> : null);

export const VoiceOffBox: React.FC<{ off: VoiceOff | null; onDone: () => void }> = ({ off, onDone }) => {
  const [busy, setBusy] = useState(false);
  const [bad, setBad] = useState(false);
  if (!off) return null;
  const kv = (k: string, v: number) => <p className="flex justify-between border-t border-slate-200 py-1.5 text-[12.5px] dark:border-white/10"><span className="text-slate-500 dark:text-slate-400">{k}</span><b>{v}</b></p>;
  const free = async () => {
    setBusy(true); setBad(false);
    const { data, error } = await supabase.rpc('shop_voice_free', { p_store: off.store, p_visitor: off.visitor });
    setBusy(false);
    if (error || !data) { setBad(true); return; }
    onDone();
  };
  return (
    <div className="border-b border-slate-200 px-3 py-3 dark:border-white/10" data-testid="voice-off-box">
      <b className="block text-[14px] text-red-600 dark:text-red-400">VOICE OFF</b>
      <p className="mb-1.5 text-[12px] text-slate-500 dark:text-slate-400">{off.until ? `Opens by itself ${new Date(off.until).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true })}` : '3 days in one week. Stays off until you press UNBLOCK.'}</p>
      {kv('VOICE TALKS', off.talks)}{kv('MINUTES USED', Math.ceil(off.seconds / 60))}{kv('ORDERS', 0)}
      <button type="button" disabled={busy} onClick={() => void free()} className="mt-1.5 w-full bg-violet-600 py-2.5 text-[13px] font-extrabold text-white disabled:opacity-50">{busy ? 'OPENING…' : 'UNBLOCK'}</button>
      {bad && <p className="mt-1 text-[12px] text-red-600 dark:text-red-400">হয়নি। আবার চাপুন।</p>}
    </div>
  );
};
