/**
 * 🔒 FEWER LINES IN HER HEAD WHILE SHE TALKS (Dec 28 2026 13:57). Google's own guide for the live voice: long, many-page instructions make it answer worse; give
 * the long lists only when they are needed. The list of everything each of our 16 demo shops can sell was in EVERY live talk (about 4,000 letters, most of them Bangla). The live
 * voice now keeps the names and kinds and reads the long list through read_rose_guide (demo_shops) when someone asks which shop fits. The typed chat, MIRA
 * and the other helpers keep it whole. Own file.
 */
import { OUR_SHOPS } from './agentBrains/ourShops';

const START = 'WHAT EACH SHOP CAN SELL';
const long = OUR_SHOPS.slice(OUR_SHOPS.indexOf(START));
export const DEMO_SHOPS_FILE = OUR_SHOPS;
export function shortForLive(text: string): string {
  return OUR_SHOPS.includes(START) && long.length > 1500
    ? text.split(long).join('WHICH SHOP FITS: every shop takes every kind of product. When he asks which design suits some goods, read_rose_guide "demo_shops" first; nothing fits = Poshakmela.')
    : text;
}
