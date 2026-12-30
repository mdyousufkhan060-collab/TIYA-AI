/**
 * 🔒 Dec 30 2026: puts a finished Word / Excel file on his PC and opens it. The Windows app writes only text by itself, so the file goes through his own private pc-transfer storage (only he can read
 * it, the same way as SEND TO PC), lands in Downloads\\ROSE under a free name (an old file is never written over) and is taken out of the storage at once. Own file.
 */
import { supabase } from '../supabase';
import { pcStep } from '../pcAgent';

const BIN = 'pc-transfer';
export type Saved = { ok: boolean; path?: string; text: string; opened?: boolean };
export async function saveOnPc(name: string, data: Uint8Array, mime: string): Promise<Saved> {
  const { data: u } = await supabase.auth.getUser(); const me = u?.user?.id;
  if (!me) return { ok: false, text: 'আগে লগইন করুন।' };
  const key = `${me}/${Date.now()}-doc.${name.split('.').pop()}`;
  const up = await supabase.storage.from(BIN).upload(key, new Blob([data as unknown as BlobPart], { type: mime }), { upsert: false, contentType: mime });
  if (up.error) return { ok: false, text: 'ফাইলটা পিসিতে পাঠানো গেল না।' };
  try {
    const { data: s } = await supabase.storage.from(BIN).createSignedUrl(key, 300);
    if (!s?.signedUrl) return { ok: false, text: 'ফাইলটা পিসিতে পাঠানো গেল না।' };
    const r = await pcStep('fetch_file', { url: s.signedUrl, name });
    const path = String((r?.result as { path?: string } | undefined)?.path || '');
    if (!r || r.status !== 'done' || !path) return { ok: false, text: r?.text || 'পিসিতে ROSE চালু নেই।' };
    const at = path.lastIndexOf('\\');
    const o = await pcStep('open_path', { folder: path.slice(0, at), name: path.slice(at + 1) });
    return { ok: true, path, opened: o?.status === 'done', text: path };
  } finally { void supabase.storage.from(BIN).remove([key]); }
}
export const fileName = (n: string, ext: string) => `${String(n || 'ROSE').replace(/[\\/:*?"<>|\n_]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60) || 'ROSE'}.${ext}`;
export const parseJson = (raw: string): any => { try { return JSON.parse(String(raw).match(/\{[\s\S]*\}/)?.[0] || 'null'); } catch { return null; } };
