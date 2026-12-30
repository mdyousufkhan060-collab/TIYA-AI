/**
 * 🔒 Dec 30 2026 14:29 (owner's picture: "Md Yousuf Khan-এ ঢুকতে পারিনি … লগইন করা নেই", though it is there). rose_phone_trace 14:15 shows why: Facebook changed its
 * list of IDs and Pages. The last lines "Create Facebook Page / Other accounts" are gone ("Meta logo · Open Accounts Centre" stand there now), so the phone's own code
 * did not know that the list was open, went back and forth and gave up, with the list still open on the screen.
 * Here the open list is read line by line ("screen items") and the right line is pressed ("tap item N"): works with every ROSE app already installed. Own file;
 * phoneActions.ts asks it only when the phone itself has failed.
 */
export type Ask = (app: string) => Promise<{ ok: boolean; msg: string }>;
const plain = (s: string) => s.normalize('NFKC').replace(/\s+/g, ' ').trim().toLowerCase();
const NOT = /^(dismiss|close|back|done|page|পেজ|menu|search|settings|see (all|more).*|your shortcuts|edit|switch|.*profile switcher.*|\d+\+? ?(new )?(notifications?)?)$/i;
const END = /^(meta logo|open accounts cent(re|er)|create (a |facebook )?page|other accounts)/i;
export type Row = { n: number; name: string };

/** the rows of the open list; [] = the list is not open. lines: "3. Md Yousuf Khan, 29 notifications [middle-left]" */
export function rowsOf(items: string): Row[] {
  const all = items.split('\n').map((l) => /^\s*(\d+)[.):]\s*(.+?)(?:\s*\[[^\]]*\])?\s*$/.exec(l)).filter(Boolean).map((m) => ({ n: Number(m![1]), t: m![2] }));
  const end = all.findIndex((x) => END.test(x.t));
  if (end < 1) return [];
  if (all.some((x) => /^home, tab|^menu, tab/i.test(x.t))) return []; // the Menu page itself, not the list
  const out: Row[] = [], seen = new Set<string>();
  for (const x of all.slice(0, end)) {
    const name = x.t.split(',')[0].trim();
    if (name.length < 2 || name.length > 60 || NOT.test(name) || seen.has(plain(name))) continue;
    seen.add(plain(name)); out.push({ n: x.n, name });
  }
  return out;
}
/** his own ID: on a Page, Facebook's Menu says "<name>, switch into your profile"; else the first line of the list is he himself */
export const ownId = (trace: string, rows: Row[]): string => {
  const m = [...trace.matchAll(/([^|\n]{2,60}?), switch into your profile/gi)].pop();
  return (m ? m[1].trim() : '') || rows[0]?.name || '';
};

/** null = nothing to mend, the phone's own answer stands */
export async function mendFbSheet(app: string, phoneSaid: string, ask: Ask): Promise<string | null> {
  const sw = /^switch (?:to )?(?:profile|page) (.+)$/i.exec(app.trim()), list = /^list (my )?(profiles|pages)$/i.test(app.trim());
  if (!sw && !list) return null;
  const see = await ask('screen items'); const rows = see.ok ? rowsOf(see.msg) : [];
  if (!rows.length) return null;
  if (list) { const own = plain(ownId(phoneSaid, rows)); return `PROFILES: ${rows.map((r) => (plain(r.name) === own ? r.name : `P:${r.name}`)).join('|')}`; }
  const want = plain(sw![1]), row = rows.find((r) => plain(r.name) === want);
  if (!row) return null;
  if (rows[0] === row) return `SWITCHED: ${row.name}`; // the first line is where Facebook is now
  const t = await ask(`tap item ${row.n}`);
  return t.ok ? `SWITCHED: ${row.name}` : null;
}
