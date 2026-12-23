// MY ROSE BD Editing — ready text designs ("name plates", lower thirds, offer tags, bubbles…), Bangla and English.
// A text item with `plate` gets a designed box drawn behind/around it; `sub` is a small second line.

export const TEXT_TEMPLATES = {
  'Name plate': [
    { n: 'Name · red bar', text: 'MD YOUSUF KHAN', sub: 'Founder · MY ROSE BD', plate: { type: 'lower', color: '#ffffff', accent: '#e11d48' }, color: '#111111', font: 'Poppins', weight: 800, x: 0.38, y: 0.82, size: 64 },
    { n: 'Name · dark', text: 'আপনার নাম', sub: 'পদবি · প্রতিষ্ঠান', plate: { type: 'lower', color: '#111111', accent: '#facc15' }, color: '#ffffff', font: 'Hind Siliguri', weight: 700, x: 0.38, y: 0.82, size: 70 },
    { n: 'Name · underline', text: 'Rahim Uddin', sub: 'Shop owner', plate: { type: 'underline', accent: '#e11d48' }, color: '#ffffff', font: 'Poppins', weight: 800, x: 0.5, y: 0.8, size: 80, shadow: true },
    { n: 'Name · outline', text: 'অতিথি', sub: 'বিশেষ সাক্ষাৎকার', plate: { type: 'outline', accent: '#ffffff' }, color: '#ffffff', font: 'Hind Siliguri', weight: 700, x: 0.5, y: 0.8, size: 80 },
  ],
  Offer: [
    { n: 'Sale tag', text: '৫০% ছাড়', sub: 'শুধু আজকে', plate: { type: 'tag', color: '#e11d48' }, color: '#ffffff', font: 'Hind Siliguri', weight: 800, x: 0.5, y: 0.2, size: 130 },
    { n: 'Price', text: '৪৯৯ টাকা', sub: 'আগের দাম ৯৯৯', plate: { type: 'box', color: '#facc15' }, color: '#111111', font: 'Hind Siliguri', weight: 800, x: 0.5, y: 0.8, size: 110 },
    { n: 'SALE', text: 'SALE', sub: 'UP TO 70% OFF', plate: { type: 'banner', color: '#111111', accent: '#e11d48' }, color: '#ffffff', font: 'Poppins', weight: 800, x: 0.5, y: 0.5, size: 150 },
    { n: 'New', text: 'নতুন কালেকশন', sub: 'অর্ডার করতে মেসেজ দিন', plate: { type: 'banner', color: '#e11d48', accent: '#ffffff' }, color: '#ffffff', font: 'Hind Siliguri', weight: 800, x: 0.5, y: 0.15, size: 96 },
    { n: 'Free delivery', text: 'ফ্রি ডেলিভারি', sub: 'সারা বাংলাদেশে', plate: { type: 'box', color: '#16a34a' }, color: '#ffffff', font: 'Hind Siliguri', weight: 800, x: 0.5, y: 0.85, size: 96 },
  ],
  Social: [
    { n: 'Subscribe', text: 'SUBSCRIBE', sub: '🔔 নতুন ভিডিও পেতে', plate: { type: 'box', color: '#ff0000' }, color: '#ffffff', font: 'Poppins', weight: 800, x: 0.5, y: 0.85, size: 90 },
    { n: 'Follow', text: 'ফলো করুন', sub: 'facebook.com/myrosebd.official', plate: { type: 'box', color: '#1877f2' }, color: '#ffffff', font: 'Hind Siliguri', weight: 800, x: 0.5, y: 0.85, size: 90 },
    { n: 'Comment', text: 'কমেন্টে জানান 👇', plate: { type: 'bubble', color: '#ffffff' }, color: '#111111', font: 'Hind Siliguri', weight: 700, x: 0.5, y: 0.7, size: 80 },
    { n: 'Like & share', text: 'লাইক ও শেয়ার করুন ❤️', plate: { type: 'bubble', color: '#e11d48' }, color: '#ffffff', font: 'Hind Siliguri', weight: 700, x: 0.5, y: 0.7, size: 80 },
  ],
  News: [
    { n: 'Breaking', text: 'আজকের খবর এখানে লিখুন', sub: 'ব্রেকিং', plate: { type: 'news', color: '#ffffff', accent: '#e11d48' }, color: '#111111', font: 'Hind Siliguri', weight: 700, x: 0.5, y: 0.88, size: 64 },
    { n: 'Info bar', text: 'Important update', sub: 'INFO', plate: { type: 'news', color: '#111111', accent: '#facc15' }, color: '#ffffff', font: 'Poppins', weight: 700, x: 0.5, y: 0.88, size: 60 },
    { n: 'Location', text: '📍 ঢাকা, বাংলাদেশ', plate: { type: 'box', color: 'rgba(0,0,0,.65)' }, color: '#ffffff', font: 'Hind Siliguri', weight: 600, x: 0.3, y: 0.1, size: 56 },
    { n: 'Phone', text: '📞 ০১৭XX-XXXXXX', sub: 'অর্ডার করতে কল করুন', plate: { type: 'lower', color: '#ffffff', accent: '#16a34a' }, color: '#111111', font: 'Hind Siliguri', weight: 800, x: 0.4, y: 0.85, size: 64 },
  ],
  Islamic: [
    { n: 'Quote', text: 'নিশ্চয়ই কষ্টের সাথে স্বস্তি আছে', sub: 'সূরা আল-ইনশিরাহ ৯৪:৬', plate: { type: 'underline', accent: '#facc15' }, color: '#ffffff', font: 'Noto Serif Bengali', weight: 700, x: 0.5, y: 0.5, size: 76, shadow: true },
    { n: 'Jumma', text: 'জুম্মা মোবারক', sub: '🕌', plate: { type: 'outline', accent: '#facc15' }, color: '#facc15', font: 'Hind Siliguri', weight: 800, x: 0.5, y: 0.5, size: 110 },
    { n: 'Bismillah', text: 'বিসমিল্লাহির রাহমানির রাহিম', plate: { type: 'banner', color: 'rgba(0,0,0,.55)', accent: '#facc15' }, color: '#ffffff', font: 'Noto Serif Bengali', weight: 700, x: 0.5, y: 0.15, size: 70 },
  ],
  Title: [
    { n: 'Big title', text: 'TOP 5', sub: 'TIPS FOR YOUR SHOP', plate: { type: 'none' }, color: '#ffffff', stroke: '#e11d48', strokeW: 0.06, font: 'Poppins', weight: 800, x: 0.5, y: 0.3, size: 170, shadow: true },
    { n: 'Chapter', text: 'পর্ব ১', sub: 'দাদার খাতা', plate: { type: 'box', color: '#111111' }, color: '#ffffff', font: 'Hind Siliguri', weight: 800, x: 0.5, y: 0.5, size: 120 },
    { n: 'Thanks', text: 'ধন্যবাদ', sub: 'দেখার জন্য', plate: { type: 'none' }, color: '#facc15', stroke: '#000000', strokeW: 0.1, font: 'Hind Siliguri', weight: 800, x: 0.5, y: 0.5, size: 150, shadow: true },
  ],
};

