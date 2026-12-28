/**
 * LOCKED (Dec 2 2026, owner: "ROSE adds tasks, notes and ideas from chat/voice"): one tool, its own file.
 * save_item → TASK (user_tasks, with a reminder the cron rings), STUDY NOTE (study_notes) or CONTENT IDEA (content_items).
 * Only the signed-in user's own rows (RLS). Nothing is sent anywhere else.
 */
import { supabase } from './supabase';
import { alreadyKept, niceWhen } from './remindOnce'; // 🔒 Dec 28 2026: one reminder, said once

export function buildSaveItemTool(): Record<string, unknown> {
  return {
    name: 'save_item',
    description:
      'Save something for this user in their ROSE workspace when they ask: a TASK or reminder ("মনে করিয়ে দিও", "রিমাইন্ডার দাও", "কাজ যোগ করো", "remind me"), a STUDY NOTE ("নোট রাখো", "এই পড়াটা নোট করো"), or a CONTENT IDEA for a post/video ("ভিডিও আইডিয়া রাখো"). Call it once per item, then say in one short line what was saved and when it will remind. Never call it again for something already saved in this talk, and never for a sentence that does not ask to save or remind.',
    parameters: {
      type: 'OBJECT',
      properties: {
        kind: { type: 'STRING', description: 'task, note or idea' },
        title: { type: 'STRING', description: 'Short title in the user\'s words' },
        details: { type: 'STRING', description: 'Optional: more text (task notes, the note itself, the idea/caption)' },
        remind_in_minutes: { type: 'NUMBER', description: 'For a task: remind after this many minutes from now (e.g. "২ ঘণ্টা পরে" = 120)' },
        remind_at: { type: 'STRING', description: 'For a task at a clock time: local date-time "YYYY-MM-DDTHH:MM" (Bangladesh time) — use this OR remind_in_minutes' },
        subject: { type: 'STRING', description: 'For a study note: the subject (e.g. Physics)' },
        platform: { type: 'STRING', description: 'For an idea: facebook, youtube, tiktok or instagram' },
      },
      required: ['kind', 'title'],
    },
  };
}

const whenText = (d: Date) => niceWhen(d);

export async function runSaveItem(args: any): Promise<Record<string, unknown>> {
  try {
    const { data: u } = await supabase.auth.getUser();
    const uid = u?.user?.id;
    if (!uid) return { saved: false, instruction: 'Tell the user to sign in first, then you can save it.' };
    const kind = String(args?.kind || 'task').toLowerCase();
    const title = String(args?.title || '').trim().slice(0, 200);
    const details = args?.details ? String(args.details).slice(0, 4000) : null;
    if (!title) return { saved: false, instruction: 'Ask the user what to save.' };

    if (kind.startsWith('note')) {
      const { error } = await supabase.from('study_notes').insert({ user_id: uid, title, content: details, subject: args?.subject ? String(args.subject) : null });
      return error ? { saved: false, error: error.message } : { saved: true, where: 'WORKSPACE › STUDY NOTES', instruction: 'Say in one line the note is saved.' };
    }
    if (kind.startsWith('idea') || kind.startsWith('content')) {
      const { error } = await supabase.from('content_items').insert({ user_id: uid, title, caption: details, platform: args?.platform ? String(args.platform).toLowerCase() : null });
      return error ? { saved: false, error: error.message } : { saved: true, where: 'WORKSPACE › CONTENT STUDIO', instruction: 'Say in one line the idea is saved.' };
    }
    // task
    let remind: Date | null = null;
    const mins = Number(args?.remind_in_minutes);
    if (Number.isFinite(mins) && mins > 0) remind = new Date(Date.now() + mins * 60000);
    else if (args?.remind_at) {
      const s = String(args.remind_at).trim();
      const d = new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(s) ? s : s + '+06:00');
      if (!Number.isNaN(d.getTime())) remind = d;
    }
    if (remind && remind.getTime() < Date.now() - 60000) remind = null;
    const iso = remind ? remind.toISOString() : null;
    // 🔒 Dec 28 2026: the same thing for the same time is kept once (his own open rows only, RLS)
    if (remind) {
      const { data: near } = await supabase.from('user_tasks').select('id,title,remind_at').eq('user_id', uid).eq('done', false).is('reminded_at', null)
        .gte('remind_at', new Date(remind.getTime() - 90000).toISOString()).lte('remind_at', new Date(remind.getTime() + 90000).toISOString()).limit(20);
      const old = alreadyKept((near as Array<{ id: string; title: string; remind_at: string | null }>) || [], title, remind);
      if (old) {
        if (title.length > old.title.length) await supabase.from('user_tasks').update({ title }).eq('id', old.id).eq('user_id', uid);
        return { saved: true, already: true, where: 'WORKSPACE › TASKS & REMINDERS', remind_at: whenText(remind), instruction: 'It was already kept; do not say it a second time.' };
      }
    }
    const { error } = await supabase.from('user_tasks').insert({ user_id: uid, title, notes: details, due_at: iso, remind_at: iso });
    if (error) return { saved: false, error: error.message };
    return {
      saved: true,
      where: 'WORKSPACE › TASKS & REMINDERS',
      remind_at: remind ? whenText(remind) : null,
      instruction: remind ? `Say in one line it is saved and ROSE will remind at ${whenText(remind)}.` : 'Say in one line the task is saved (no reminder time was given; ask if they want one).',
    };
  } catch (e) {
    return { saved: false, error: String((e as Error)?.message || e) };
  }
}
