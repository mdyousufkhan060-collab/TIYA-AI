// 🔒 WA WEBHOOK (owner MD YOUSUF KHAN, Dec 18 2026: WhatsApp checked the same way as Messenger). Own function, so the
// locked fb-webhook (Page inbox) is not touched. Meta's WhatsApp product calls this URL.
// GET = Meta's one-time check (same verify word as the Page webhook). POST = messages, signed with the App Secret.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { handleWa } from "../_shared/waInbox.ts";

const VERIFY = Deno.env.get("FB_VERIFY_TOKEN") || "rose_myrosebd_inbox";
const db = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");

async function validSignature(raw: string, header: string | null) {
  const secret = Deno.env.get("FB_APP_SECRET") || "";
  if (!secret || !header?.startsWith("sha256=")) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(raw)));
  const hex = Array.from(sig, (b) => b.toString(16).padStart(2, "0")).join("");
  const got = header.slice(7);
  if (got.length !== hex.length) return false;
  let diff = 0;
  for (let i = 0; i < hex.length; i++) diff |= hex.charCodeAt(i) ^ got.charCodeAt(i);
  return diff === 0;
}

Deno.serve(async (req) => {
  const u = new URL(req.url);
  if (req.method === "GET") {
    if (u.searchParams.get("hub.mode") === "subscribe" && u.searchParams.get("hub.verify_token") === VERIFY) return new Response(u.searchParams.get("hub.challenge") || "", { status: 200 });
    return new Response("ROSE WhatsApp inbox", { status: 200 });
  }
  if (req.method !== "POST") return new Response("no", { status: 405 });
  const raw = await req.text();
  if (!(await validSignature(raw, req.headers.get("x-hub-signature-256")))) return new Response("bad signature", { status: 401 });
  let body: any = null;
  try { body = JSON.parse(raw); } catch { /* bad body */ }
  // @ts-ignore EdgeRuntime is provided by Supabase
  EdgeRuntime.waitUntil(handleWa(db, body).catch((e: unknown) => console.error("wa-webhook", (e as Error)?.message)));
  return new Response("EVENT_RECEIVED", { status: 200 });
});