const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };

// draws the plate centred at (0,0) around a text block of size bw×bh (px = font size). Returns extra height used by `sub`.
export function drawPlate(ctx, it, bw, bh, px, W) {
  const p = it.plate || {}; const t = p.type || 'none';
  const subPx = px * 0.42;
  const pad = px * 0.4;
  const subW = it.sub ? measureSub(ctx, it, subPx) : 0;
  const w = Math.max(bw, subW) + pad * 2, h = bh + (it.sub ? subPx * 1.5 : 0) + pad * 1.1;
  const x = -w / 2, y = -bh / 2 - pad * 0.55;
  ctx.save();
  switch (t) {
    case 'box': ctx.fillStyle = p.color || '#e11d48'; ctx.fillRect(x, y, w, h); break;
    case 'lower':
      ctx.fillStyle = p.color || '#fff'; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = p.accent || '#e11d48'; ctx.fillRect(x - px * 0.22, y, px * 0.22, h); break;
    case 'banner': {
      ctx.fillStyle = p.color || '#111'; ctx.fillRect(-W / 2 - 2, y, W + 4, h);
      ctx.fillStyle = p.accent || '#e11d48'; ctx.fillRect(-W / 2, y, W, px * 0.07); ctx.fillRect(-W / 2, y + h - px * 0.07, W, px * 0.07); break;
    }
    case 'tag': {
      const n = h / 2; ctx.fillStyle = p.color || '#e11d48';
      ctx.beginPath(); ctx.moveTo(x - n * 0.6, 0); ctx.lineTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(x - n * 0.1, 0, px * 0.09, 0, Math.PI * 2); ctx.fill(); break;
    }
    case 'bubble': {
      ctx.fillStyle = p.color || '#fff'; rr(ctx, x, y, w, h, Math.min(h / 2, px * 0.5)); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + w * 0.25, y + h - 1); ctx.lineTo(x + w * 0.2, y + h + px * 0.45); ctx.lineTo(x + w * 0.4, y + h - 1); ctx.closePath(); ctx.fill(); break;
    }
    case 'outline': ctx.strokeStyle = p.accent || '#fff'; ctx.lineWidth = px * 0.07; ctx.strokeRect(x, y, w, h); break;
    case 'underline': ctx.fillStyle = p.accent || '#e11d48'; ctx.fillRect(-bw / 2, bh / 2 + px * 0.02, bw, px * 0.1); break;
    case 'news': {
      const lab = (it.sub || 'NEWS').toUpperCase(); ctx.font = `800 ${(px * 0.55).toFixed(1)}px "Poppins","Hind Siliguri",sans-serif`;
      const lw = ctx.measureText(lab).width + px * 0.6, fullW = Math.max(W * 0.92, bw + lw + pad * 2);
      ctx.fillStyle = p.color || '#fff'; ctx.fillRect(-fullW / 2, -bh / 2 - pad * 0.4, fullW, bh + pad * 0.8);
      ctx.fillStyle = p.accent || '#e11d48'; ctx.fillRect(-fullW / 2, -bh / 2 - pad * 0.4, lw, bh + pad * 0.8);
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(lab, -fullW / 2 + lw / 2, 0);
      ctx.restore(); return { dx: lw / 2, subDone: true };
    }
  }
  ctx.restore();
  return { dx: 0, subDone: false, subY: bh / 2 + subPx * 0.75, subPx };
}
function measureSub(ctx, it, subPx) {
  ctx.save(); ctx.font = `600 ${subPx.toFixed(1)}px "${it.font || 'Hind Siliguri'}","Hind Siliguri","Poppins",sans-serif`;
  const w = ctx.measureText(it.sub).width; ctx.restore(); return w;
}
export function drawSub(ctx, it, info, px) {
  if (!it.sub || info.subDone) return;
  ctx.save();
  ctx.font = `600 ${info.subPx.toFixed(1)}px "${it.font || 'Hind Siliguri'}","Hind Siliguri","Poppins",sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = it.subColor || it.color || '#fff'; ctx.globalAlpha *= 0.9;
  ctx.fillText(it.sub, 0, info.subY);
  ctx.restore();
}
