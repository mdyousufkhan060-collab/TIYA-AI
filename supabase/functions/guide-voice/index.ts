// LOCKED (owner MD YOUSUF KHAN, Dec 2 2026): ROSE's own voice for the how-to guide videos (myrosebd.com/guide/…).
// {action:"make", guide:"apk"} → reads every scene aloud once (Google Chirp 3 HD "Leda", Bangla, the same voice family
// as ROSE) and keeps it in the public storage bucket "guide" as guide/<name>/<n>.mp3. A scene that already has its
// sound is never made again (so calling it costs nothing). Own function; nothing else changes when it changes.
import { fromOurTimer, isAdminPerson, refuse } from "../_shared/jobGuard.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { loadAiSwitch, envIfOn } from "../_shared/aiSwitch.ts";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown) => new Response(JSON.stringify(b), { headers: { ...cors, "Content-Type": "application/json" } });
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

const GUIDES: Record<string, string[]> = {
  // Dec 2 2026 15:22 (owner: the voice read an English instruction aloud again and again): apk2 = the same words, read
  // with NO instruction in front (only "Say:" if the model refuses, which Google does not speak)
  // Dec 25 2026 (owner OK): the new shop owner's first steps, one line per tap (public/demos/ownerdoor.js, FirstShopCard.tsx)
  start1: ["অভিনন্দন! এটা আপনার নিজের দোকান। দোকান সাজাতে অ্যাকাউন্টে চাপ দিন।", "এখানে চাপ দিয়ে অ্যাডমিন প্যানেলে ঢুকুন। চাইলে আগে অ্যাডমিন অ্যাপটা ফোনে নামিয়ে নিন।", "এবার আপনার দোকানের নাম আর হোয়াটসঅ্যাপ নম্বর লিখে সেভ চাপুন। এখন না পারলে, পরে দেব চাপুন।"],
  apk2: [] as string[],
  // Dec 2 2026 16:00 (owner: shorter and quicker, real screenshots): the 12-scene install video
  apk3: ["আসসালামু আলাইকুম, আমি রোজ। এক মিনিটে দেখে নিন, কীভাবে আমার অ্যাপ ফোনে নামাবেন।", "ক্রোমে মাই রোজ বিডি ডট কম স্ল্যাশ বেটা খুলুন। DOWNLOAD ROSE APK চাপুন, তারপর Download চাপুন।", "Play Protect অ্যাপ আটকে দিলে ভয় পাবেন না, OK চাপুন। রোজ এখনও প্লে স্টোরে আসেনি, তাই এমন দেখায়।", "এবার প্লে স্টোরে নিজের ছবিতে চাপুন, তারপর Play Protect। গিয়ারে চেপে Scan apps বন্ধ করুন, আর Pause চাপুন। পরদিন এটা নিজেই আবার চালু হবে।", "এবার আবার DOWNLOAD চাপুন। Install চাপুন, তারপর Open।", "Google বাটনে চেপে নিজের জিমেইল বাছুন। তারপর OPEN ROSE APP চাপুন।", "এবার মোড বাছুন। Personal, Student, নাকি Business, যেটা আপনার দরকার। তারপর CONTINUE।", "বয়স লিখুন, অথবা জন্মতারিখ দিন। তারপর START ROSE।", "এই হলো রোজ! মাঝের বোতামে চেপে কথা বলুন। প্রথমবার মাইক্রোফোন Allow দিন।", "Settings-এ ROSE খুলে CONNECTIONS-এ ফ্রি Gemini আর Groq key বসান, অথবা Premium নিন। key বানাতে না জানলে আমাদের Messenger গ্রুপে যোগ দিন, সেখানে দেখিয়ে দেওয়া হবে। শিগগির এর ভিডিওও আসছে।", "VOICE অ্যান্ড LANGUAGE থেকে নিজের নাম, ভাষা আর কণ্ঠ বেছে নিন।", "ব্যস, হয়ে গেল! কোনো সমস্যা হলে মাই রোজ বিডি ডট কমে যোগাযোগ করুন। ধন্যবাদ!"],
  // Dec 5 2026 18:30 (owner): Facebook ad for the website service, ROSE's voice, hook first
  // Dec 5 2026 23:05 (owner): the admin guide video — what each of the 7 admin bars does
  admin1: ["আসসালামু আলাইকুম, আমি রোজ। এক নজরে দেখে নিন, অ্যাডমিনের সাতটা বারে কোথায় কী কাজ।", "এক নম্বর, মানি। আপনার আয়, দোকানের প্ল্যানের টাকা, এআই ক্রেডিটের টাকা, আর বছরের প্রিমিয়াম অনুমোদন।", "দুই নম্বর, শপস। সব দোকান, সব অর্ডার, সাইন আপ আর মেয়াদ, লাইভ ভিজিটর, চ্যাট, সতর্কতা, অটো পাইলট, আর ডেমো দোকান।", "তিন নম্বর, রোজ ইউজারস। গ্রাহক, এআই ক্রেডিটের দাম, এআই কী, গিফট কোড, কে কখন ঢুকল, আর অ্যাকাউন্ট মোছার অনুরোধ।", "চার নম্বর, মাই রোজ বিডি ডট কম সাইট। সাইটের ডিজাইন, সুইচ, সব দোকানের ব্যানার, রিভিউ, সাপোর্ট আইডি, ডেভেলপার প্রোফাইল, আর অন্য ওয়েবসাইট যুক্ত করা।", "পাঁচ নম্বর, টিম অ্যান্ড সেন্ড। টিম কে কী করল, টিমের আইডিয়া, ইমতিয়াজের তালিকা, সবাইকে নোটিফিকেশন, এসএমএস, মোটিভেশন, আর টিউটোরিয়াল ভিডিও।", "ছয় নম্বর, অ্যাপ অ্যান্ড হেলথ। বেটা অ্যাপ, স্টোরের প্রস্তুতি, এআই ঠিক চলছে কিনা, ইউজারের রিপোর্ট, ডেভেলপার টুলস, আর অ্যাডমিন গাইড।", "সাত নম্বর, অ্যাডস। ব্যবসার তথ্য, পিক্সেল, সাইটের হিসাব, ক্যাম্পেইনে ফেসবুক যুক্ত করে নতুন ভিডিও অ্যাড, আর লিডস।", "কোনটা কোথায়, ভুলে গেলে শুধু আমাকে বলুন। আমি খুলে দেবো।"],
  // Dec 5 2026 23:40 (owner): Personal/Student settings guide + Business guide (with Premium)
  personal1: ["আসসালামু আলাইকুম, আমি রোজ। পার্সোনাল আর স্টুডেন্ট ব্যবহারকারীরা দেখে নিন, সেটিংসে কোন বাটনে কী সেট করবেন।", "সেটিংস খুলে দুই নম্বর, কানেকশনস চাপুন। জেমিনি কী আর গ্রক কী, দুটোই ফ্রি। গেট কী চাপুন, কী কপি করে এখানে বসান। রেডি লেখা এলেই কাজ শেষ।", "তিন নম্বর, ভয়েস অ্যান্ড ল্যাঙ্গুয়েজ। ইওর নেম ঘরে নিজের নাম লিখুন, আমি আপনাকে সেই নামে ডাকবো।", "পার্সোনালিটি থেকে আমার কথার ধরন বাছুন, যেমন ফ্রেন্ডলি, টিচার বা কেয়ারিং। রেসপন্স স্টাইলে ঠিক করুন, ছোট উত্তর চান নাকি বিস্তারিত।", "ল্যাঙ্গুয়েজ থেকে ভাষা বদলান। অথবা শুধু আমাকে বলুন, ইংরেজিতে কথা বলো। আমি নিজেই ভাষা বদলে নেবো।", "ভয়েস থেকে আমার কণ্ঠ বাছুন, শুনে দেখে পছন্দেরটা রাখুন। ভয়েস মডেল যেমন আছে, তেমনই রাখুন।", "স্পিচ স্পিড দিয়ে কথার গতি, ভলিউম দিয়ে আওয়াজ, আর মাইক অ্যান্ড লিসেনিং দিয়ে ঠিক করুন আমি কতটা মন দিয়ে শুনবো।", "চার নম্বর, ফোন কন্ট্রোল। এখানে অনুমতি দিলে আমি গান চালানো, কল আর মেসেজের কাজ করতে পারি। পাঁচ নম্বর, চ্যাটস অ্যান্ড মেমোরি, আপনার পুরনো কথা আর আমার মনে রাখা তথ্য।", "ছয় নম্বর, প্রিমিয়াম। কী বসাতে না চাইলে এখান থেকে রোজ টোকেন কিনে নিন, তখন কোনো কী লাগবে না।", "ব্যস! এবার মাঝের বোতাম চেপে আমার সাথে কথা বলুন।"],
  biz1: ["আসসালামু আলাইকুম, আমি রোজ। বিজনেস ব্যবহারকারীরা দেখে নিন, শুরু থেকে কীভাবে আমাকে চালাবেন।", "প্রথমে সেটিংসের দুই নম্বর, কানেকশনসে ফ্রি জেমিনি আর গ্রক কী বসান। গেট কী চাপলেই কী বানানোর পাতা খুলবে। কী বসাতে না চাইলে প্রিমিয়াম নিন।", "প্রিমিয়াম নিতে সেটিংসের ছয় নম্বর, প্রিমিয়াম খুলুন। মাই প্ল্যানে তিনটা বার আছে। রোজ প্রিমিয়াম ইয়ারলি, ওয়েবসাইট, আর রোজ টোকেন।", "রোজ প্রিমিয়াম ইয়ারলিতে বিজনেসের সব সুবিধা। ওয়েবসাইটে আপনার নিজের অনলাইন দোকান। আর রোজ টোকেন নিলে নিজের কী ছাড়াই আমি কথা বলি আর লিখি।", "যেটা দরকার সেটা চাপুন, প্ল্যান বাছুন। দেখানো বিকাশ নাম্বারে সেন্ড মানি করুন। তারপর যে নাম্বার থেকে পাঠালেন সেটা আর ট্রানজেকশন আইডি লিখে পাঠান।", "অনুমোদন হলেই প্রিমিয়াম নিজে নিজে চালু হবে, নোটিফিকেশন পাবেন। কত দিন আর কত টোকেন বাকি, এই পাতাতেই দেখবেন।", "এবার ওয়ার্কস্পেস বার চাপুন। প্রথম বার, মাই বিজনেস। এখানে প্রোফাইল, পণ্য আর অফার, অর্ডার আর কুরিয়ার, গ্রাহক, আর আপনার ওয়েবসাইট।", "প্রোফাইলে ব্যবসার সব তথ্য লিখে রাখুন। গ্রাহক কিছু জিজ্ঞেস করলে আমি এখান থেকেই উত্তর দিই।", "দ্বিতীয় বার, রোজ অটো। কানেকশনসে ফেসবুক আর হোয়াটসঅ্যাপ যুক্ত করুন। রিপ্লাই রুলসে ঠিক করুন আমি কীভাবে উত্তর দেবো। নিডস ইউ তে থাকে যেসব কাজে আপনার হ্যাঁ লাগে। পেজ ইনবক্সে কমেন্ট, আর টিমে মীরা, জায়ান, আরিন, নায়রা।", "তৃতীয় বার, রিপোর্টস। বিক্রির ড্যাশবোর্ড, ওয়েবসাইটের ভিজিটর, আর খরচের হিসাব। শেষে রাইটার, লেখালেখির কাজের জন্য।", "কোনো কিছু খুঁজে না পেলে শুধু আমাকে বলুন। আমি খুলে দেবো।"],
  ad1: ["প্রতিদিন কত কাস্টমার আপনাকে অনলাইনে খুঁজে না পেয়ে, অন্য দোকান থেকে কিনে ফেলছে… জানেন?", "আমি রোজ। কোনো কোড ছাড়াই, মাত্র কয়েক মিনিটে আপনার নিজের ওয়েবসাইট বানিয়ে দেবো।", "তেরোটা সুন্দর ডিজাইন থেকে পছন্দেরটা বাছুন। ইউজ দিস ডিজাইন চাপুন, দোকানের নাম দিন। ব্যস! আপনার ওয়েবসাইট লাইভ।", "নতুন অর্ডার এলেই আমি আপনাকে জানাবো। আপনি হ্যাঁ বললেই, কুরিয়ারে পাঠিয়ে দেবো।", "ভুয়া অর্ডার? অর্ডার শিল্ড আগেই আটকে দেবে।", "পুরো দোকান চলবে, আপনার ফোন থেকেই।", "আজই শুরু করুন। মাই রোজ বিডি ডট কম।"],
  apk: [
    "হ্যালো, আমি রোজ। আজ দেখাব কীভাবে আমার অ্যান্ড্রয়েড অ্যাপটা নিরাপদে আপনার ফোনে নামাবেন। মাত্র দুই মিনিট লাগবে।",
    "প্রথমে ফোনের ক্রোম ব্রাউজারে মাই রোজ বিডি ডট কম খুলুন। তারপর ডাউনলোড রোজ এপিকে বাটনে চাপুন। ফাইলটা শুধু আমাদের নিজের ওয়েবসাইট থেকেই নামাবেন, অন্য কোথাও থেকে নয়।",
    "ডাউনলোড শেষ হলে ফাইলটা খুলুন। ফোন বলবে, এই জায়গা থেকে অ্যাপ ইনস্টল করা বন্ধ আছে। সেটিংস চাপুন, তারপর অ্যালাও ফ্রম দিস সোর্স চালু করুন। ফিরে এসে ইনস্টল চাপুন।",
    "প্লে প্রোটেক্ট একটা সতর্কবার্তা দেখাতে পারে, কারণ রোজ এখনও প্লে স্টোরে আসেনি। মোর ডিটেইলস চেপে ইনস্টল এনিওয়ে চাপুন। ইনস্টল হয়ে গেলে চাইলে অ্যালাও ফ্রম দিস সোর্স আবার বন্ধ করে দিতে পারেন।",
    "অ্যাপ খুললে রোজ দুটো অনুমতি চাইবে। আমার সাথে কথা বলতে মাইক্রোফোন, আর মনে করিয়ে দিতে নোটিফিকেশন। এ দুটো অ্যালাও দিন। ফোন চালানোর জন্য অ্যাক্সেসিবিলিটি, মেসেজ পড়ার জন্য নোটিফিকেশন অ্যাক্সেস, আর ভাসমান বাটনের জন্য ডিসপ্লে ওভার আদার অ্যাপস, এগুলো ঐচ্ছিক। লাগলে রোজের ফোন কন্ট্রোল পাতা থেকে নিজের হাতে চালু করবেন।",
    "নিরাপত্তা নিয়ে চিন্তা করবেন না। রোজ বানিয়েছে বাংলাদেশের ট্রেড লাইসেন্স করা প্রতিষ্ঠান মাই রোজ বিডি। বিকাশ, নগদ বা কোনো ব্যাংকের অ্যাপ খুললেই রোজ নিজে থেকে তার অ্যাক্সেসিবিলিটি বন্ধ করে দেয়। প্রতিটা অনুমতি যেকোনো সময় ফোনের সেটিংস থেকে বন্ধ করা যায়। কোনো সমস্যা হলে মাই রোজ বিডি ডট কমে যোগাযোগ করুন। ধন্যবাদ!",
  ],
};

