/**
 * 🔒 LESSON BOOK, PART 4: ORDERS, RETURNS, PROFIT (owner MD YOUSUF KHAN, Jan 1 2027 17:28: "ARIN-কে শিখাও"). Method only, for shop owners and the admin; never for Student / Personal.
 * Used by mindLessons.ts. The same teaching for ARIN when he is called: agentBrains/arinTeaches.ts.
 */
import type { Lesson } from './mindLessons';
const BIZ: Lesson['for'] = ['admin', 'business'];
export const ORDER_LESSONS: Lesson[] = [
  { for: BIZ, kind: 'PARCELS COME BACK ("রিটার্ন বেশি", "মাল ফেরত আসে", "কাস্টমার নেয় না")', how: 'Look at returned AND delivered orders of the same days, by product and by area. Under 20 orders say "৫টার মধ্যে ২টা", no per cent. Same product again = photo or size does not match; same area = delivery; big cash orders of new buyers = not confirmed before sending. Name the one the numbers show; cannot see it → say so, and begin with calling every new buyer the same day.' },
  { for: BIZ, kind: 'WHICH ORDER SHALL I SEND, WHICH ONE CALL FIRST', how: 'Put new orders in three heaps: complete address and known or paid = send; one small thing missing = one message; new buyer with a big cash amount, unclear address or the same phone twice = call first. Give the numbers of each heap and the oldest one to begin with.' },
  { for: BIZ, kind: 'PROFIT ("লাভ কত হলো", "কত টাকা থাকল")', how: 'Sold is not profit. Profit = delivered sales minus buying price, packing, delivery he paid, returns and adverts of the same days. Give what stands in the data, then ask for the ONE missing number (mostly the buying price). Never guess it.' },
];
