// 🔒 Dec 14 2026 (owner: shared IYABD link still showed only the logo — "এটা ঠিক করো"): the shop link NAME PLATE is now
// also made on the SERVER for every published shop, so no one has to open the admin first. Same picture and same key
// as src/lib/shopNamePlate.ts (logo, name, ✓ Verified shop, tagline, categories · Cash on delivery, address; shop colour;
// 1200×630 JPEG), saved to store-media/<shop>/og-plate-<key>.jpg and stores.seo.og_plate / og_plate_key.
// A plate is made again only when its key changes. Cron key only. Own function.
import { createClient } from "npm:@supabase/supabase-js@2";
import { createCanvas, loadImage } from "https://deno.land/x/canvas@v1.4.2/mod.ts";

const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });
function hash(t: string): string { let h = 5381; for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
let fontsReady = false;

async function fonts(c: any) {
  if (fontsReady) return;
  const get = async (u: string) => new Uint8Array(await (await fetch(u)).arrayBuffer());
  c.loadFont(await get("https://raw.githubusercontent.com/google/fonts/main/ofl/poppins/Poppins-Bold.ttf"), { family: "PopB" });
  c.loadFont(await get("https://raw.githubusercontent.com/google/fonts/main/ofl/poppins/Poppins-SemiBold.ttf"), { family: "PopS" });
  fontsReady = true;
}

Deno.serve(async (req) => {
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data: ck } = await db.from("cron_keys").select("value").eq("name", "jobs").maybeSingle();
  if (!ck?.value || req.headers.get("x-cron-key") !== ck.value) return json({ ok: false, message: "not allowed" }, 401);
  const body = await req.json().catch(() => ({}));
  let q = db.from("stores").select("id,name,slug,tagline,logo_url,color,verified,custom_domain,domain_ready,seo,banners").eq("published", true).limit(200);
  if (body?.only) q = q.eq("slug", String(body.only));
  const { data: shops } = await q;
  const out: any[] = [];
  let made = 0;
  for (const s of shops || []) {
    if (made >= 15) break;
    try {
      const { data: cats } = await db.from("store_categories").select("name").eq("store_id", s.id).is("parent_id", null).order("sort").limit(3);
      const sells = (cats || []).map((c: any) => c.name).filter(Boolean).join(" · ");
      const host = s.custom_domain && s.domain_ready ? s.custom_domain : `${s.slug}.myrosebd.com`;
      const color = /^#[0-9a-f]{6}$/i.test(String(s.color || "")) ? String(s.color) : "#0f172a";
      // 🔒 Dec 14 2026 20:36 (owner: "প্রথম যে ব্যানারটা আপলোড দিবো ওই ব্যানারটাই যাবে"): the shop's FIRST banner is the
      // shared-link picture (made a 1200×630 PNG so WhatsApp shows it); no banner → the name plate below.
      const banner = String(((s.banners || []).find((b: any) => b && /^https?:\/\//.test(String(b.img || ""))) || {}).img || "");
      const key = banner ? hash([banner, "b3"].join("|")) : hash([s.name, s.tagline, s.logo_url, color, s.verified ? 1 : 0, sells, host, "v1"].join("|"));
      const seo = (s.seo || {}) as Record<string, unknown>;
      if (seo.og_plate && seo.og_plate_key === key && !body?.force) continue;
      made++;
      const c = createCanvas(1200, 630);
      await fonts(c);
      const x = c.getContext("2d");
      let bannerOk = false, logoOk = false, bi: any = null;
      if (banner) {
        try {
          bi = await loadImage(banner);
          const k = Math.max(1200 / bi.width(), 630 / bi.height()); const w = bi.width() * k, h = bi.height() * k;
          x.drawImage(bi, (1200 - w) / 2, (630 - h) / 2, w, h);
          // whole banner must show (no cut words): dim the filled back, then draw the full banner fitted on top
          x.fillStyle = "rgba(0,0,0,0.72)"; x.fillRect(0, 0, 1200, 630);
          const f = Math.min(1200 / bi.width(), 630 / bi.height()); const fw = bi.width() * f, fh = bi.height() * f;
          x.drawImage(bi, (1200 - fw) / 2, (630 - fh) / 2, fw, fh); bannerOk = true;
        } catch { /* name plate below */ }
      }
      if (!bannerOk) {
      const g = x.createLinearGradient(0, 0, 1200, 630); g.addColorStop(0, color); g.addColorStop(1, "#0b0b10");
      x.fillStyle = g; x.fillRect(0, 0, 1200, 630);
      x.fillStyle = "rgba(255,255,255,0.06)"; x.beginPath(); x.arc(1080, 80, 260, 0, Math.PI * 2); x.fill();
      const L = 190, lx = 90, ly = 150, r = 36;
      x.fillStyle = "#ffffff"; x.beginPath();
      x.moveTo(lx + r, ly); x.arcTo(lx + L, ly, lx + L, ly + L, r); x.arcTo(lx + L, ly + L, lx, ly + L, r); x.arcTo(lx, ly + L, lx, ly, r); x.arcTo(lx, ly, lx + L, ly, r); x.closePath(); x.fill();
      if (s.logo_url) {
        try {
          const im = await loadImage(String(s.logo_url));
          const k = Math.min((L - 30) / im.width(), (L - 30) / im.height()); const w = im.width() * k, h = im.height() * k;
          x.drawImage(im, lx + (L - w) / 2, ly + (L - h) / 2, w, h); logoOk = true;
        } catch { /* initials below */ }
      }
      if (!logoOk) { x.fillStyle = color; x.font = "84px PopB"; x.textAlign = "center"; x.fillText(String(s.name).slice(0, 2).toUpperCase(), lx + L / 2, ly + L / 2 + 30); x.textAlign = "left"; }
      const tx = lx + L + 50, tw = 1200 - tx - 70;
      const fit = (t: string, max: number, size: number, fam: string) => { let z = size; do { x.font = `${z}px ${fam}`; if (x.measureText(t).width <= max) break; z -= 4; } while (z > 28); return z; };
      x.fillStyle = "#ffffff"; fit(String(s.name), tw, 92, "PopB"); x.fillText(String(s.name), tx, ly + 80);
      let y = ly + 120;
      if (s.verified) {
        x.font = "30px PopS"; const t = "Verified shop", w = x.measureText(t).width + 36;
        x.fillStyle = "#16a34a"; x.fillRect(tx, y - 4, w, 46); x.fillStyle = "#fff"; x.fillText(t, tx + 18, y + 30); y += 70;
      } else y += 20;
      if (s.tagline) { x.fillStyle = "rgba(255,255,255,0.85)"; fit(String(s.tagline), tw, 40, "PopS"); x.fillText(String(s.tagline), tx, y + 22); }
      x.fillStyle = "rgba(255,255,255,0.75)"; const line = `${sells ? sells + " · " : ""}Cash on delivery`; fit(line, 760, 32, "PopS"); x.fillText(line, 90, 545);
      x.fillStyle = "#ffffff"; fit(host, 360, 32, "PopB"); const hw = x.measureText(host).width; x.fillText(host, 1130 - hw, 545);
      }
      // JPEG first (small, WhatsApp-safe); this canvas build may give an empty JPEG → PNG then. Never save an empty file.
      let bytes: Uint8Array = new Uint8Array(0), type = "image/jpeg", ext = "jpg";
      try { bytes = c.toBuffer("image/jpeg"); } catch { bytes = new Uint8Array(0); }
      if (!bytes || bytes.length < 5000) { bytes = c.toBuffer("image/png"); type = "image/png"; ext = "png"; }
      // WhatsApp shows NO picture when it is over ~300 KB (then the old one stays) → draw the banner smaller until it fits
      if (bannerOk && type === "image/png" && bytes.length > 280000) {
        for (const [W, H] of [[800, 420], [640, 336], [520, 273]]) {
          const c2 = createCanvas(W, H); const x2 = c2.getContext("2d");
          const k2 = Math.max(W / bi.width(), H / bi.height()); const w2 = bi.width() * k2, h2 = bi.height() * k2;
          x2.drawImage(bi, (W - w2) / 2, (H - h2) / 2, w2, h2);
          x2.fillStyle = "rgba(0,0,0,0.72)"; x2.fillRect(0, 0, W, H);
          const f2 = Math.min(W / bi.width(), H / bi.height()); const fw2 = bi.width() * f2, fh2 = bi.height() * f2;
          x2.drawImage(bi, (W - fw2) / 2, (H - fh2) / 2, fw2, fh2); bytes = c2.toBuffer("image/png");
          if (bytes.length <= 280000) break;
        }
      }
      if (body?.probe) { out.push({ slug: s.slug, type, size: bytes.length }); continue; }
      if (!bytes || bytes.length < 5000) { out.push({ slug: s.slug, error: "empty picture" }); continue; }
      const path = `${s.id}/og-plate-${key}.${ext}`;
      const up = await db.storage.from("store-media").upload(path, bytes, { contentType: type, upsert: true, cacheControl: "31536000" });
      if (up.error) { out.push({ slug: s.slug, error: up.error.message }); continue; }
      const url = db.storage.from("store-media").getPublicUrl(path).data.publicUrl;
      await db.from("stores").update({ seo: { ...seo, og_plate: url, og_plate_key: key } }).eq("id", s.id);
      out.push({ slug: s.slug, url, banner: bannerOk, logo: logoOk });
    } catch (e) { out.push({ slug: s.slug, error: String((e as Error).message).slice(0, 160) }); }
  }
  return json({ ok: true, made: out });
});
