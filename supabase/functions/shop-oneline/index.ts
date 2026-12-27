// 🔒 Dec 13 2026 14:54 (owner MD YOUSUF KHAN OK, mockup-8-9): ONE LINE SHOP — on /start a person writes one line about
// their business ("মিরপুরে মেয়েদের বোরকা আর হিজাব বিক্রি করি, নাম Noor Fashion") and ROSE fills the form: English name,
// Bangla name, district, area, and 3-6 category names. ROSE never writes a phone number, a price or a product.
// Public (people are not logged in yet): short text only, a few tries per minute per visitor.
import { createClient } from "npm:@supabase/supabase-js@2";
import { loadAiSwitch, envIfOn } from "../_shared/aiSwitch.ts";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

const DISTRICTS = ["Dhaka","Bagerhat","Bandarban","Barguna","Barishal","Bhola","Bogura","Brahmanbaria","Chandpur","Chapainawabganj","Chattogram","Chuadanga","Cox's Bazar","Cumilla","Dinajpur","Faridpur","Feni","Gaibandha","Gazipur","Gopalganj","Habiganj","Jamalpur","Jashore","Jhalokati","Jhenaidah","Joypurhat","Khagrachhari","Khulna","Kishoreganj","Kurigram","Kushtia","Lakshmipur","Lalmonirhat","Madaripur","Magura","Manikganj","Meherpur","Moulvibazar","Munshiganj","Mymensingh","Naogaon","Narail","Narayanganj","Narsingdi","Natore","Netrokona","Nilphamari","Noakhali","Pabna","Panchagarh","Patuakhali","Pirojpur","Rajbari","Rajshahi","Rangamati","Rangpur","Satkhira","Shariatpur","Sherpur","Sirajganj","Sunamganj","Sylhet","Tangail","Thakurgaon"];

const ROSE = `You are ROSE. A person in Bangladesh describes their business in one line (Bangla, Banglish or English) to open an
online shop. Understand it and return ONLY JSON:
{"name":"shop name in English letters (keep their name if given, else a short fitting name)","name_bn":"the same name in Bangla letters",
"district":"one of: ${DISTRICTS.join(", ")} (the area's district; Mirpur, Uttara, Jatrabari etc. = Dhaka; empty if not said)",
"area":"the area/thana in English if said, else empty","categories":["3 to 6 short English category names for what they sell"],
"ok":true}
Never write a phone number, price, product or address number. If the line is not about a business, return {"ok":false}.`;

async function keys(): Promise<string[]> {
  const split = (v?: string) => String(v || "").split(/[,\s]+/).map((k) => k.trim()).filter(Boolean);
  await loadAiSwitch(db);
  const { data } = await db.from("ai_server_keys").select("kind,value");
  return [...new Set([...split(envIfOn("GEMINI_API_KEY")), ...(data || []).filter((r: any) => r.kind === "gemini" || r.kind === "gemini_more").flatMap((r: any) => split(r.value))])];
}

async function ask(text: string, ks: string[]): Promise<any | null> {
  for (const model of ["gemini-3.5-flash", "gemini-flash-latest", "gemini-3.5-flash-lite"]) {
    for (const key of ks) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ contents: [{ parts: [{ text: `${ROSE}\n\nLINE: ${text}` }] }], generationConfig: { temperature: 0.2, responseMimeType: "application/json" } }),
        signal: AbortSignal.timeout(25000),
      }).catch(() => null);
      if (!r) continue;
      if (r.status === 404 || r.status === 400) break;
      if (!r.ok) continue;
      const d = await r.json().catch(() => null);
      const t = (d?.candidates?.[0]?.content?.parts || []).filter((p: any) => !p?.thought).map((p: any) => p?.text || "").join("").trim();
      try { return JSON.parse(t.replace(/^```(?:json)?|```$/g, "")); } catch { /* next */ }
    }
  }
  return null;
}

const hits = new Map<string, number[]>();
const clean = (v: unknown, n: number) => String(v ?? "").replace(/[0-9০-৯+]{5,}/g, "").replace(/\s+/g, " ").trim().slice(0, n);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const ip = (req.headers.get("x-forwarded-for") || "x").split(",")[0].trim();
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 60000);
  if (list.length >= 5) return json({ ok: false, message: "একটু পরে আবার চেষ্টা করুন।" }, 429);
  list.push(now); hits.set(ip, list);
  const b = await req.json().catch(() => ({}));
  const text = String(b.text || "").replace(/\s+/g, " ").trim().slice(0, 240);
  if (text.length < 6) return json({ ok: false, message: "আপনার ব্যবসার কথা এক লাইনে লিখুন।" });
  const ks = await keys();
  if (!ks.length) return json({ ok: false, message: "এক লাইনে লেখার সুবিধাটা এখন বন্ধ। নিচে দোকানের নামটা নিজে লিখে দিন।" }); // 🔒 Dec 27 2026: our key is OFF
  const j = await ask(text, ks);
  if (!j || j.ok === false) return json({ ok: false, message: "ROSE বুঝতে পারেনি। আরেকটু পরিষ্কার করে লিখুন, যেমন: কী বিক্রি করেন, কোথায়, দোকানের নাম।" });
  const district = DISTRICTS.find((d) => d.toLowerCase() === String(j.district || "").toLowerCase()) || "";
  const cats = (Array.isArray(j.categories) ? j.categories : []).map((c: unknown) => clean(c, 24)).filter(Boolean).slice(0, 6);
  return json({ ok: true, name: clean(j.name, 40), name_bn: clean(j.name_bn, 40), district, area: clean(j.area, 60), categories: cats });
});
