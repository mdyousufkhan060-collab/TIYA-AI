/**
 * 🔒 Jan 2 2027 14:10 (owner MD YOUSUF KHAN 13:53, his talk of 13:52 read line by line: "তুমি একজন শিক্ষকের মত ঠিক করো এগুলো"). Own file. LOCKED. It only reads, his own rows only.
 * 1. "তোমার এই রোজের প্রিমিয়ামটার মেয়াদ যাবে?" → she said "কোনো মেয়াদ নেই". The date stood in his account (profiles.paid_until). Now the exact dates go to the mind with the question.
 * 2. "ইউনিক ফ্যাশনের সময় বাড়িয়ে দেবো নাকি?" → she has no such tool. She says where he does it himself.
 * 3. "পিসির স্ক্রিনে সাজিয়ে দিয়েছি" → the list stood in the chat of the phone; the PC fetches the chat every half minute.
 * Used by agentMind.ts (one line there).
 */
import { supabase } from './supabase';

const nf = (t: string) => String(t || '').normalize('NFC');
const TIME = new RegExp(nf('মেয়াদ|মেয়াদ|ম্যাদ|ম্যাচ শেষ|কত ?দিন|কবে শেষ|কবে পর্যন্ত|শেষ হবে|expir|valid|how long'), 'i');
const MINE = new RegExp(nf('আমার|আমাদের|তোমার|রোজ|\\brose\\b|\\bmy\\b'), 'i');
const THING = new RegExp(nf('প্রিমিয়াম|প্রিমিয়াম|রোজ|বিজনেস|অ্যাকাউন্ট|একাউন্ট|প্ল্যান|premium|rose|business|account|plan'), 'i');
const OTHERS = new RegExp(nf('কাস্টমার|গ্রাহক|কার কার|কে কার|কাদের|কোন কোন|কোন দোকান|দোকান|ওয়েবসাইট|ওয়েবসাইট|customer|shop|website'), 'i');

/** his own ROSE plan, not his customers' */
export const isMyPlanAsk = (q: string): boolean => { const t = nf(q); return t.length < 220 && TIME.test(t) && MINE.test(t) && THING.test(t) && !OTHERS.test(t); };
export const isEndsAsk = (q: string): boolean => TIME.test(nf(q));
export const wantsOnPc = (q: string): boolean => new RegExp(nf('পিসি(তে|র)|কম্পিউটারে|ল্যাপটপে|on (the|my) (pc|computer|laptop)'), 'i').test(nf(q));

const dhaka = (t: string) => new Date(Date.parse(t) + 6 * 36e5).toISOString().slice(0, 16).replace('T', ' ');
type Own = { plan?: string | null; paid_until?: string | null; premium_voice_left?: number | null; premium_text_left?: number | null; account_mode?: string | null };
type Lock = { business?: boolean; locked?: boolean; status?: string | null; days_left?: number } | null;
/** exported for the test */
export function planFact(o: Own, l: Lock, admin: boolean, now = Date.now()): string {
  const out: string[] = [], till = o.paid_until ? Date.parse(o.paid_until) : 0, far = till > Date.parse('2099-01-01');
  out.push(till ? (far ? 'his ROSE plan is lifetime, it has no end' : `his ROSE plan "${o.plan || '-'}" ${till > now ? `runs until ${dhaka(o.paid_until!)} (Dhaka), ${Math.ceil((till - now) / 864e5)} days from now` : `ended on ${dhaka(o.paid_until!)} (Dhaka)`}`) : `his ROSE plan is "${o.plan || 'free'}", no end date is written for it`);
  if (Number(o.premium_voice_left) > 0 || Number(o.premium_text_left) > 0) out.push(`premium left: voice ${Math.max(0, Number(o.premium_voice_left) || 0)}, text ${Math.max(0, Number(o.premium_text_left) || 0)} tokens`);
  if (l?.business) out.push(admin ? 'his Business part never closes: he is the admin' : l.locked ? 'his ROSE Business time is over, Business is closed' : `ROSE Business${/trial/i.test(String(l.status)) ? ' free time' : ''}: ${l.days_left || 0} days left`);
  return `HIS OWN ROSE PLAN (exact, from his account; say this date, never "no end" when a date stands here): ${out.join('; ')}.`;
}

/** what the mind must know for sure before it answers such a question; '' = nothing */
export async function sureFacts(q: string): Promise<string> {
  const out: string[] = [];
  if (isMyPlanAsk(q)) {
    const { data: s } = await supabase.auth.getSession(), id = s.session?.user?.id;
    if (id) {
      const [p, l, a] = await Promise.all([supabase.from('profiles').select('plan,paid_until,premium_voice_left,premium_text_left,account_mode').eq('id', id).maybeSingle(), supabase.rpc('business_lock_state'), supabase.rpc('is_admin')]);
      if (p.data) out.push(planFact(p.data as Own, l.data as Lock, a.data === true));
    }
  }
  if (isEndsAsk(q)) out.push('You have NO tool that gives anybody more days. Never offer "বাড়িয়ে দেবো?". If it helps, say that he can do it himself: Admin › Customers › that person › GIVE.');
  if (wantsOnPc(q)) out.push('He wants it on the computer: a written list goes into the chat, and ROSE on his PC shows that chat within half a minute. Say "পিসির চ্যাটেও চলে যাবে", never that it already stands on the PC screen.');
  return out.join('\n');
}
