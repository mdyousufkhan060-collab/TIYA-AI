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
      const today = new Date(Date.now() + 6 * 36e5).toISOString().slice(0, 10); // Dhaka's day
      try { if (localStorage.getItem('rose_trial_alert_day') === today) return; } catch { /* fine */ }
      const { data, error } = await supabase.rpc('admin_trials_ending', { p_days: 3 });
      if (error || stop) return; // not an admin → nothing
      let rows = (data as Row[]) || [];
      if (!rows.length) return;
      // 🔒 Jan 2 2027 (his chat: the same news four times in twelve hours, once for every browser): told or answered today on any device = not again
      const { data: old } = await supabase.from('user_chat_messages').select('text').eq('user_id', userId).eq('role', 'assistant').gte('ts', Date.parse(`${today}T00:00:00+06:00`)).limit(200);
      const told = ((old as Array<{ text: string }> | null) || []).map((x) => x.text).filter((x) => /শেষ|মেয়াদ|মেয়াদ/.test(x)).join('\n').toLowerCase();
      rows = rows.filter((x) => !told.includes(String(x.shop || x.name || x.email).toLowerCase()));
      if (stop) return;
      if (!rows.length) { try { localStorage.setItem('rose_trial_alert_day', today); } catch { /* fine */ } return; }
      try { localStorage.setItem('rose_trial_alert_day', today); } catch { /* fine */ }
      // the calendar day, as people count: what ends tonight ends "আজ", not "in 1 day"
      const dayNo = (t: number) => Math.floor((t + 6 * 36e5) / 864e5), bn = (x: string | number) => String(x).replace(/\d/g, (c) => '০১২৩৪৫৬৭৮৯'[+c]);
      const days = (d: string) => { const t = Date.parse(d), n = dayNo(t) - dayNo(Date.now()), h = new Date(t + 6 * 36e5); return `${n <= 0 ? 'আজ' : n === 1 ? 'আগামীকাল' : `${bn(n)} দিন পরে`} (${bn(`${h.getUTCHours() % 12 || 12}:${String(h.getUTCMinutes()).padStart(2, '0')}`)} ${h.getUTCHours() < 4 ? 'গভীর রাতে' : h.getUTCHours() < 12 ? 'সকালে' : h.getUTCHours() < 18 ? 'দিনে' : 'রাতে'})`; };
      const facts = rows.map((r) => `${r.shop || r.name || r.email} (${r.email}) — ${r.kind === 'website' ? 'website free days' : 'ROSE Business free month'} end: ${days(r.ends_at)}`).join('\n')
        + '\nreason to tell: until Meta approval MY ROSE BD takes no money, so the owner extends these himself in Admin › Customers › that Gmail › menu › GIVE';
      let text = '';
      try { text = (await think(`${ROSE_BRAIN}\n\nYou are ROSE speaking aloud to the owner (MD YOUSUF KHAN) in Bangla. In 1–3 short sentences tell him whose free time is ending and when, and that he can extend it. Names as given, no email addresses, no lists, no emojis.`, facts, 220)).trim(); } catch { text = ''; }
      if (!text) text = `${rows.map((r) => `${r.shop || r.name || r.email}: ${r.kind === 'website' ? 'দোকানের' : 'ROSE-এর'} ফ্রি সময় শেষ ${days(r.ends_at)}`).join('। ')}। Admin › Customers থেকে মেয়াদ বাড়াতে পারেন।`;
      const go = () => { if (stop) return; if (ref.current.busy()) { window.setTimeout(go, 5000); return; } toldAloud(text); postReviewText(text); /* 🔒 Dec 31 2026: in the chat too, so she still knows it when he asks later */ void speakText(text, ref.current.voiceName, undefined, ref.current.apiKey); };
      go();
    }, 20000);
    return () => { stop = true; window.clearTimeout(t); };
  }, [userId]);
}