async function keys(): Promise<string[]> {
  const split = (v?: string) => String(v || "").split(/[,\s]+/).map((k) => k.trim()).filter(Boolean);
  await loadAiSwitch(db);
  const { data } = await db.from("ai_server_keys").select("kind,value");
  return [...new Set([...split(envIfOn("GEMINI_API_KEY")), ...(data || []).filter((r: any) => r.kind === "gemini" || r.kind === "gemini_more").flatMap((r: any) => split(r.value))])];
}

const GEMINI = "https://generativelanguage.googleapis.com/v1beta";
const MODELS = ["gemini-2.5-pro-preview-tts", "gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts", "gemini-3.5-flash-tts", "gemini-2.5-flash-preview-tts", "gemini-2.5-pro-preview-tts"];

function wav(pcm: Uint8Array, rate = 24000): Uint8Array {
  const h = new DataView(new ArrayBuffer(44));
  const w = (o: number, t: string) => [...t].forEach((c, i) => h.setUint8(o + i, c.charCodeAt(0)));
  w(0, "RIFF"); h.setUint32(4, 36 + pcm.length, true); w(8, "WAVE"); w(12, "fmt "); h.setUint32(16, 16, true);
  h.setUint16(20, 1, true); h.setUint16(22, 1, true); h.setUint32(24, rate, true); h.setUint32(28, rate * 2, true);
  h.setUint16(32, 2, true); h.setUint16(34, 16, true); w(36, "data"); h.setUint32(40, pcm.length, true);
  const out = new Uint8Array(44 + pcm.length); out.set(new Uint8Array(h.buffer), 0); out.set(pcm, 44); return out;
}
const b64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

