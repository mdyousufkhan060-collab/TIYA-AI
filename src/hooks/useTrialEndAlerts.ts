import { toldAloud } from '../lib/businessKnow';
import { useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { speakText } from '../lib/feedback';
import { think } from '../lib/pcAgent';
import { ROSE_BRAIN } from '../lib/agentBrains/rose';
import { postReviewText } from '../lib/dailyReview';

/**
 * 🔒 Dec 18 2026 (owner): until Meta approves the app, MY ROSE BD doesn't take money — so when a customer's free time
 * (website free days or ROSE Business free month) ends within 3 days, ROSE tells the OWNER (admins only, the RPC
 * admin_trials_ending refuses everyone else) so he can extend it in Admin › Customers › that Gmail › menu › GIVE.
 * Once a day per browser, only when ROSE is quiet. ROSE says it in her own words from the facts (no fixed line).
 */
type Row = { email: string; kind: 'website' | 'rose'; ends_at: string; shop?: string | null; name?: string | null };
type Opts = { userId?: string | null; voiceName: string; apiKey?: string; busy: () => boolean };

export function useTrialEndAlerts({ userId, voiceName, apiKey, busy }: Opts) {
  const ref = useRef({ voiceName, apiKey, busy });
  ref.current = { voiceName, apiKey, busy };
  useEffect(() => {
    if (!userId) return undefined;
    let stop = false;
    const t = window.setTimeout(async () => {
      const today = new Date().toISOString().slice(0, 10);
      try { if (localStorage.getItem('rose_trial_alert_day') === today) return; } catch { /* fine */ }
      const { data, error } = await supabase.rpc('admin_trials_ending', { p_days: 3 });
      if (error || stop) return; // not an admin → nothing
      const rows = (data as Row[]) || [];
      if (!rows.length) return;
      try { localStorage.setItem('rose_trial_alert_day', today); } catch { /* fine */ }
      const days = (d: string) => Math.max(0, Math.ceil((new Date(d).getTime() - Date.now()) / 86400000));
      const facts = rows.map((r) => `${r.shop || r.name || r.email} (${r.email}) — ${r.kind === 'website' ? 'website free days' : 'ROSE Business free month'} end in ${days(r.ends_at)} day(s)`).join('\n')
        + '\nreason to tell: until Meta approval MY ROSE BD takes no money, so the owner extends these himself in Admin › Customers › that Gmail › menu › GIVE';
      let text = '';
      try { text = (await think(`${ROSE_BRAIN}\n\nYou are ROSE speaking aloud to the owner (MD YOUSUF KHAN) in Bangla. In 1–3 short sentences tell him whose free time is ending and when, and that he can extend it. Names as given, no email addresses, no lists, no emojis.`, facts, 220)).trim(); } catch { text = ''; }
      if (!text) text = `${rows.map((r) => `${r.shop || r.name || r.email}: ${r.kind === 'website' ? 'দোকানের' : 'ROSE-এর'} ফ্রি সময় ${days(r.ends_at)} দিনে শেষ`).join('। ')}। Admin › Customers থেকে মেয়াদ বাড়াতে পারেন।`;
      const go = () => { if (stop) return; if (ref.current.busy()) { window.setTimeout(go, 5000); return; } toldAloud(text); postReviewText(text); /* 🔒 Dec 31 2026: in the chat too, so she still knows it when he asks later */ void speakText(text, ref.current.voiceName, undefined, ref.current.apiKey); };
      go();
    }, 20000);
    return () => { stop = true; window.clearTimeout(t); };
  }, [userId]);
}
