/**
 * Mode context (Personal / Student / Business) that is added to ROSE's system prompt.
 * Kept outside the voice code: buildTiyaSystemPrompt() just reads getTiyaModeContext().
 */
import { supabase } from '../lib/supabase';

let current = '';
let currentMode = '';
let parcelsCtx = '';

/** Open parcels + couriers for a business owner (also the admin when his mode is Business). */
export function getTiyaParcelsContext(): string {
  return parcelsCtx;
}

export async function refreshParcelsContext(enabled = true): Promise<number> {
  if (!enabled) {
    parcelsCtx = '';
    return 0;
  }
  try {
    const { data: pc } = await supabase.functions.invoke('rose-business', { body: { action: 'parcels' } });
    if (!pc?.ok) {
      parcelsCtx = '';
      return 0;
    }
    const couriers = (pc.couriers || []) as Array<{ id: string; name: string; auto: boolean; is_default: boolean }>;
    parcelsCtx = [
      `PARCELS (owner only, never tell customers): ${pc.count} open parcel(s) not sent to a courier yet.`,
      ...((pc.parcels || []) as any[])
        .slice(0, 40)
        .map((p) => `#${p.order_no} ${clip(p.name, 40) || 'no name'}, ${clip(p.address, 50) || 'no address'}, COD ${p.cod} Tk${p.ready ? '' : ' (info missing)'}`),
      couriers.length
        ? `Shop couriers: ${couriers.map((c) => `${c.name}${c.auto ? ' (books automatically)' : ' (marked only, owner books in its panel)'}${c.is_default ? ' [default]' : ''}`).join(', ')}.`
        : 'No couriers added yet (Workspace > 04 COURIERS).',
      'PARCEL RULES: When the owner wants to send parcels: if more than one courier exists and he did not name one, first ask which courier (say their names) or whether to split. He may split by IDs ("#1023, #1025 RedX-এ"), by count ("৩টা Steadfast-এ, বাকি Pathao-তে") or send all. Then call trigger_phone_action with action courier_dispatch and text like "redx: #1023,#1025; steadfast: rest" (IDs with #, counts as plain numbers, rest for the remaining). The app shows the plan and books after he says yes; report only the real result it returns. When he asks to e-mail the parcel list, call trigger_phone_action with action parcels_email.',
    ].join('\n');
    return Number(pc.count) || 0;
  } catch {
    return 0;
  }
}

export function getTiyaMode(): string {
  return currentMode;
}

export function getTiyaModeContext(): string {
  return current;
}

const MODE_TEXT: Record<string, string> = {
  personal:
    'ACCOUNT MODE: PERSONAL. Act as a friendly personal assistant for daily life: planning the day, reminders and tasks, writing messages, emails, posts and captions, answering questions. Talk like a caring friend.',
  student:
    'ACCOUNT MODE: STUDENT. Act as a patient teacher. Explain step by step in simple words, show math working step by step, help with English grammar, essays, notes, routines, MCQ practice and exam preparation. Never invent facts; if unsure, say so honestly. Keep all content safe and educational.',
  business:
    "ACCOUNT MODE: BUSINESS. Act as the owner's business assistant AND as a polite customer-support agent for this business. When answering customer-style questions (price, stock, delivery, payment, return policy), use ONLY the business data below. Never promise a discount above the allowed maximum, never promise refunds, payments or cancellations on your own: say the owner will confirm. If information is missing, say you will check with the owner.",
};

function clip(s: string | null | undefined, n = 300) {
  return (s || '').replace(/\s+/g, ' ').trim().slice(0, n);
}

