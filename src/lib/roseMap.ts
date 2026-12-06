/**
 * LOCKED (owner MD YOUSUF KHAN, Dec 6 2026 11:06): ROSE MAP — every place in the world, free (OpenStreetMap: Photon /
 * Nominatim for places, OSRM for roads). Phone and PC alike, by voice or text:
 *   "আমি এখন কোথায়?" → the area and road where he is (live location; PC/phone GPS, else the internet's rough city)
 *   "মতিঝিল যেতে কতক্ষণ লাগবে?" / "ঢাকা থেকে চট্টগ্রাম বাসে কতক্ষণ?" → distance, time for bus / train / motorcycle /
 *     CNG-auto / rickshaw / car / walking, the main roads, and the traffic now (an honest ESTIMATE by the time of day —
 *     live traffic needs a paid Google key, not used yet)
 *   "ম্যাপ চালু করো / ম্যাপে দেখাও" → Google Maps with that route (phone: Maps app; PC: Chrome)
 * Runs in the app itself (the map servers block shared cloud servers). Own file; nothing else changes when it changes.
 */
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
      const j = await (await fetch(p, {})).json();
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
      const r = await fetch(u, {});
      const j = await r.json();
      if (Array.isArray(j) && j[0]) return { lat: +j[0].lat, lon: +j[0].lon, name: String(j[0].display_name || t) };
    } catch { /* next try */ }
  }
  return null;
}

