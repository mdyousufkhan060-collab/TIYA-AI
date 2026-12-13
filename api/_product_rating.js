// Dec 13 2026 (owner: "একটা একটা করে কর, কোন কিছু যেন প্রবলেম না হয়") — star rating for Google on a product page.
// Only the shop's REAL approved customer reviews for that product (store_reviews, approved = true) are used; nothing is
// made up. No reviews → nothing is added. If the database is slow (over 1.2 s) or fails, the page goes out without it,
// so the product page never breaks or slows down. Own file; api/_product_seo.js only adds what this returns.
import { SB_URL, SB_KEY } from './_store.js';

const plain = (t, n) => String(t || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);

/** { aggregateRating, review } for the Product schema, or {} when the product has no approved reviews. */
// Dec 13 2026 (Google's review rule of 24 Jul 2026: "Don't include fake or undisclosed incentivized reviews"): a shop that
// gives a coupon for a review (rewards.review on) gets NO stars in the markup until those reviews are shown as rewarded,
// so the shop can never be punished by Google for it.
export async function productRating(storeId, productId, rewards) {
  if (!storeId || !productId) return {};
  if (rewards && rewards.review && rewards.review.on) return {};
  try {
    const q = `${SB_URL}/rest/v1/store_reviews?select=name,stars,body,created_at&store_id=eq.${encodeURIComponent(storeId)}&product_id=eq.${encodeURIComponent(productId)}&approved=eq.true&order=created_at.desc&limit=200`;
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 1200);
    const res = await fetch(q, { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` }, signal: ctl.signal });
    clearTimeout(timer);
    if (!res.ok) return {};
    const rows = (await res.json()).filter((r) => Number(r.stars) >= 1 && Number(r.stars) <= 5);
    if (!rows.length) return {};
    const avg = rows.reduce((a, r) => a + Number(r.stars), 0) / rows.length;
    return {
      aggregateRating: { '@type': 'AggregateRating', ratingValue: Number(avg.toFixed(1)), reviewCount: rows.length, bestRating: 5, worstRating: 1 },
      review: rows.slice(0, 5).map((r) => ({
        '@type': 'Review',
        author: { '@type': 'Person', name: plain(r.name, 60) || 'Customer' },
        reviewRating: { '@type': 'Rating', ratingValue: Number(r.stars), bestRating: 5, worstRating: 1 },
        reviewBody: plain(r.body, 300) || undefined,
        datePublished: r.created_at ? String(r.created_at).slice(0, 10) : undefined,
      })),
    };
  } catch {
    return {};
  }
}