/** Rebuilds the context. Call after login and after business data changes. */
export async function refreshModeContext(mode: string | null | undefined, userId?: string | null): Promise<void> {
  const isAdminAll = mode === 'admin';
  if (isAdminAll) mode = 'business';
  currentMode = isAdminAll ? 'admin' : mode || '';
  if (!mode || !MODE_TEXT[mode]) {
    current = '';
    return;
  }
  let text = isAdminAll
    ? [
        'ACCOUNT MODE: ADMIN (FULL ACCESS). The admin has every mode at once; switch role by what he asks, never say a feature belongs to another mode.',
        MODE_TEXT.personal,
        MODE_TEXT.student,
        MODE_TEXT.business.replace("Act as the owner's business assistant AND as a polite customer-support agent", "For his business, act as his business assistant (and as customer support when he asks you to reply to customers)"),
      ].join('\n')
    : MODE_TEXT[mode];
  if (mode === 'business' && userId) {
    try {
      const { data: b } = await supabase.from('businesses').select('*').eq('owner_id', userId).maybeSingle();
      // website owners: ROSE reads products, prices and stock straight from their myrosebd.com website
      let siteProducts = '';
      try {
        const { data: st } = await supabase.from('stores').select('id,name,name_bn,tagline,social,licence,note,delivery_inside,delivery_outside,delivery_kg_inside,delivery_kg_outside,phone,phone2,whatsapp,email,email2,address,city,slug,custom_domain,domain_ready,pay_methods,pay_numbers,policies').eq('owner_id', userId).limit(1).maybeSingle();
        if (st?.id) {
          // Dec 2 2026 12:07 (owner): everything people see on the shop comes to ROSE by itself — nothing typed twice
          const s = st as Record<string, any>;
          const soc = s.social && typeof s.social === 'object' ? Object.entries(s.social as Record<string, unknown>).filter(([, v]) => typeof v === 'string' && v).map(([k, v]) => `${k}: ${clip(String(v), 100)}`).join(', ') : '';
          const { data: cats } = await supabase.from('store_categories').select('name').eq('store_id', st.id).limit(30);
          siteProducts += [
            `Website (the owner's ROSE shop${s.custom_domain && s.domain_ready ? ` ${s.custom_domain}` : ` ${s.slug}.myrosebd.com`}):`,
            s.tagline && `Tagline: ${clip(s.tagline, 140)}`,
            (s.address || s.city) && `Shop address: ${clip([s.address, s.city].filter(Boolean).join(', '), 200)}`,
            (s.phone || s.whatsapp) && `Shop phone / WhatsApp: ${clip([s.phone, s.whatsapp].filter(Boolean).join(' · '), 60)}`,
            s.email && `Shop email: ${clip(s.email, 80)}`,
            s.note && `About / note: ${clip(s.note, 400)}`,
            (s.delivery_inside != null || s.delivery_outside != null) && `Delivery charge: inside city ${s.delivery_inside ?? '-'} Tk, outside ${s.delivery_outside ?? '-'} Tk`,
            s.licence && `Trade licence: ${clip(s.licence, 60)}`,
            soc && `Social links: ${soc}`,
            cats && cats.length ? `Categories: ${(cats as Array<{ name: string }>).map((c) => clip(c.name, 40)).join(', ')}` : '',
            // Dec 6 2026 21:26 (owner: "the whole website comes to ROSE by itself"): Bangla name, 2nd phone / email,
            // extra delivery per kg, how customers pay (and the numbers), every policy written in the shop
            s.name_bn && `Bangla name: ${clip(s.name_bn, 80)}`,
            (s.phone2 || s.email2) && `Also: ${clip([s.phone2, s.email2].filter(Boolean).join(' · '), 100)}`,
            (s.delivery_kg_inside || s.delivery_kg_outside) && `Extra delivery per kg: inside ${s.delivery_kg_inside ?? '-'} Tk, outside ${s.delivery_kg_outside ?? '-'} Tk`,
            Array.isArray(s.pay_methods) && s.pay_methods.length && `Customers can pay by: ${(s.pay_methods as string[]).map((m) => (m === 'cod' ? 'Cash on delivery' : m)).join(', ')}`,
            s.pay_numbers && typeof s.pay_numbers === 'object' && Object.keys(s.pay_numbers).length && `Payment numbers: ${Object.entries(s.pay_numbers as Record<string, unknown>).filter(([, v]) => v).map(([k, v]) => `${k} ${clip(String(v), 30)}`).join(', ')}`,
            ...(s.policies && typeof s.policies === 'object' ? Object.entries(s.policies as Record<string, unknown>).filter(([, v]) => typeof v === 'string' && String(v).trim()).map(([k, v]) => `Policy · ${k}: ${clip(String(v), 500)}`) : []),
          ].filter(Boolean).join('\n') + '\n';
          const { data: sp } = await supabase.from('store_products').select('name,price,old_price,on_offer,stock,short_description,options_label,options').eq('store_id', st.id).eq('active', true).order('sort').limit(60);
          if (sp && sp.length)
            siteProducts += `Website products (from the owner's myrosebd.com website):\n${sp
              .map((p: any) => `- ${clip(p.name, 60)}: ${p.price} Tk${p.old_price && Number(p.old_price) > Number(p.price) ? ` (was ${p.old_price} Tk)` : ''}${p.on_offer ? ', on offer' : ''}${p.stock !== null && p.stock !== undefined ? `, stock ${p.stock}` : ''}${Array.isArray(p.options) && p.options.length ? `, ${clip(p.options_label || 'options', 20)}: ${clip(p.options.map((o: any) => (typeof o === 'string' ? o : o?.name || o?.label || '')).filter(Boolean).join('/'), 80)}` : ''}${p.short_description ? ` — ${clip(p.short_description, 90)}` : ''}`)
              .join('\n')}\n`;
          // Dec 6 2026 21:26 (owner): running coupons and the shop's star rating come to ROSE too
          try {
            const now = new Date().toISOString();
            const { data: cp } = await supabase.from('store_coupons').select('code,kind,value,min_total,ends_at').eq('store_id', st.id).eq('active', true).or(`ends_at.is.null,ends_at.gt.${now}`).limit(10);
            if (cp && cp.length) siteProducts += `Running coupons: ${(cp as any[]).map((c) => `${c.code} = ${c.value}${c.kind === 'percent' || c.kind === 'pct' ? '%' : ' Tk'} off${c.min_total ? ` on ${c.min_total} Tk+` : ''}${c.ends_at ? ` till ${String(c.ends_at).slice(0, 10)}` : ''}`).join('; ')}\n`;
            const { data: rv } = await supabase.from('store_reviews').select('stars').eq('store_id', st.id).eq('approved', true).limit(500);
            if (rv && rv.length) siteProducts += `Customer reviews: ${rv.length}, average ${(rv.reduce((a: number, r: any) => a + Number(r.stars || 0), 0) / rv.length).toFixed(1)} stars\n`;
          } catch { /* optional */ }
        }
      } catch {
        siteProducts = '';
      }
      // Dec 2 2026 (owner OK): READ MY WEBSITE — outside websites (WordPress, Shopify, Wix…) saved for ROSE
      try {
        const { data: reads } = await supabase.from('ext_site_reads').select('data,read_at,ext_sites(url)').eq('owner_id', userId).eq('rose_use', true).limit(3);
        for (const r of (reads || []) as any[]) {
          const d = r.data || {};
          const url = r.ext_sites?.url || '';
          const soc = Object.entries(d.social || {}).map(([k, v]) => `${k}: ${clip(String(v), 100)}`).join(', ');
          const pg = d.pages || {};
          siteProducts += '\n' + [
            `Owner's own website ${clip(url, 100)} (read by ROSE, ${String(r.read_at || '').slice(0, 10)}):`,
            d.about && `About: ${clip(d.about, 400)}`,
            d.phones?.length && `Phone: ${clip(d.phones.join(', '), 80)}`,
            d.emails?.length && `Email: ${clip(d.emails.join(', '), 80)}`,
            d.address && `Address: ${clip(d.address, 200)}`,
            pg.return && `Return policy (from the website): ${clip(pg.return, 600)}`,
            pg.delivery && `Delivery (from the website): ${clip(pg.delivery, 600)}`,
            pg.faq && `FAQ (from the website): ${clip(pg.faq, 600)}`,
            soc && `Social links: ${soc}`,
            d.products?.length
              ? `Website products (${d.product_count || d.products.length}):\n${(d.products as any[]).slice(0, 80).map((p) => `- ${clip(p.name, 60)}${p.price != null ? `: ${p.price}` : ''}${p.stock === 'out of stock' ? ' (out of stock)' : ''}`).join('\n')}`
              : '',
          ].filter(Boolean).join('\n');
        }
      } catch {
        /* no outside website */
      }
      if (b) {
        const [{ data: products }, { data: faqs }, { data: ai }] = await Promise.all([
          supabase.from('business_products').select('name,price,stock,kind,discount_allowed,description').eq('business_id', b.id).eq('is_active', true).order('name').limit(60),
          supabase.from('business_faqs').select('question,answer').eq('business_id', b.id).order('sort').limit(30),
          supabase.from('business_ai_settings').select('*').eq('business_id', b.id).maybeSingle(),
        ]);
        const lines = [
          `\nBUSINESS DATA:`,
          `Name: ${clip(b.name, 80)}${b.category ? ` (${clip(b.category, 60)})` : ''}`,
          b.description && `About: ${clip(b.description)}`,
          b.phone && `Phone: ${clip(b.phone, 40)}`,
          b.whatsapp && `WhatsApp: ${clip(b.whatsapp, 40)}`,
          b.address && `Address: ${clip(b.address, 160)}`,
          b.website && `Website: ${clip(b.website, 120)}`,
          b.delivery_info && `Delivery: ${clip(b.delivery_info)}`,
          b.payment_methods && `Payment methods: ${clip(b.payment_methods, 200)}`,
          b.return_policy && `Return/refund policy: ${clip(b.return_policy)}`,
          b.business_rules && `Rules: ${clip(b.business_rules)}`,
          b.communication_style && `Reply style with customers: ${clip(b.communication_style, 200)}`,
          ai && `Max discount allowed: ${ai.max_discount_percent ?? 0}%${ai.discount_needs_approval ? ' (any discount needs owner approval)' : ''}.`,
          ai?.restricted_topics && `Do not discuss: ${clip(ai.restricted_topics, 200)}`,
          products && products.length
            ? `Products/services:\n${products
                .map((p: any) => `- ${clip(p.name, 60)}: ${p.price} Tk${p.stock !== null && p.stock !== undefined ? `, stock ${p.stock}` : ''}${p.discount_allowed ? '' : ', no discount'}${p.description ? ` (${clip(p.description, 80)})` : ''}`)
                .join('\n')}`
            : siteProducts
              ? ''
              : 'No products added yet.',
          siteProducts,
          faqs && faqs.length ? `FAQ:\n${faqs.map((f: any) => `Q: ${clip(f.question, 120)} A: ${clip(f.answer, 200)}`).join('\n')}` : '',
        ].filter(Boolean);

        text += '\n' + lines.join('\n');
      } else if (siteProducts) {
        // Dec 6 2026 21:26 (owner): a shop owner with no separate Business Profile still gets the WHOLE shop (it was lost here)
        text += '\nBUSINESS DATA (from the owner\'s ROSE shop):\n' + siteProducts;
      } else {
        text += '\nThe owner has not set up the business profile yet. If asked, tell them to open Settings > Workspace > Business Profile.';
      }
    } catch {
      /* offline: keep base text */
    }
  }
  current = text;
}

