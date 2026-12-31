import { toldAloud } from '../lib/businessKnow';
import { useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { speakText } from '../lib/feedback';
import { getReplyMode } from '../lib/replyMode';
import { startBizInboxSync } from '../lib/bizInboxSync';
import { AGENT_VOICE } from '../lib/agentTalk';
import { MIRA_BRAIN } from '../lib/agentBrains/mira';
import { think } from '../lib/pcAgent';

/**
 * INBOX (Dec 7 2026, owner OK rose_business_inbox_mockup): Business users only. Starts the phone queue sync
 * (bizInboxSync.ts) and, when the app is open on phone or PC, ROSE says a new WhatsApp / Page / e-mail message out loud
 * ("WhatsApp-এ রহিমের নতুন মেসেজ") — never over her own talk, never in REPLY STYLE "শুধু লেখা", and only when
 * TELL THE OWNER › VOICE is on. Several at once become one line. Its own file (useOwnerAlerts stays as it is).
 * 🔒 Dec 14 2026 10:41 (owner OK): MIRA says it in HER voice with the full picture — where it came from, who, and what they
 * wrote (short) — and WEBSITE CHAT is said too. The bell item for it opens that message (lib/notifyJump.ts).
 */
type Opts = { userId?: string | null; voiceName: string; apiKey?: string; busy: () => boolean };
const NAME: Record<string, string> = { whatsapp: 'WhatsApp Business', messenger: 'Facebook Page', email: 'ই-মেইল', website: 'ওয়েবসাইট চ্যাট' };
const short = (t: string) => { const x = String(t || '').replace(/\s+/g, ' ').trim(); return x.length > 90 ? x.slice(0, 88) + '…' : x; };

export function useInboxVoice({ userId, voiceName, apiKey, busy }: Opts) {
  const optsRef = useRef({ voiceName, apiKey, busy });
  optsRef.current = { voiceName, apiKey, busy };

  useEffect(() => {
    if (!userId) return;
    let gone = false;
    let stopSync: () => void = () => undefined;
    let ch: ReturnType<typeof supabase.channel> | null = null;
    const pending: Array<{ c: string; who: string; what: string; id?: string; at?: string }> = [];
    const chans: Array<ReturnType<typeof supabase.channel>> = [];
    const told = new Set<string>(); // each message that needs him is said once
    const lastFor = new Map<string, number>(); // customer → last time MIRA spoke about them
    let timer = 0;
    // 🔒 Dec 18 2026 (owner: "বান্ধা কোনো লাইন থাকবে না"): no fixed sentence. Gather what really happened to each message
    // (who, where, what they wrote, was a reply already sent and what it said, or does the owner have to answer) and MIRA
    // says it in her own words with her own brain. Thinks with the user's own key first (think() in pcAgent.ts).
    const facts = async (x: { c: string; who: string; what: string; id?: string; at?: string }) => {
      let state = 'unknown';
      let reply = '';
      try {
        if (x.id) {
          const { data: r } = await supabase.from('business_messages').select('status,needs_human').eq('id', x.id).maybeSingle();
          const st = r as { status?: string; needs_human?: boolean } | null;
          if (st?.status === 'auto_replied') state = 'answered';
          else if (st?.needs_human) state = 'owner_must_answer';
        }
        if (x.at && state !== 'owner_must_answer') {
          const t0 = new Date(x.at).getTime();
          const { data: o } = await supabase.from('business_messages').select('body')
            .eq('channel', x.c).eq('direction', 'out').eq('status', 'sent')
            .gte('created_at', new Date(t0 - 30000).toISOString()).lte('created_at', new Date(t0 + 120000).toISOString())
            .order('created_at', { ascending: false }).limit(1);
          const ob = (o as Array<{ body?: string }> | null)?.[0]?.body;
          if (ob) { state = 'answered'; reply = short(ob); }
        }
      } catch { /* keep unknown */ }
      return `- where: ${NAME[x.c] || x.c}; from: ${x.who}; they wrote: "${x.what}"; result: ${state}${reply ? `; reply already sent: "${reply}"` : ''}`;
    };
    const say = async () => {
      timer = 0;
      const seen = new Set<string>();
      const list = pending.splice(0).filter((x) => { const k = `${x.c}|${x.what}`; if (seen.has(k)) return false; seen.add(k); return true; });
      if (!list.length || getReplyMode() === 'text') return;
      for (let i = 0; i < 40 && optsRef.current.busy(); i++) await new Promise((r) => setTimeout(r, 3000));
      const lines = await Promise.all(list.slice(0, 4).map(facts));
      const sys = `You are MIRA, the team member who handles customer messages for the owner's business.\n${MIRA_BRAIN}\n` +
        'These messages NEED the owner (the team could not settle them alone). Tell him OUT LOUD about them, in your own natural spoken Bangla, like a person in the office would. ' +
        'Only the facts given: where it came from, who, the gist of what they want, and what happened — if result is answered, say it was already answered (and the gist of the reply); ' +
        'if owner_must_answer, say he needs to answer and why it matters; if unknown, say it is waiting in INBOX. Never claim anything not in the facts. ' +
        `No greetings every time, no lists, no English except names; 1-2 short sentences${list.length > 1 ? ' in total' : ''}. Plain text only.`;
      const said = (await think(sys, `New messages (${list.length}):\n${lines.join('\n')}`, 160).catch(() => '')).replace(/[*#_`]/g, '').trim();
      const text = said || list.map((x) => `${NAME[x.c] || 'INBOX'}: ${x.who} — ${x.what}`).join('। '); // no AI reachable → only the bare facts
      toldAloud(text); // 🔒 Dec 31 2026: she knows it when he asks later
      await new Promise<void>((done) => {
        void speakText(text, AGENT_VOICE.mira || optsRef.current.voiceName, done, optsRef.current.apiKey).then((err) => { if (err) done(); });
        window.setTimeout(done, 30000);
      });
    };
    void (async () => {
      const { data: bid } = await supabase.rpc('my_business_id');
      if (gone || !bid) return; // not a Business user → nothing here
      stopSync = startBizInboxSync();
      const { data: rule } = await supabase.from('business_ai_settings').select('alert_voice').eq('business_id', bid as string).maybeSingle();
      if ((rule as { alert_voice?: boolean } | null)?.alert_voice === false) return;
      ch = supabase
        .channel(`inbox-voice-${userId}`)
        // 🔒 Dec 18 2026 (owner: "প্রত্যেকটা মেসেজে আমাকে বলবে কেন … যখন ওরা পারবে না … তখন আমাকে বলবে"): the team handles
        // messages on its own; MIRA speaks ONLY when a message needs the owner (needs_human: a discount they can't give,
        // the customer asks for him, a complaint …) — at once if it arrives so, or when the team marks it later.
        .on('postgres_changes', { event: '*', schema: 'public', table: 'business_messages', filter: `business_id=eq.${bid}` }, (p) => {
          const m = p.new as { id?: string; created_at?: string; channel?: string; direction?: string; customer_name?: string; body?: string; needs_human?: boolean };
          if (!m || m.direction !== 'in' || !m.channel || !NAME[m.channel] || !m.needs_human || !m.id || told.has(m.id)) return;
          told.add(m.id);
          // the same customer again within 10 minutes → no new voice line (it is the same talk; INBOX has it all)
          const ck = `${m.channel}|${m.customer_name || ''}`;
          if (Date.now() - (lastFor.get(ck) || 0) < 600000) return;
          lastFor.set(ck, Date.now());
          pending.push({ c: m.channel, who: String(m.customer_name || 'একজন গ্রাহক').split(' · ')[0].slice(0, 40), what: short(String(m.body || '')), id: m.id, at: m.created_at });
          if (!timer) timer = window.setTimeout(() => void say(), 3000);
        })
        .subscribe();
      // Dec 18 2026 (owner): WEBSITE CHAT is answered by ROSE herself → no voice line for it any more (was Dec 14)
    })();
    return () => {
      gone = true;
      stopSync();
      if (timer) window.clearTimeout(timer);
      if (ch) void supabase.removeChannel(ch);
      chans.forEach((c) => void supabase.removeChannel(c));
    };
  }, [userId]);
}
