/** 🔒 Dec 31 2026 16:11 (owner): the big pointing hand (public/demos/bighand.js) inside the shop admin, for a new shop: step 4 = name and number, step 5 = the first products. Loaded only when it is needed. Own file. */
type Hand = { key: string; step: number; title: string; words: string; skip?: string; voice?: number; onSkip?: () => void; target: () => Element | null };
type W = { __bigHand?: (o: Hand) => boolean; __bigHandOff?: () => void };
const w = () => window as unknown as W;
const seen = (k: string) => { try { return localStorage.getItem(k) === '1'; } catch { return true; } };
export function bigHandOff(): void { w().__bigHandOff?.(); }
/** a new shop without own products: first its name (when that box is there), then the photos */
export function pointNewShop(id: string): () => void {
  let stop = false, tm = 0;
  const go = () => {
    if (stop) return;
    const name = document.querySelector<HTMLElement>('[data-testid="first-shop-card"] input'), pics = () => document.querySelector('#first-products button');
    const kN = `rose_tip_name_${id}`, kP = `rose_tip_prod_${id}`;
    const products = () => { if (!stop && !seen(kP)) w().__bigHand?.({ key: kP, step: 5, title: 'পণ্যের ছবি দিন', words: 'এখানে চাপ দিয়ে গ্যালারি থেকে একটা বা অনেক ছবি বাছুন। তারপর প্রতিটার নাম আর দাম লিখুন।', target: pics }); };
    // Dec 31 2026 22:12: the new look has no words and no skip button: first the name, when that was pressed the photos
    if (name && !seen(kN)) w().__bigHand?.({ key: kN, step: 4, title: 'দোকানের নাম লিখুন', words: 'নাম আর WhatsApp নম্বর লিখে SAVE চাপুন।', skip: 'পরে লিখব', onSkip: products, target: () => name });
    else if (!name) products();
  };
  if (seen(`rose_tip_name_${id}`) && seen(`rose_tip_prod_${id}`)) return () => undefined;
  tm = window.setTimeout(() => {
    if (stop) return;
    if (w().__bigHand) return go();
    const s = document.createElement('script'); s.src = '/demos/bighand.js?v=2'; s.onload = go; document.head.appendChild(s);
  }, 900);
  return () => { stop = true; window.clearTimeout(tm); bigHandOff(); };
}
