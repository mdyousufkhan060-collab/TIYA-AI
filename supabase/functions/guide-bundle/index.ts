// LOCKED (owner MD YOUSUF KHAN, Dec 2 2026): joins a how-to guide's voice files (guide/<name>/1.wav … n.wav) into one
// file guide/<name>/all.bin (4-byte length + bytes, in order), so every voice comes with one download for the MP4 video.
// {name:"apk3", count:12}. Own function; nothing else uses it.
import { createClient } from "npm:@supabase/supabase-js@2";
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const json = (b: unknown) => new Response(JSON.stringify(b), { headers: { "Content-Type": "application/json" } });
Deno.serve(async (req) => {
  const b = await req.json().catch(() => ({}));
  const name = String(b.name || "").replace(/[^a-z0-9_-]/gi, "");
  const count = Math.min(30, Math.max(1, Number(b.count) || 0));
  if (!name) return json({ ok: false });
  const parts: Uint8Array[] = [];
  for (let i = 1; i <= count; i++) {
    const { data } = await db.storage.from("guide").download(`${name}/${i}.wav`);
    if (!data) return json({ ok: false, message: `missing ${i}` });
    const u = new Uint8Array(await data.arrayBuffer());
    const h = new Uint8Array(4); new DataView(h.buffer).setUint32(0, u.length, true);
    parts.push(h, u);
  }
  const out = new Uint8Array(parts.reduce((a, x) => a + x.length, 0));
  let o = 0; for (const x of parts) { out.set(x, o); o += x.length; }
  const { error } = await db.storage.from("guide").upload(`${name}/all.bin`, out, { contentType: "application/octet-stream", upsert: true });
  return json({ ok: !error, size: out.length, message: error?.message });
});
