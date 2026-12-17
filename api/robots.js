// Dec 6 2026 (owner: shops must reach Google, also for buyers abroad, LOCKED): robots.txt for a shop's own address
// (shop.myrosebd.com or the shop's own domain). It points Google to THAT address's sitemap; the ROSE site keeps public/robots.txt.
import { whichShop } from './_store.js';

export default async function handler(req, res) {
  const w = whichShop(req);
  const host = String(w.host || 'www.myrosebd.com').replace(/[^a-z0-9.-]/g, '');
  // 🔒 Dec 17 2026 (owner: unlock Googlebot and the AI chatbots by name too, so every shop can be found and quoted)
  const BOTS = ["Googlebot", "Googlebot-Image", "Bingbot", "GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-User", "Claude-SearchBot", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot", "Applebot-Extended", "Amazonbot", "DuckAssistBot", "meta-externalagent", "CCBot"];
  const body = ['User-agent: *', 'Allow: /', 'Disallow: /admin', '', ...BOTS.map((b) => 'User-agent: ' + b), 'Allow: /', 'Disallow: /admin', '', `Sitemap: https://${host}/store-sitemap.xml`, ''].join('\n');
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  res.statusCode = 200;
  res.end(body);
}
