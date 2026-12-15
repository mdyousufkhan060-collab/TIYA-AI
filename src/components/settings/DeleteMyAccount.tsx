// 🔒 Dec 15 2026 (owner MD YOUSUF KHAN OK, mockup rose_delete_account_mockup): DELETE MY ACCOUNT — Google Play needs an
// in-app way to delete the account. Settings › 06 PRIVACY CONTROLS › ACCOUNT & DATA DELETE. Type DELETE → DELETE FOREVER →
// edge function delete-my-account (server decides; admin refused) → local data cleared → signed out. Own file.
import React, { useState } from 'react';
import { Loader2, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';

export function DeleteMyAccount() {
  const [open, setOpen] = useState(false);
  const [word, setWord] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const run = async () => {
    if (word.trim().toUpperCase() !== 'DELETE') { setMsg('Type DELETE to confirm.'); return; }
    setBusy(true); setMsg('');
    const { data, error } = await supabase.functions.invoke('delete-my-account', { body: { confirm: 'DELETE' } });
    if (error || !data?.ok) {
      let m = data?.message || '';
      if (!m && error && 'context' in error) m = (await (error as any).context?.json?.().catch(() => null))?.message || '';
      setMsg(m || 'Could not delete now. Try again.');
      setBusy(false);
      return;
    }
    try { localStorage.clear(); sessionStorage.clear(); } catch { /* ignore */ }
    await supabase.auth.signOut({ scope: 'local' }).catch(() => undefined);
    window.location.replace('/');
  };

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} data-testid="delete-my-account"
        className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-rose-600 text-xs font-semibold text-white">
        <Trash2 className="h-3.5 w-3.5" /> DELETE MY ACCOUNT
      </button>
    );
  }
  return (
    <div className="space-y-2 rounded-xl border border-rose-500/30 p-3">
      <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">DELETE MY ACCOUNT?</p>
      <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
        Your login, chats, memories, keys, settings and shop / business data are removed for good. This can't be undone.
      </p>
      <label className="block text-[11px] text-slate-500">Type DELETE to confirm</label>
      <input value={word} onChange={(e) => { setWord(e.target.value); setMsg(''); }} autoCapitalize="characters"
        className="h-9 w-full rounded-lg border border-slate-300 bg-transparent px-3 text-xs dark:border-white/15" />
      {msg && <p className="text-[11px] text-rose-500">{msg}</p>}
      <div className="grid grid-cols-2 gap-2">
        <button type="button" disabled={busy} onClick={() => { setOpen(false); setWord(''); setMsg(''); }}
          className="h-9 rounded-lg border border-slate-300 text-xs dark:border-white/15">CANCEL</button>
        <button type="button" disabled={busy} onClick={() => void run()}
          className="flex h-9 items-center justify-center gap-1 rounded-lg bg-rose-600 text-xs font-semibold text-white">
          {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />} DELETE FOREVER
        </button>
      </div>
    </div>
  );
}
