/**
 * LOCKED (owner MD YOUSUF KHAN OK, Dec 3 2026 1:00 PM): FOLDERS & FILES on the PHONE by voice — the same words as the
 * PC (pcFiles.ts plans the steps), done by the ROSE Android app 28+ (RoseFiles.kt) in Download/ROSE/<folder>.
 * Nothing is deleted; an existing file is replaced only after his YES. Own file; used by pcRoute.ts.
 */
import { planFileSteps } from './pcFiles';

type Native = {
  saveFile?: (folder: string, name: string, text: string, append: boolean, yes: boolean) => string;
  listFiles?: (folder: string) => string;
  openFile?: (folder: string, name: string) => string;
};
const nat = (): Native | undefined => (window as unknown as { TiyaNative?: Native }).TiyaNative;
export const phoneFilesReady = () => typeof nat()?.saveFile === 'function';

const WHERE = `\nTHIS RUNS ON HIS PHONE: every folder lives inside Download/ROSE on the phone. Use the folder name he says
("বাজার ফোল্ডার" → "বাজার"); "desktop/documents/downloads" or no folder → "" (Download/ROSE itself). make_folder is not
needed (writing a file makes its folder).`;

export async function runPhoneFiles(task: string, yes = false): Promise<{ ok: boolean; result: string; needs_yes?: boolean }> {
  const n = nat();
  if (!n?.saveFile) return { ok: false, result: 'ফোনে ফাইল রাখতে ROSE অ্যাপের নতুন সংস্করণ (ROSE 28) লাগবে।' };
  const { steps, say } = await planFileSteps(task, WHERE);
  if (!steps.length) return { ok: false, result: 'কাজটা বুঝতে পারিনি, আরেকভাবে বলুন।' };
  let last = '';
  for (const st of steps) {
    const folder = String(st.folder ?? st.parent ?? st.name ?? '').replace(/^(desktop|documents|downloads|ডেস্কটপ|ডকুমেন্টস|ডাউনলোড)$/i, '');
    let r: { ok?: boolean; text?: string; needs_yes?: boolean; items?: string[] } = {};
    try {
      if (st.type === 'write_file') r = JSON.parse(n.saveFile(String(st.folder ?? ''), String(st.name ?? ''), String(st.text ?? ''), !!st.append, yes));
      else if (st.type === 'list_folder') r = JSON.parse(n.listFiles?.(folder) || '{}');
      else if (st.type === 'open_path') r = JSON.parse(n.openFile?.(String(st.folder ?? ''), String(st.name ?? '')) || '{}');
      else if (st.type === 'make_folder') r = { ok: true, text: `"${String(st.name ?? '')}" ফোল্ডার ফাইল সেভের সময় তৈরি হবে (Download/ROSE)।` };
      else continue;
    } catch (e) {
      return { ok: false, result: String((e as Error)?.message || e) };
    }
    if (r.needs_yes) return { ok: false, needs_yes: true, result: r.text || 'আগের ফাইলটা বদলে দেব?' };
    if (!r.ok) return { ok: false, result: r.text || 'হয়নি।' };
    last = r.text || '';
    if (Array.isArray(r.items)) last += ` ${r.items.length ? r.items.slice(0, 25).join(', ') : '(খালি)'}`;
  }
  return { ok: true, result: last || say || 'করে দিয়েছি' };
}
