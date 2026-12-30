// 🔒 Dec 30 2026 19:51 (owner: "সবকিছু সেট করার পরও তথ্যগুলো মেটা পাচ্ছে না, তখন … বলতে পারবে যে এই কাজটা আরো করতে হবে, আমি করে দিব কিনা"). DOES THE SHOP'S NEWS REALLY REACH META? The shop's own
// counts (visits, orders, last sends) are laid beside what Meta says it has got. Plain comparing, nothing guessed: every trouble says what is seen, who can clear it and where. arin = he can do it after a yes. Own file.
export type Signal = { pixel: string; connected: boolean; account_pixels: Array<{ id: string; name: string }>; in_account: boolean | null; readable: boolean; unavailable: boolean; last_fired: number | null; got: Record<string, number>;
  last_view: number | null; views_since: number; views7: number; products7: number; orders7: number; server: boolean; token: boolean; token_ok: boolean | null; send_error: string; tiktok_error: string; terms: string; now: number };
export type Trouble = { code: string; who: "arin" | "owner" | "us"; say: string; todo: string; fix?: "server_on" | "set_pixel"; pixel?: string; small?: boolean };
const bn = (n: number) => Math.round(n).toLocaleString("en-US").replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);
const EM = (px: string) => `https://business.facebook.com/events_manager2/list/pixel/${px}`; // the address Meta itself gives in its checks
const PLACE = "দোকানের admin › TRACKING & PIXELS";
export function signalTroubles(x: Signal): Trouble[] {
  const out: Trouble[] = [];
  if (!x.pixel) {
    const one = x.account_pixels.length === 1 ? x.account_pixels[0] : null;
    out.push(one ? { code: "no_pixel", who: "arin", say: `দোকানে Pixel বসানো নেই, তাই Meta কিছুই পাচ্ছে না। আপনার অ্যাড অ্যাকাউন্টে একটা Pixel আছে: “${one.name}”।`, todo: "ওটা দোকানে বসিয়ে দেব?", fix: "set_pixel", pixel: one.id }
      : { code: "no_pixel", who: "owner", say: "দোকানে Pixel বসানো নেই, তাই Meta কিছুই পাচ্ছে না।", todo: x.account_pixels.length > 1 ? `আপনার অ্যাকাউন্টে ${bn(x.account_pixels.length)}টা Pixel আছে। এই দোকানেরটা বেছে তার নম্বর ${PLACE}-এ বসান।` : `এখানে যান: https://business.facebook.com/events_manager2 › Connect data › Web থেকে একটা Pixel বানিয়ে তার নম্বর ${PLACE}-এ বসান।` });
    return out;
  }
  if (x.unavailable) { out.push({ code: "pixel_off", who: "owner", say: "Meta এই Pixel-টা বন্ধ করে রেখেছে।", todo: `এখানে খুলে Meta-র লেখাটা দেখুন, বা নতুন Pixel বসান: ${EM(x.pixel)}/overview` }); return out; }
  if (x.in_account === false) out.push({ code: "not_in_account", who: "owner", say: "দোকানে যে Pixel নম্বর আছে, সেটা আপনার যুক্ত করা অ্যাড অ্যাকাউন্টে নেই। তাই অ্যাড এই দোকানের কেনাকাটা থেকে শিখতে পারে না।", todo: `নম্বরটা মিলিয়ে দেখুন (${PLACE})। নম্বর ঠিক থাকলে https://business.facebook.com/settings/pixels › আপনার Pixel › Connected assets-এ অ্যাড অ্যাকাউন্টটা যোগ করুন।` });
  const dead = /access token|OAuthException.{0,40}190|\b190\b/i.test(x.send_error);
  if (x.token && (x.token_ok === false || dead)) out.push({ code: "token_bad", who: "owner", say: "Meta টোকেনটা আর কাজ করছে না, বা এই Pixel-এর না। তাই সার্ভার থেকে অর্ডারের খবর যাচ্ছে না।", todo: `${EM(x.pixel)}/settings › Conversions API › Generate access token থেকে নতুন টোকেন নিয়ে ${PLACE}-এ বসান। টোকেন কাউকে পাঠাবেন না।` });
  if (!x.server) out.push({ code: "server_off", who: "arin", say: "দোকানের Server-side tracking বন্ধ করা আছে। যার ফোনে অ্যাড আটকানোর অ্যাপ আছে, তার অর্ডার Meta জানতে পারে না।", todo: "চালু করে দেব?", fix: "server_on" });
  if (!x.token) out.push({ code: "no_token", who: "owner", small: x.orders7 === 0, say: "Meta টোকেন বসানো নেই, তাই অর্ডারের খবর শুধু কাস্টমারের ফোন থেকে যায়, কিছু হারিয়ে যেতে পারে।", todo: `${EM(x.pixel)}/settings › Conversions API › Generate access token থেকে টোকেন নিয়ে ${PLACE}-এ বসান। টোকেন কাউকে পাঠাবেন না।` });
  if (x.readable) {
    const late = x.last_fired === null ? Infinity : (x.last_view || 0) - x.last_fired;
    if (x.last_view && late > 24 * 36e5 && x.views_since >= 8) out.push({ code: "silent", who: "owner", say: `${x.last_fired === null ? "Meta এই Pixel থেকে এখনো কোনো খবরই পায়নি" : "Meta শেষ খবর পাওয়ার পরেও"} দোকানে ${bn(x.views_since)} বার মানুষ এসেছে। মানে দোকান চলছে, কিন্তু Meta দেখছে না।`, todo: `আগে নম্বরটা মিলান (${PLACE})। ঠিক থাকলে ${EM(x.pixel)}/settings › Traffic permissions-এ আপনার ওয়েবসাইটের নাম আটকানো আছে কিনা দেখুন, থাকলে Allow করুন।` });
    else {
      if (x.products7 >= 15 && !x.got.ViewContent) out.push({ code: "no_products", who: "us", say: `সপ্তাহে ${bn(x.products7)} বার পণ্য দেখা হয়েছে, কিন্তু Meta একটাও পায়নি।`, todo: "এটা আমাদের দিকের কাজ, MY ROSE BD টিমকে জানিয়েছি।" });
      if (x.orders7 >= 1 && !x.got.Purchase && x.server && !(x.token && x.token_ok === false)) out.push({ code: "no_orders", who: "us", say: `সপ্তাহে ${bn(x.orders7)}টা অর্ডার এসেছে, কিন্তু Meta একটাও পায়নি।${x.send_error ? ` Meta-র উত্তর: ${x.send_error}` : ""}`, todo: "এটা আমাদের দিকের কাজ, MY ROSE BD টিমকে জানিয়েছি।" });
    }
  }
  else if (x.send_error && !dead && x.token_ok !== false) out.push({ code: "send_fail", who: "us", say: `শেষ অর্ডারগুলোর খবর Meta নেয়নি। Meta-র উত্তর: ${x.send_error}`, todo: "এটা আমাদের দিকের কাজ, MY ROSE BD টিমকে জানিয়েছি।" });
  if (x.terms) out.push({ code: "terms", who: "owner", say: "Meta-র একটা শর্তে আপনার রাজি হওয়া বাকি, তাই মানুষের তালিকা বানানো যাচ্ছে না।", todo: `পড়ে রাজি থাকলে Accept চাপুন: ${x.terms}` });
  if (x.tiktok_error) out.push({ code: "tiktok", who: "us", small: true, say: `TikTok অর্ডারের খবর নিচ্ছে না। TikTok-এর উত্তর: ${x.tiktok_error}`, todo: "এটা আমরা দেখছি।" });
  return out;
}
/** one short true line about how it goes */
export function signalLine(x: Signal): string {
  if (x.pixel && !x.readable) return x.connected ? "" : `৭ দিনে দোকানে হয়েছে: পাতা দেখা ${bn(x.views7)}, পণ্য দেখা ${bn(x.products7)}, অর্ডার ${bn(x.orders7)}। Meta কতটা পেয়েছে সেটা দেখতে CONNECT ADS লাগবে।`;
  if (!x.pixel) return "";
  const g = x.got, ago = x.last_fired ? Math.max(0, Math.round((x.now - x.last_fired) / 36e5)) : null;
  return `Meta শেষ খবর পেয়েছে ${ago === null ? "কখনো না" : ago < 1 ? "এক ঘণ্টার ভেতরে" : ago < 48 ? `${bn(ago)} ঘণ্টা আগে` : `${bn(ago / 24)} দিন আগে`}। ৭ দিনে Meta পেয়েছে: পাতা দেখা ${bn(g.PageView || 0)}, পণ্য দেখা ${bn(g.ViewContent || 0)}, কার্ট ${bn(g.AddToCart || 0)}, অর্ডার ${bn(g.Purchase || 0)}, নিশ্চিত ${bn(g.ConfirmedPurchase || 0)}, ডেলিভারি ${bn(g.DeliveredPurchase || 0)}, বাতিল বা ফেরত ${bn((g.CancelledOrder || 0) + (g.ReturnedOrder || 0))}। দোকানে হয়েছে: পাতা দেখা ${bn(x.views7)}, পণ্য দেখা ${bn(x.products7)}, অর্ডার ${bn(x.orders7)}।`;
}