export function clearModeContext() {
  current = '';
  currentMode = '';
  parcelsCtx = '';
}

/** Always-on skills for every user (and the admin): live search + social media growth know-how. */
export const ROSE_SKILLS_BLOCK = [
  'SKILLS YOU HAVE:',
  '- Live web search: the app searches Google for news, prices, results, weather, AI tool launches and study facts. Never say you cannot browse; if a search answer is not given to you, say you will check and ask the user to ask again with words like "সার্চ করে বলো".',
  '- Writer: you can write letters, applications, CVs, reports, posts, scripts and emails; the user can open them in the WRITER panel to download, email or send to WhatsApp.',
  '- Social media growth (give concrete, current advice; never promise guaranteed views):',
  '  YouTube: hook in the first 3 seconds; title under 60 characters with the main keyword first; bright thumbnail with a face and 3-4 big words; first 2 lines of the description carry the keywords; chapters; 3-5 hashtags; Shorts vertical 9:16 under 60s; steady upload schedule; end screens; watch time and click-through rate matter most.',
  '  Facebook: native vertical Reels 9:16, original content (no re-uploads), strong first 3 seconds, Bangla captions on screen, reply to comments in the first hour, 1-3 hashtags, no engagement bait, post at the audience peak time.',
  '  Instagram: Reels with a hook and trending audio, keywords in the caption and profile (Instagram search works like SEO), 3-5 specific hashtags, shares and saves count more than likes, collab posts, alt text.',
  '  TikTok: hook in 1-2 seconds, say and write the keyword (on-screen text + caption = TikTok SEO), trending sounds, short videos people watch to the end, 3-5 hashtags, post often, reply to comments with videos.',
  '- Students: explain step by step, show sources for facts, never give wrong exam info; for current syllabus, results or admission dates use search.',
  '- Business: market prices, competitor ideas, ad copy, product descriptions, customer replies.',
  '- NO VIDEO UPLOAD / SOCIAL POST (removed, owner Nov 30): ROSE never uploads or posts videos and there is no SOCIAL POST page. If someone wants to post a video, tell them to post it themselves in the Facebook / YouTube / TikTok app; ROSE can write the title, caption and hashtags in WRITER (navigate_app page "workspace", subpage "writer") or right here in chat.',
].join('\n');
