// LOCKED (owner MD YOUSUF KHAN, Dec 6 2026 11:06): ROSE MAP — free maps for every place in the world.
// Places: OpenStreetMap (Nominatim) · Roads and time: OSRM. No key, no money. One own function.
//   {action:"where", lat, lon}                         → the address where he is now
//   {action:"route", from?, to, lat?, lon?, mode?}      → distance, time for the way he goes (bus, train, bike, CNG,
//                                                          rickshaw, car, walking…), the main roads, a traffic estimate
// Live traffic needs a paid Google key (not used yet): the traffic here is an honest ESTIMATE from the time of day.
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (b: unknown) => new Response(JSON.stringify(b), { headers: { ...cors, "Content-Type": "application/json" } });
const UA = { "User-Agent": "ROSE-AI/1.0 (myrosebd.com; info@myrosebd.com)", "Accept-Language": "bn,en" };

type Pt = { lat: number; lon: number; name: string };

async function geocode(q: string, near?: { lat: number; lon: number }): Promise<Pt | null> {
  const tries = [q, q.replace(/(এ|তে|য়|ে|র|এর)$/u, ""), q.replace(/(এ|তে|য়|ে|র|এর)$/u, "").replace(/\s*(বাসস্ট্যান্ড|বাস স্ট্যান্ড|স্টেশন|রেলস্টেশন)$/u, "")];
  for (const t of [...new Set(tries)].filter((x) => x.trim().length > 1)) {
    // Photon (OpenStreetMap, free) first: it answers from the cloud; Nominatim may block shared cloud servers
    try {
      const p = new URL("https://photon.komoot.io/api/");
      p.searchParams.set("q", t);
      p.searchParams.set("limit", "1");
      if (near) { p.searchParams.set("lat", String(near.lat)); p.searchParams.set("lon", String(near.lon)); }
      const j = await (await fetch(p, { headers: UA })).json();
      const f = j?.features?.[0];
      if (f) {
        const pr = f.properties || {};
        const name = [pr.name, pr.district || pr.locality, pr.city, pr.state, pr.country].filter(Boolean).filter((v: string, i: number, a: string[]) => a.indexOf(v) === i).join(", ");
        return { lat: f.geometry.coordinates[1], lon: f.geometry.coordinates[0], name: name || t };
      }
    } catch { /* Nominatim below */ }
    const u = new URL("https://nominatim.openstreetmap.org/search");
    u.searchParams.set("q", t);
    u.searchParams.set("format", "jsonv2");
    u.searchParams.set("limit", "1");
    if (near) {
      // a place near him wins over the same name far away (e.g. "মতিঝিল" in Dhaka), but the whole world is still searched
      const d = 1.5;
      u.searchParams.set("viewbox", `${near.lon - d},${near.lat + d},${near.lon + d},${near.lat - d}`);
    }
    try {
      const r = await fetch(u, { headers: UA });
      const j = await r.json();
      if (Array.isArray(j) && j[0]) return { lat: +j[0].lat, lon: +j[0].lon, name: String(j[0].display_name || t) };
    } catch { /* next try */ }
  }
  return null;
}

