// 🔒 Dec 27 2026 14:00 (owner MD YOUSUF KHAN: "এটা যদি বন্ধ করে দেই… তাদের ফ্রি কি দিয়ে যেন চলে"): the team's jobs (rose-team, team-ideas)
// ask here for a key. Given by the owner and tokens left → our key. Switch OFF / not given / no tokens → the person's OWN free key. None → no job.
// Every job sits in its own room, so two people's jobs at the same moment never see each other's key. Never a key in a log. Own file.
// deno-lint-ignore-file no-explicit-any
import { AsyncLocalStorage } from "node:async_hooks";
import { type Keys, readGiven } from "./givenKey.ts";
import { type Pay, whoPays } from "./whoPays.ts";

const rooms = new AsyncLocalStorage<Keys>();
const NONE: Keys = { gemini: [], groq: [] };
export const roomKeys = (): Keys => rooms.getStore() || NONE;

export async function inKeyRoom<T>(db: any, uid: string, noKey: () => Promise<T>, job: (pay: Pay) => Promise<T>): Promise<T> {
  const pay = await whoPays(db, uid);
  if (!pay.ok) return await noKey();
  let k = pay.own as Keys | undefined;
  if (!k) { const g = await readGiven(db); k = { gemini: pay.gemini === false ? [] : g.gemini, groq: pay.groq === false ? [] : g.groq }; }
  return await rooms.run(k, () => job(pay));
}