async function reverse(lat: number, lon: number): Promise<{ short: string; full: string } | null> {
  try {
    const j = await (await fetch(`https://photon.komoot.io/reverse?lat=${lat}&lon=${lon}&limit=1`, {})).json();
    const pr = j?.features?.[0]?.properties;
    if (pr) {
      const parts = [pr.street || pr.name, pr.district || pr.locality, pr.city || pr.county, pr.country]
        .filter(Boolean).filter((v: string, i: number, a: string[]) => a.indexOf(v) === i);
      if (parts.length) return { short: parts.join(", "), full: parts.join(", ") };
    }
  } catch { /* Nominatim below */ }
  try {
    const u = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=17&lat=${lat}&lon=${lon}`;
    const j = await (await fetch(u, {})).json();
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
    case "bus": return { min: carMin * (km > 40 ? 1.15 : 1.35) * tf + 10, note: "বাসের অপেক্ষা ধরে" };
    case "rickshaw": return km > 8 ? null : { min: (km / 9) * 60 * (1 + (tf - 1) * 0.4) };
    case "walk": return km > 25 ? null : { min: (km / 4.5) * 60 };
    case "cycle": return km > 60 ? null : { min: (km / 14) * 60 };
    case "train": return km < 20 ? null : { min: (km / 42) * 60 + 30, note: "স্টেশনে যাওয়া-আসা ধরে আনুমানিক; ট্রেনের সময়সূচি দেখে নিন" };
    case "plane": return km < 150 ? null : { min: (km / 650) * 60 + 150, note: "এয়ারপোর্টে আগে যাওয়া ধরে" };
  }
  return null;
}

const hm = (m: number) => { const t = Math.max(1, Math.round(m)); const h = Math.floor(t / 60); const r = t % 60; return h ? `${h} ঘণ্টা${r ? ` ${r} মিনিট` : ""}` : `${r} মিনিট`; };


// ---------- live location ----------
let lastLoc: { lat: number; lon: number; at: number; rough: boolean } | null = null;
export async function myLocation(): Promise<{ lat: number; lon: number; rough: boolean } | null> {
  if (lastLoc && Date.now() - lastLoc.at < 60000) return lastLoc;
  const gps = await new Promise<{ lat: number; lon: number } | null>((res) => {
    try {
      if (!navigator.geolocation) return res(null);
      navigator.geolocation.getCurrentPosition((p) => res({ lat: p.coords.latitude, lon: p.coords.longitude }), () => res(null), { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 });
    } catch { res(null); }
  });
  if (gps) { lastLoc = { ...gps, at: Date.now(), rough: false }; return lastLoc; }
  // no GPS permission yet: the internet connection's rough city (better than nothing)
  try {
    const j = await (await fetch('https://ipwho.is/')).json();
    if (j?.success && j.latitude) { lastLoc = { lat: j.latitude, lon: j.longitude, at: Date.now(), rough: true }; return lastLoc; }
  } catch { /* none */ }
  return null;
}

/** the short name of a place (for the weather line) */
export async function placeName(lat: number, lon: number): Promise<string> {
  const r = await reverse(lat, lon);
  return r ? `${r.short.split(',').slice(0, 2).join(',')}-এ` : 'আপনার এলাকায়';
}

// ---------- what he asked ----------
// Dec 6 2026 11:27 (owner phone test): "আমি এখন আছি কোথায়?", "মোটরসাইকেল দিয়ে গেলে কতক্ষণ লাগবে?" (no place → the
// last one), "মিরপুর এক নাম্বারে যানজট কেমন?" all count now
const WHERE = /(আমি|আমরা).{0,15}(কোথায়|কই|কোন\s*জায়গায়|কোন\s*এলাকায়)\s*(আছি|আছি\?|দাঁড়িয়ে)?\s*[?।]?\s*$|(কোথায়|কই)\s*(আছি)|আমার\s*(লোকেশন|অবস্থান|বর্তমান\s*জায়গা)|where\s*am\s*i|my\s*location/i;
const ROUTE = /(যেতে|যাইতে|যাব|যাবো|যাওয়া|গেলে|পৌঁছাতে|পৌঁছাবো|পৌছাতে).{0,30}(কতক্ষণ|কতক্ষন|কত\s*সময়|কত\s*টাইম|কত\s*মিনিট|কত\s*ঘণ্টা|কত\s*দূর|কতদূর|কিভাবে|কীভাবে|কোন\s*(দিক|রাস্তা|পথ)|রাস্তা|সময়\s*লাগবে|লাগবে)|(কতক্ষণ|কতক্ষন|কত\s*সময়|কত\s*মিনিট|কত\s*ঘণ্টা|কত\s*দূর|কতদূর)\s*(লাগবে|লাগে)|how\s*(long|far)|distance\s*to|route\s*to|যানজট|জ্যাম|traffic/i;
const OPEN = /(ম্যাপ|ম্যাপস|map|maps|নেভিগেশন|navigation)\s*(এ|ে)?\s*(চালু|খোল|খুল|ওপেন|open|দেখাও|শুরু|start)|(রাস্তা|রুট|পথ)\s*(দেখাও|দেখিয়ে দাও)|navigate/i;
const MODE_WORDS: Array<[RegExp, string]> = [
  [/বাসে|বাস\s|bus/i, 'bus'], [/ট্রেনে|ট্রেন|রেলে|train/i, 'train'], [/মোটরসাইকেল|মোটর\s*সাইকেল|বাইকে|বাইক|bike|motorcycle|পাঠাও|উবার\s*মটো/i, 'bike'],
  [/সিএনজি|cng|অটো\s*রিক্সা|অটোরিক্সা|অটো|auto/i, 'cng'], [/রিকশা|রিক্সা|rickshaw/i, 'rickshaw'], [/হেঁটে|হাঁটা|হেটে|পায়ে|walk/i, 'walk'],
  [/সাইকেলে|সাইকেল|cycle/i, 'cycle'], [/প্লেনে|বিমানে|বিমান|plane|flight/i, 'plane'], [/গাড়িতে|গাড়ি|কারে|প্রাইভেট|উবার|car|taxi|ট্যাক্সি/i, 'car'],
];
export function isMapAsk(m0: string): boolean { const m = String(m0 || '').normalize('NFC'); return WHERE.test(m) || ROUTE.test(m) || OPEN.test(m); }

export function parseRoute(m: string): { from: string; to: string; mode: string } {
  let mode = '';
  for (const [re, k] of MODE_WORDS) if (re.test(m)) { mode = k; break; }
  let t = ` ${m} `.replace(/[?？!।,]/g, ' ')
    .replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)))
    .replace(/(এক|দুই|তিন|চার|পাঁচ|ছয়|সাত|আট|নয়|দশ|এগারো|বারো)\s*(নাম্বার|নম্বর|নং)(ে|এ)?/g, (_x, w: string) => String(['এক', 'দুই', 'তিন', 'চার', 'পাঁচ', 'ছয়', 'সাত', 'আট', 'নয়', 'দশ', 'এগারো', 'বারো'].indexOf(w) + 1))
    .replace(/(\d+)\s*(নাম্বার|নম্বর|নং)(ে|এ)?/g, '$1');
  // drop the mode / question words so only the place names stay
  t = t.replace(/(বাসে|বাস|ট্রেনে|ট্রেন|রেলে|মোটরসাইকেলে|মোটরসাইকেল|বাইকে|বাইক|সিএনজিতে|সিএনজি|অটো\s*রিক্সায়|অটোরিক্সায়|অটোতে|অটো|রিকশায়|রিক্সায়|রিকশা|হেঁটে|হেটে|সাইকেলে|প্লেনে|বিমানে|গাড়িতে|গাড়ি|প্রাইভেট\s*কারে|উবারে|দিয়ে|দেয়া|দিয়া|নিয়ে|করে|চড়ে|by\s+\w+)/gi, ' ');
  t = t.replace(/(রোজ|আচ্ছা|ওকে|একটু|বলো|বলতো|দেখো|দেখাও|তো|আমাকে|আমি|আমরা|এখান\s*থেকে|এখন|আজকে|আজ)/gi, ' ');
  let from = '';
  const fm = t.match(/(\S+(?:\s+\S+){0,2}?)\s+থেকে\s/);
  if (fm) { from = fm[1].trim(); t = t.replace(fm[0], ' '); }
  let to = '';
  const tm = t.match(/(\S+(?:\s+\S+){0,3}?)\s+(যেতে|যাইতে|যাব|যাবো|যাওয়া|গেলে|পৌঁছাতে|পৌছাতে|পর্যন্ত)/);
  if (tm) to = tm[1].trim();
  if (!to) { const e = m.match(/(?:to|till)\s+([A-Za-z][\w\s,]{1,40})/i); if (e) to = e[1].trim(); }
  if (!to) { const z = t.match(/(\S+(?:\s+\S+){0,2}?)\s*(এ|তে|র|এর)?\s+(যানজট|জ্যাম|traffic)/i); if (z && !/^(রাস্তা|রাস্তায়|এখন|কেমন)$/.test(z[1].trim())) to = z[1].trim().replace(/(এ|তে|র|এর)$/, ''); }
  if (!to) { const y = t.match(/(\S+(?:\s+\S+){0,2}?)\s*(এর|র)?\s*(রাস্তা|রুট|পথে|দিকে)/); if (y) to = y[1].trim(); }
  const clean = (x: string) => x.replace(/\s+/g, ' ').replace(/^(কোন|কি|কী)\s+/, '').replace(/\s+(এ|তে|য়)$/, '').trim();
  return { from: clean(from), to: clean(to), mode };
}

let lastRoute: { to: string; from: string; maps: string; at: number } | null = null;

function openMaps(url: string) {
  try {
    const w = window as unknown as { TiyaNative?: unknown; __TAURI__?: unknown };
    if (w.TiyaNative) { window.location.href = url; return; } // the phone opens Google Maps itself
    if (w.__TAURI__) { void import('./pcAgent').then((m) => m.openInChrome(url)); return; }
    window.open(url, '_blank');
  } catch { /* ignore */ }
}

/** ROSE's honest answer for a map question, or null when it is not one */
export async function mapAnswer(message: string): Promise<string | null> {
  const m = String(message || '').normalize('NFC').trim();
  if (!m || m.length > 220 || !isMapAsk(m)) return null;
  // "ম্যাপ চালু করো" right after a route → open that route
  if (OPEN.test(m) && !ROUTE.test(m)) {
    if (lastRoute && Date.now() - lastRoute.at < 30 * 60000) { openMaps(lastRoute.maps); return `গুগল ম্যাপে ${lastRoute.to} যাওয়ার রাস্তা খুলে দিয়েছি ✅`; }
    const here = await myLocation();
    const url = here ? `https://www.google.com/maps/@${here.lat},${here.lon},15z` : 'https://www.google.com/maps';
    openMaps(url);
    return here ? 'গুগল ম্যাপে আপনার এখনকার জায়গা খুলে দিয়েছি ✅ কোথায় যাবেন বললে রাস্তাও দেখাবো।' : 'গুগল ম্যাপ খুলে দিয়েছি ✅';
  }
  const here = await myLocation();
  if (WHERE.test(m) && !ROUTE.test(m)) {
    if (!here) return 'আপনার লোকেশন পাচ্ছি না। ফোন বা পিসিতে Location চালু করে ROSE-কে লোকেশনের অনুমতি দিন।';
    const r = await reverse(here.lat, here.lon);
    if (!r) return 'এই মুহূর্তে ম্যাপ থেকে জায়গার নাম আনা গেল না, একটু পরে আবার বলুন।';
    return `আপনি এখন আছেন: ${r.short}।${here.rough ? ' (ইন্টারনেট থেকে আনুমানিক জায়গা; সঠিক জায়গার জন্য Location-এর অনুমতি দিন)' : ''}`;
  }
  const p = parseRoute(m);
  if (!p.to) {
    // "যানজট কেমন?" alone → the last route he asked about
    if (lastRoute && Date.now() - lastRoute.at < 60 * 60000) { p.to = lastRoute.to; p.from = lastRoute.from; }
    else return 'কোথায় যাবেন বলুন, যেমন: "মতিঝিল যেতে বাসে কতক্ষণ লাগবে?"';
  }
  let from: Pt | null = null;
  if (p.from) from = await geocode(p.from, here || undefined);
  else if (here) { const r = await reverse(here.lat, here.lon); from = { lat: here.lat, lon: here.lon, name: r?.short || 'আপনার জায়গা' }; }
  if (!from) return p.from ? `"${p.from}" জায়গাটা ম্যাপে পেলাম না, আরেকটু পরিষ্কার করে বলুন।` : 'আপনার লোকেশন পাচ্ছি না। কোথা থেকে যাবেন বলুন, যেমন: "যাত্রাবাড়ী থেকে মতিঝিল"।';
  const to = await geocode(p.to, from);
  if (!to) return `"${p.to}" জায়গাটা ম্যাপে পেলাম না, আরেকটু পরিষ্কার করে বলুন (যেমন এলাকা আর শহরের নাম)।`;
  let km = 0, carMin = 0; let roads: string[] = [];
  try {
    const j = await (await fetch(`https://router.project-osrm.org/route/v1/driving/${from.lon},${from.lat};${to.lon},${to.lat}?overview=false&steps=true`)).json();
    const rt = j?.routes?.[0];
    if (rt) {
      km = rt.distance / 1000; carMin = rt.duration / 60;
      const seen = new Set<string>();
      for (const s of rt.legs?.[0]?.steps || []) { const n = String(s.name || s.ref || '').trim(); if (n && !seen.has(n) && s.distance > 800) { seen.add(n); roads.push(n); } }
      roads = roads.slice(0, 5);
    }
  } catch { /* none */ }
  const byRoad = km > 0;
  if (!byRoad) { const R = 6371, a = Math.sin(((to.lat - from.lat) * Math.PI) / 360) ** 2 + Math.cos((from.lat * Math.PI) / 180) * Math.cos((to.lat * Math.PI) / 180) * Math.sin(((to.lon - from.lon) * Math.PI) / 360) ** 2; km = 2 * R * Math.asin(Math.sqrt(a)); }
  const bd = inBD(from) && inBD(to);
  const tr = traffic(bd, km < 40);
  // Dec 6 2026 11:15 (owner test: Jatrabari → Motijheel by bike "5 মিনিট"): the free road map assumes empty roads.
  // In Bangladesh a real average speed is used instead (city: ~10 km/h office time, ~14 day, ~25 night; highway ~45),
  // so the time is close to what people really spend
  if (bd && byRoad) {
    const h = (new Date().getUTCHours() + 6) % 24;
    const peak = (h >= 8 && h < 11) || (h >= 17 && h < 21);
    const sp = km < 40 ? (peak ? 10 : h >= 11 && h < 17 ? 14 : 25) : 45;
    carMin = Math.max(carMin, (km / sp) * 60);
    tr.f = 1;
  }
  const modes = (p.mode ? [p.mode] : bd ? ['car', 'bike', 'bus', 'cng', 'rickshaw', 'train', 'walk'] : ['car', 'train', 'plane'])
    .map((k) => { const t = byRoad || k === 'plane' ? modeTime(k, carMin, km, tr.f) : null; return t ? `${MODES[k]}: ${hm(t.min)}${t.note ? ` (${t.note})` : ''}` : null; })
    .filter(Boolean) as string[];
  const tm = p.mode === 'walk' ? 'walking' : p.mode === 'train' || p.mode === 'bus' ? 'transit' : p.mode === 'bike' ? 'two-wheeler' : 'driving';
  const maps = `https://www.google.com/maps/dir/?api=1&origin=${from.lat},${from.lon}&destination=${to.lat},${to.lon}&travelmode=${tm}`;
  lastRoute = { to: p.to, from: p.from, maps, at: Date.now() };
  const short = (n: string) => n.split(',').slice(0, 2).join(',').trim();
  const lines = [
    `${short(from.name)} থেকে ${short(to.name)}: ${byRoad ? 'রাস্তায়' : 'সোজা'} প্রায় ${Math.round(km * 10) / 10} কিমি।`,
    modes.length ? `সময় লাগবে (আনুমানিক) — ${modes.join(' · ')}।` : (p.mode ? `${MODES[p.mode] || ''} দিয়ে এই দূরত্বে যাওয়া ঠিক হবে না।` : ''),
    byRoad ? `যানজট: ${tr.word}।` : 'রাস্তায় যাওয়ার পথ পাওয়া যায়নি (সমুদ্র পার হতে পারে)।',
    roads.length ? `যে রাস্তা দিয়ে যাবেন: ${roads.join(' → ')}।` : '',
    'রাস্তা দেখতে বলুন "ম্যাপ চালু করো"।',
  ].filter(Boolean);
  return lines.join('\n');
}