async function reverse(lat: number, lon: number): Promise<{ short: string; full: string } | null> {
  try {
    const j = await (await fetch(`https://photon.komoot.io/reverse?lat=${lat}&lon=${lon}&limit=1`, { headers: UA })).json();
    const pr = j?.features?.[0]?.properties;
    if (pr) {
      const parts = [pr.street || pr.name, pr.district || pr.locality, pr.city || pr.county, pr.country]
        .filter(Boolean).filter((v: string, i: number, a: string[]) => a.indexOf(v) === i);
      if (parts.length) return { short: parts.join(", "), full: parts.join(", ") };
    }
  } catch { /* Nominatim below */ }
  try {
    const u = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=17&lat=${lat}&lon=${lon}`;
    const j = await (await fetch(u, { headers: UA })).json();
    const a = j?.address || {};
    const parts = [a.road, a.neighbourhood || a.suburb || a.quarter, a.city_district || a.town || a.village, a.city || a.state_district, a.country]
      .filter(Boolean).filter((v: string, i: number, arr: string[]) => arr.indexOf(v) === i);
    return { short: parts.slice(0, 4).join(", "), full: String(j?.display_name || parts.join(", ")) };
  } catch { return null; }
}

const inBD = (p: { lat: number; lon: number }) => p.lat > 20.5 && p.lat < 26.7 && p.lon > 88 && p.lon < 92.8;

// traffic estimate by the hour where he is (Bangladesh: Dhaka-style peaks; elsewhere milder)
function traffic(bd: boolean, city: boolean): { f: number; word: string } {
  const h = bd ? (new Date().getUTCHours() + 6) % 24 : new Date().getUTCHours();
  const peak = (h >= 8 && h < 11) || (h >= 17 && h < 21);
  const day = h >= 11 && h < 17;
  if (!bd) return peak ? { f: 1.3, word: "ব্যস্ত সময়, কিছুটা যানজট থাকতে পারে" } : { f: 1.1, word: "স্বাভাবিক" };
  if (peak) return city ? { f: 1.9, word: "অফিস সময়, বেশ যানজট থাকার কথা" } : { f: 1.35, word: "ব্যস্ত সময়, মাঝারি যানজট" };
  if (day) return city ? { f: 1.45, word: "মাঝারি যানজট" } : { f: 1.15, word: "হালকা যানজট" };
  return { f: 1.0, word: "রাস্তা মোটামুটি ফাঁকা" };
}

const MODES: Record<string, string> = {
  car: "গাড়ি", bus: "বাস", train: "ট্রেন", bike: "মোটরসাইকেল", cng: "সিএনজি / অটো", rickshaw: "রিকশা", walk: "হেঁটে", cycle: "সাইকেল", plane: "বিমান",
};

function modeTime(mode: string, carMin: number, km: number, tf: number): { min: number; note?: string } | null {
  switch (mode) {
    case "car": return { min: carMin * tf };
    case "bike": return { min: carMin * 0.8 * (1 + (tf - 1) * 0.5) };
    case "cng": return km > 60 ? null : { min: carMin * 1.1 * tf };
    case "bus": return { min: carMin * 1.35 * tf + 10, note: "বাসের অপেক্ষা ধরে" };
    case "rickshaw": return km > 8 ? null : { min: (km / 9) * 60 * (1 + (tf - 1) * 0.4) };
    case "walk": return km > 25 ? null : { min: (km / 4.5) * 60 };
    case "cycle": return km > 60 ? null : { min: (km / 14) * 60 };
    case "train": return km < 20 ? null : { min: (km / 42) * 60 + 30, note: "স্টেশনে যাওয়া-আসা ধরে আনুমানিক; ট্রেনের সময়সূচি দেখে নিন" };
    case "plane": return km < 150 ? null : { min: (km / 650) * 60 + 150, note: "এয়ারপোর্টে আগে যাওয়া ধরে" };
  }
  return null;
}

const hm = (m: number) => { const t = Math.max(1, Math.round(m)); const h = Math.floor(t / 60); const r = t % 60; return h ? `${h} ঘণ্টা${r ? ` ${r} মিনিট` : ""}` : `${r} মিনিট`; };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  let b: any = {};
  try { b = await req.json(); } catch { /* empty */ }
  const here = Number.isFinite(+b.lat) && Number.isFinite(+b.lon) && (b.lat || b.lon) ? { lat: +b.lat, lon: +b.lon } : undefined;

  if (b.action === "debug") {
    const out: Record<string, unknown> = {};
    for (const [k, u] of Object.entries({
      nom: "https://nominatim.openstreetmap.org/search?q=Motijheel&format=jsonv2&limit=1",
      photon: "https://photon.komoot.io/api/?q=%E0%A6%AE%E0%A6%A4%E0%A6%BF%E0%A6%9D%E0%A6%BF%E0%A6%B2&limit=1",
      osrm: "https://router.project-osrm.org/route/v1/driving/90.47,23.71;90.42,23.73?overview=false",
    })) {
      try { const r = await fetch(u, { headers: UA }); out[k] = `${r.status} ${(await r.text()).slice(0, 300)}`; } catch (e) { out[k] = String(e); }
    }
    return json(out);
  }
  if (b.action === "where") {
    if (!here) return json({ ok: false, need: "location" });
    const r = await reverse(here.lat, here.lon);
    return json({ ok: !!r, ...r, lat: here.lat, lon: here.lon });
  }

  if (b.action === "route") {
    const toQ = String(b.to || "").trim();
    if (!toQ) return json({ ok: false, need: "to" });
    let from: Pt | null = null;
    if (String(b.from || "").trim()) from = await geocode(String(b.from), here);
    else if (here) { const r = await reverse(here.lat, here.lon); from = { ...here, name: r?.short || "আপনার জায়গা" }; }
    if (!from) return json({ ok: false, need: b.from ? "from_not_found" : "location", from: b.from || null });
    const to = await geocode(toQ, from);
    if (!to) return json({ ok: false, need: "to_not_found", to: toQ });

    let km = 0, carMin = 0, roads: string[] = [];
    try {
      const u = `https://router.project-osrm.org/route/v1/driving/${from.lon},${from.lat};${to.lon},${to.lat}?overview=false&steps=true`;
      const j = await (await fetch(u, { headers: UA })).json();
      const rt = j?.routes?.[0];
      if (rt) {
        km = rt.distance / 1000; carMin = rt.duration / 60;
        const seen = new Set<string>();
        for (const s of rt.legs?.[0]?.steps || []) {
          const n = String(s.name || s.ref || "").trim();
          if (n && !seen.has(n) && s.distance > 800) { seen.add(n); roads.push(n); }
        }
        roads = roads.slice(0, 6);
      }
    } catch { /* no road route */ }
    const straight = (() => { const R = 6371, dLa = (to.lat - from.lat) * Math.PI / 180, dLo = (to.lon - from.lon) * Math.PI / 180; const a = Math.sin(dLa / 2) ** 2 + Math.cos(from.lat * Math.PI / 180) * Math.cos(to.lat * Math.PI / 180) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(a)); })();
    const byRoad = km > 0;
    if (!byRoad) km = straight;
    const bd = inBD(from) && inBD(to);
    const tr = traffic(bd, km < 40);
    const want = String(b.mode || "").trim();
    const list = (want ? [want] : bd ? ["car", "bike", "bus", "cng", "rickshaw", "train", "walk"] : ["car", "train", "walk", "plane"])
      .map((m) => { const t = byRoad || m === "plane" ? modeTime(m, carMin, km, tr.f) : null; return t ? { mode: m, label: MODES[m] || m, time: hm(t.min), minutes: Math.round(t.min), note: t.note || null } : null; })
      .filter(Boolean);
    const maps = `https://www.google.com/maps/dir/?api=1&origin=${from.lat},${from.lon}&destination=${to.lat},${to.lon}&travelmode=${want === "walk" ? "walking" : want === "train" || want === "bus" ? "transit" : "driving"}`;
    return json({
      ok: true, from: from.name, to: to.name, km: Math.round(km * 10) / 10, by_road: byRoad,
      car_free_road: byRoad ? hm(carMin) : null, traffic: tr.word, roads, modes: list, maps_url: maps,
      note: byRoad ? "যানজট আনুমানিক (সময় দেখে), লাইভ নয়" : "রাস্তায় যাওয়ার পথ পাওয়া যায়নি (সমুদ্র পার হতে পারে); সোজা দূরত্ব দেওয়া হলো",
    });
  }
  return json({ ok: false, message: "unknown action" });
});