/** ROSE's voice: Google Chirp 3 HD "Leda" (MP3) first, else the Gemini voice models with "Leda" (WAV) */
async function speak(text: string, ks: string[]): Promise<{ data: Uint8Array; ext: string; type: string } | null> {
  for (const key of ks) {
    try {
      const r = await fetch("https://texttospeech.googleapis.com/v1/text:synthesize", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ input: { text }, voice: { languageCode: "bn-IN", name: "bn-IN-Chirp3-HD-Leda" }, audioConfig: { audioEncoding: "MP3", speakingRate: 0.97 } }),
        signal: AbortSignal.timeout(30000),
      });
      const d = await r.json().catch(() => null);
      if (r.ok && d?.audioContent) return { data: b64(d.audioContent), ext: "mp3", type: "audio/mpeg" };
      console.error("cloud tts", r.status, String(d?.error?.message || "").slice(0, 120));
    } catch (e) { console.error("cloud tts", String(e).slice(0, 120)); }
  }
  for (const m of MODELS) {
    for (const key of ks) {
      try {
        const ask = (t: string) => fetch(`${GEMINI}/models/${m}:generateContent`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify({ contents: [{ parts: [{ text: t }] }], generationConfig: { temperature: 0, responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Leda" } } } } }),
          signal: AbortSignal.timeout(60000),
        }).then(async (r) => ({ ok: r.ok, status: r.status, d: await r.json().catch(() => null) }));
        let r = await ask(text);
        if (r.status === 400) r = await ask(`Say: ${text}`);
        const raw = r.d?.candidates?.[0]?.content?.parts?.find((p: any) => p?.inlineData)?.inlineData?.data;
        if (r.ok && raw) return { data: wav(b64(raw)), ext: "wav", type: "audio/wav" };
        console.error("gemini tts", m, r.status, String(r.d?.error?.message || "").slice(0, 120));
        if (r.status === 404) break; // this model is not on these keys
      } catch (e) { console.error("gemini tts", m, String(e).slice(0, 120)); }
    }
  }
  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (!(await fromOurTimer(req, db)) && !(await isAdminPerson(req, db))) return refuse(); // Dec 26 2026: only our timer or the admin (it uses the AI quota)
  const b = await req.json().catch(() => ({}));
  const name = String(b.guide || "");
  const lines = name === "apk2" ? GUIDES.apk : GUIDES[name];
  if (b.action !== "make" || !lines) return json({ ok: false, message: "unknown guide" });
  const { data: have } = await db.storage.from("guide").list(name);
  const got = new Map((have || []).map((f) => [f.name.replace(/\.\w+$/, ""), f.name]));
  const ks = await keys();
  const done: string[] = [];
  const files: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const n = String(i + 1);
    if (got.has(n) && n !== "files") { files.push(got.get(n)!); done.push(got.get(n) + " (kept)"); continue; }
    const v = await speak(lines[i], ks);
    if (!v) return json({ ok: false, message: `scene ${n}: no voice`, done });
    const file = `${n}.${v.ext}`;
    const { error } = await db.storage.from("guide").upload(`${name}/${file}`, v.data, { contentType: v.type, upsert: true });
    if (error) return json({ ok: false, message: error.message, done });
    files.push(file);
    done.push(`${file} ${v.data.byteLength}`);
  }
  // the page reads this list to know each scene's sound file
  await db.storage.from("guide").upload(`${name}/files.json`, new TextEncoder().encode(JSON.stringify(files)), { contentType: "application/json", upsert: true, cacheControl: "60" });
  return json({ ok: true, done });
});
