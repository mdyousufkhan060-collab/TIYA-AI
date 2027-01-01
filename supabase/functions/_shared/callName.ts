// 🔒 Jan 1 2027 10:17 (owner: "প্রত্যেকটা জিনিস নিখুঁতভাবে দেখে উত্তর দিতে পারে"). Own file, read by whoIsIt.ts.
// Seen in the real chats: people were called by a middle or last name ("হাসান স্যার", "মাহমুদ স্যার") or by half a name ("আব্দুর স্যার", "উম্মে ম্যাডাম"),
// and clear men's names (Hafizur, Asadul, Belayet…) got no স্যার at all. So: only the FIRST real name is ever said; half names never; more names are known.
const k = (s: string) => s.normalize("NFC").replace(/\u09af\u09bc/g, "\u09df").replace(/\u09a1\u09bc/g, "\u09dc").replace(/\u09a2\u09bc/g, "\u09dd").toLowerCase();
const list = (s: string) => s.trim().split(/\s+/).map(k);
/** words before the name itself */
const FRONT = new Set(list("md mst most mosammat mohammad mohammed muhammad mohamed mohd mo sk sheikh shaikh sheik shekh kazi qazi syed sayed engr dr adv prof sp sb mr mrs ms leader alhaj hafez hafiz maulana mufti মো মোঃ মোসা মোসাঃ মোছা মোছাঃ মোছাম্মৎ মোসাম্মৎ মোহাম্মদ মুহাম্মদ শেখ কাজী কাজি সৈয়দ ডাঃ ডা লিডার মাওঃ মাওলানা হাফেজ হাজী আলহাজ্ব akter aktar akther akhter আক্তার"));
/** never said alone */
const HALF = new Set(list("abdul abdur abdus abdun abdu abu al ul umme ummul bin binte sha shah আব্দুল আব্দুর আব্দুস আবদুল আবদুর আবদুস আবু উম্মে উম্মুল বিন বিনতে শাহ আল"));
const MAN = new Map<string, string>(), WOMAN = new Map<string, string>();
const put = (m: Map<string, string>, s: string) => { for (const e of s.split(";")) { const [bn, en] = e.split(":").map((x) => x.trim()); if (!bn) continue; m.set(k(bn), bn); for (const w of (en || "").split(/\s+/)) if (w) m.set(w, bn); } };
put(MAN, "কামরুল: kamrul kamrol quamrul; রাতুল: ratul; সিফাত: sifat; বেলায়েত: belayet belayat; বেলায়ত; হাফিজুর: hafizur; আসাদুল: asadul ashadul; শফিকুল: shofikul shafiqul safikul; আশরাফুজ্জামান: ashrafuzzaman; মইনুল: moinul mainul; রেজাউল: rezaul; হারুন: harun haroon; হাকিম: hakim; কুরবান: kurban korban; জহির: johir jahir zahir; বাদশা: badsha; আলমগীর: alamgir alomgir; আরমান: arman; তুষার: tushar; রুবেল: rubel; সাগর: sagor sagar; হাবিব: habib; সাজ্জাদ: sajjad; জহিরুল: zahirul johirul jahirul; হাসিবুর: hasibur; আরিফুল: ariful; সামিউল: samiul; নুরুজ্জামান: nuruzzaman; আনিসুর: anisur; ছাব্বির: chabbir; মাহাদী: mahadi mehedi; কামাল: kamal; জামাল: jamal zamal; সোহেল: sohel; মাসুম: masum; লিটন: liton; ফজলুল: fazlul fozlul; সাত্তার: satter sattar; ওমর: omor omar; মাহবুবুর: mahbubur; মিজানুর: mizanur; হাবিবুর: habibur; সাইফুল: saiful; নজরুল: nazrul; আমিনুল: aminul; জাহাঙ্গীর: jahangir; মোস্তাফিজুর: mostafizur; শাহিন: shahin; বায়েজিদ: bayezid; ওয়ায়েজ: wayez");
put(WOMAN, "ফরিদা: forida farida; জেসিকা: jesika jessica; মেঘলা: meghla; অর্পনা: arpona arpana; পুনম: punom poonam; কল্পনা: kolpona kalpana; মায়া: maya; সুরাইয়া: suraiya suriaya; হালিমা: halima; মর্জিনা: morzina marjina; জুলেখা: julekha; জিনিয়া: jinia zinia; মৌসুমী: mousumi moushumi; নীলা: nila neela; রূপালী: rupali");
const HER_WORD = new Set(list("konna konnya kanya কন্যা"));
// Hafizur, Asadul, Ashrafuzzaman, Nasiruddin… are men; the few women's names with such an end stand first
const NOT_HIM = /^(beautiful|colou?rful|wonderful|powerful|useful|helpful|graceful|cheerful|careful|faithful|peaceful|grateful|hopeful|joyful|jannatul|nupur|parul|bokul|bakul|shimul|simul|mukul|afrozul|ummul|জান্নাতুল|নূপুর|নুপুর|পারুল|বকুল|শিমুল|মুকুল)$/;
const SHOP = /^(shop|store|fashion|house|bazar|bazaar|mart|online|life|world|collection|gallery|dokan|দোকান|ফ্যাশন|শপ|স্টোর|হাউস|হাউজ|বাজার)$/;
const ENDS = /^(?:[a-z]{3,}(?:[bdfjklmnqrsz]ur|[bdfghjkmnrstz]ul|ulla|ullah|uddin|uzzaman|zzaman)|[\p{L}\p{M}]{3,}(?:উল্লাহ|ুল্লাহ|উদ্দিন|ুদ্দিন|উদ্দীন|ুদ্দীন|ুজ্জামান|িজুর|িবুর|িনুর|ানুর|িদুল|িকুল|িনুল|িরুল|িফুল|াদুল))$/u;

/** w = the words of the profile name, already cleaned. man / woman = the lists of whoIsIt.ts */
export function firstName(w: string[], man: Map<string, string>, woman: Map<string, string>, gender: "man" | "woman" | "unsure"): { gender: "man" | "woman" | "unsure"; call: string } {
  const real = w.filter((x, i) => !(FRONT.has(x) && w.slice(i + 1).length > 0) && !/^[a-z]$/.test(x)), f = real[0] || "";
  let g = gender;
  if (g === "unsure") {
    if (w.some((x) => HER_WORD.has(x)) || WOMAN.has(f)) g = "woman";
    else if (MAN.has(f) || (!w.some((x) => SHOP.test(x)) && !NOT_HIM.test(f) && ENDS.test(f))) g = "man";
  } else if (g === "man" && WOMAN.has(f) && !MAN.has(f) && !man.has(f) && !w.some((x) => /^(md|mohammad|মো|মোঃ|মোহাম্মদ)$/.test(x))) g = "woman"; // "Jesika Hossain"
  if (HALF.has(f) || g === "unsure") return { gender: g, call: "" };
  const c = (g === "woman" ? WOMAN.get(f) || woman.get(f) : MAN.get(f) || man.get(f)) || "";
  return { gender: g, call: / /.test(c) ? "" : c };
}
