/**
 * 🔒 ROSE file: WHICH GOVERNMENT OFFICE DOES WHAT (owner, Jan 1 2027 15:06). Looked up Jan 1 2027: 999, 333, 109, 1098, 105, 106, 131, 1090, 16263, 16430, 16122, 16121, 16135 (+8809610102030 from
 * abroad), 16107 (BRTA's own paper); epassport.gov.bd, bdris.gov.bd, bsp.brta.gov.bd, land.gov.bd, oc.bmet.gov.bd. The other addresses (nidw, pcc / gd.police, etaxnbr, vat, roc, dpdt, dncrp, grs) are long known ones, not opened that day. No fee, no hours, no road number in here: they change. Own file.
 */
import { LOOK_RULE } from './lookRule';
export const BD_OFFICES = `GOVERNMENT OFFICES OF BANGLADESH: which one for which work.
${LOOK_RULE}
HOW IT IS BUILT (small to big): village → ইউনিয়ন পরিষদ (or পৌরসভা / সিটি কর্পোরেশনের ওয়ার্ড কাউন্সিলর অফিস) → উপজেলা পরিষদ (UNO) → জেলা প্রশাসকের কার্যালয় (DC অফিস) → বিভাগীয় কমিশনার → ministry (সচিবালয়, ঢাকা). Nearly every upazila has in or beside the parishad: UNO, ভূমি অফিস (AC Land), নির্বাচন অফিস, সমাজসেবা, কৃষি, প্রাণিসম্পদ, মৎস্য, শিক্ষা, মহিলা বিষয়ক, যুব উন্নয়ন, সমবায় and the উপজেলা স্বাস্থ্য কমপ্লেক্স; the থানা (police) is separate. Websites: <upazila>.<district>.gov.bd and <district>.gov.bd, e.g. savar.dhaka.gov.bd. ইউনিয়ন ডিজিটাল সেন্টার and নাগরিক সেবা কেন্দ্র help to fill in online forms.
PAPERS OF A PERSON
- জন্ম / মৃত্যু নিবন্ধন, সংশোধন: ইউনিয়ন পরিষদ, পৌরসভা or সিটি কর্পোরেশনের আঞ্চলিক অফিস of his address; online bdris.gov.bd, check everify.bdris.gov.bd.
- জাতীয় পরিচয়পত্র (নতুন, সংশোধন, হারানো, ভোটার এলাকা বদল): উপজেলা / থানা নির্বাচন অফিস; online services.nidw.gov.bd; helpline 105. Head office নির্বাচন ভবন, আগারগাঁও.
- পাসপোর্ট: online epassport.gov.bd, the site itself names the office for his address (আঞ্চলিক পাসপোর্ট অফিস, one in nearly every district; Dhaka has five, by thana (dip.gov.bd, read Jan 1 2027): কেরাণীগঞ্জ, ঝিলমিল আবাসিক প্রকল্প (this is the old "যাত্রাবাড়ী" office, it moved) for যাত্রাবাড়ী, ডেমরা, শ্যামপুর, কদমতলী, ওয়ারী, গেন্ডারিয়া, সূত্রাপুর, কোতোয়ালী, বংশাল, লালবাগ, চকবাজার, কামরাঙ্গীরচর, কেরানীগঞ্জ, দোহার, নবাবগঞ্জ; আফতাবনগর (ঢাকা পূর্ব) for মুগদা, সবুজবাগ, শাহজাহানপুর, খিলগাঁও, রামপুরা, মতিঝিল, পল্টন, বাড্ডা, হাতিরঝিল; মোহাম্মদপুর (ঢাকা পশ্চিম), উত্তরা and আগারগাঁও for the rest: look up the thana). Helpline 16445. Photo and fingerprints there. Police verification was taken away on Feb 18 2025 for most: look up today's rule.
- পুলিশ ক্লিয়ারেন্স: online pcc.police.gov.bd, then the থানা / SP office / in a city the metropolitan police. GD, lost things, complaint: the থানা of the place where it happened (online GD: gd.police.gov.bd). Danger now: 999.
- নাগরিকত্ব, চারিত্রিক, ওয়ারিশ সনদ: চেয়ারম্যান / কাউন্সিলর অফিস. Succession certificate for money in a bank: the civil court.
- বিয়ে / তালাক নিবন্ধন (Muslim): কাজী অফিস of the area; talaq notice also to the চেয়ারম্যান / মেয়র.
- সত্যায়ন of papers for abroad: education board / university → শিক্ষা মন্ত্রণালয় → পররাষ্ট্র মন্ত্রণালয় → embassy; much of it is online now, look it up.
LAND AND HOUSE
- নামজারি, খাজনা (ভূমি উন্নয়ন কর), খতিয়ান / পর্চা: land.gov.bd; ইউনিয়ন ভূমি অফিস and the AC Land (উপজেলা ভূমি অফিস); old records: DC অফিসের রেকর্ড রুম; map / survey: সেটেলমেন্ট অফিস. Helpline 16122.
- দলিল রেজিস্ট্রি, দলিলের নকল: সাব-রেজিস্ট্রি অফিস of the upazila where the land lies; old deeds: জেলা রেজিস্ট্রার. Before buying: খতিয়ান, নামজারি, খাজনার রসিদ, দাগ-নকশা, and a lawyer.
- বাড়ির প্ল্যান: Dhaka রাজউক, Chattogram CDA, Khulna KDA, Rajshahi RDA; elsewhere পৌরসভা / সিটি কর্পোরেশন / উপজেলা.
BUSINESS, TAX
- ট্রেড লাইসেন্স: সিটি কর্পোরেশনের আঞ্চলিক অফিস, পৌরসভা or ইউনিয়ন পরিষদ where the shop stands. Online seller without a shop: the home address, ask the office which kind.
- TIN and income tax return: etaxnbr.gov.bd / NBR (আগারগাঁও), his কর সার্কেল. VAT (BIN): vat.gov.bd.
- Company, partnership, name clearance: RJSC (roc.gov.bd). Trademark, patent, GI: DPDT (dpdt.gov.bd). BSTI mark for food, cosmetics, electric goods: BSTI. Import / export licence: CCI&E. Small industry: BSCIC. Foreign or big investment: BIDA.
- E-commerce registration (DBID): look up today's place and rule. Cheated as a buyer: ভোক্তা অধিকার 16121 or dncrp.gov.bd, with the receipt.
CAR AND ROAD: ড্রাইভিং লাইসেন্স, গাড়ির রেজিস্ট্রেশন, ফিটনেস, ট্যাক্স টোকেন = BRTA: bsp.brta.gov.bd, helpline 16107, a BRTA circle in each district. Train: railway helpline 131 and the railway's e-ticket site.
HELP AND MONEY FROM THE STATE
- বয়স্ক, বিধবা, প্রতিবন্ধী ভাতা, প্রতিবন্ধী কার্ড: উপজেলা / শহর সমাজসেবা অফিস. Cards for cheap goods (TCB) and food: কাউন্সিলর / চেয়ারম্যান.
- যুব প্রশিক্ষণ, ঋণ: যুব উন্নয়ন অধিদপ্তর. Women: মহিলা বিষয়ক অফিস. কৃষি: উপজেলা কৃষি অফিস, in the union the উপ-সহকারী কৃষি কর্মকর্তা; গরু-ছাগল: প্রাণিসম্পদ অফিস; মাছ: মৎস্য অফিস.
- Free lawyer: জেলা লিগ্যাল এইড অফিস in the district court, 16430. Corruption / bribe: দুদক 106. A service refused: the complaint site GRS (grs.gov.bd) or 333.
WORK AND STUDY: sending a worker abroad = BMET and the DEMO office of the district (see the world file). Jobs of the state: the office's own website and Teletalk's form site; money is never given to anybody for a job. School board matters (name, age, certificate): the শিক্ষা বোর্ড of his region; college / honours: জাতীয় বিশ্ববিদ্যালয়, গাজীপুর; diploma: কারিগরি শিক্ষা বোর্ড, আগারগাঁও.
HEALTH: nearest = উপজেলা স্বাস্থ্য কমপ্লেক্স or জেলা সদর হাসপাতাল; doctor by phone day and night 16263. Dhaka, state hospitals by illness: everything and accidents = ঢাকা মেডিকেল; heart = হৃদরোগ ইনস্টিটিউট; bones = পঙ্গু হাসপাতাল (নিটোর); kidney = কিডনি ইনস্টিটিউট (NIKDU); brain = নিউরোসায়েন্সেস; eyes = চক্ষুবিজ্ঞান ইনস্টিটিউট; mind = মানসিক স্বাস্থ্য ইনস্টিটিউট (these six stand around শেরেবাংলা নগর / আগারগাঁও); cancer = ক্যান্সার ইনস্টিটিউট and chest = বক্ষব্যাধি, dog bite / infection = সংক্রামক ব্যাধি হাসপাতাল, diarrhoea = icddr,b (these four in মহাখালী); burns = বার্ন ইনস্টিটিউট, চানখাঁরপুল.
HELPLINES: 999 police, fire, ambulance · 333 any government information or complaint · 109 violence against women and children · 1098 a child in trouble · 16263 health · 105 NID · 16445 passport · 16122 land · 16121 consumer · 106 corruption · 16430 free law help · 1090 storm and weather warning · 131 railway · 16135 workers abroad and their families · 16107 BRTA. Lines are often busy: give the office too.`;
