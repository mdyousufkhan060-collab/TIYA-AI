// 🔒 Dec 12 2026 (owner OK, invoice-A4-mockup) — MY ROSE BD bill page, A4, print = PDF. Own file. LOCKED.
// /i/<token>  (vercel.json rewrite) → this page. The token is secret (in the QR and the email link), so nobody can list bills.
// QR on the bill opens this same page, so anyone holding the bill can check it is real.
import QRCode from 'qrcode';
import { siteKind } from './_siteKind.js'; // 🔒 Dec 27 2026 18:26: the customer's own website on the bill
import { SB_URL as SB, SB_KEY as KEY } from './_store.js';
const SITE = 'https://www.myrosebd.com';

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tk = (n) => '৳ ' + (Number(n) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const day = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Dhaka' }) : '—');
const time = (d) => (d ? new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Dhaka' }) : '—');

// "Five thousand two hundred taka only" (lakh / crore, the Bangladesh way)
function words(n) {
  n = Math.round(Number(n) || 0);
  if (!n) return 'Zero taka only';
  const a = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const b = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  const two = (x) => (x < 20 ? a[x] : b[Math.floor(x / 10)] + (x % 10 ? '-' + a[x % 10] : ''));
  const three = (x) => (x >= 100 ? a[Math.floor(x / 100)] + ' hundred' + (x % 100 ? ' ' + two(x % 100) : '') : two(x));
  const parts = [];
  const cr = Math.floor(n / 1e7); n %= 1e7;
  const lk = Math.floor(n / 1e5); n %= 1e5;
  const th = Math.floor(n / 1e3); n %= 1e3;
  if (cr) parts.push(three(cr) + ' crore');
  if (lk) parts.push(two(lk) + ' lakh');
  if (th) parts.push(two(th) + ' thousand');
  if (n) parts.push(three(n));
  const s = parts.join(' ');
  return s.charAt(0).toUpperCase() + s.slice(1) + ' taka only';
}

const METHODS = [['bkash', 'bKash'], ['cash', 'Cash'], ['nagad', 'Nagad'], ['bank', 'Bank'], ['card', 'Card']];

export function invoiceHtml(inv, qrSvg) {
  if (inv.preview || inv.sample) inv = { ...inv, preview: true, no: 'After payment', paid: 0, paid_at: null, method: '', pay_from: '', trx_id: '' }; // before payment: always an UNPAID bill
  const items = Array.isArray(inv.items) ? inv.items : [];
  const m = String(inv.method || (inv.preview ? '' : 'bkash'));
  const disc = Number(inv.discount) || 0;
  const discLine = disc > 0
    ? `<div><span>Discount${inv.discount_pct ? ` (${Number(inv.discount_pct)}%)` : ''}</span><span>– ${tk(disc)}</span></div>${inv.discount_note ? `<div class="dn">${esc(inv.discount_note)}</div>` : ''}`
    : '<div><span>Discount</span><span>– ৳ 0.00</span></div>';
  const due = Math.max(0, (Number(inv.total) || 0) - (Number(inv.paid) || 0));
  const paid = due <= 0;
  const pre = inv.preview === true; // 🔒 Dec 27 2026 18:26 (owner: no "SAMPLE" word anywhere): a bill looked at before payment is plainly UNPAID: no number, no PAID stamp, no QR, no "Verified"
  const st = inv.shop && inv.shop.name ? inv.shop : null; // 18:34 (owner): the first design stays; only the customer's company name (+ website, kind) inside BILLED TO
  const co = String((st && st.name) || inv.name || '').trim();
  const other = String(inv.name || '').trim();
  const rows = [['Name', (st && st.owner) || (other.toLowerCase() !== co.toLowerCase() ? other : '')], ['Gmail', inv.email], ['Phone', inv.phone], ['Address', inv.address]].filter((x) => x[1]); // 18:38 (owner): the company's Gmail, phone and address, like a proper invoice
  // 18:42 (owner): taken on which day, valid until which day; the dates come from the plan in the database
  const until = !inv.period_to ? '' : String(inv.period_to).slice(0, 4) >= '2099' ? 'Lifetime' : day(inv.period_to);
  const taken = inv.paid_at ? day(inv.paid_at) : ''; const starts = inv.period_from ? day(inv.period_from) : '';
  const plan = [['Taken on', taken], ['Starts', starts !== taken ? starts : ''], ['Valid until', until], ['Website', st && st.url], ['Type', st && siteKind(st.template)]].filter((x) => x[1]);
  const payLines = [
    inv.pay_to ? `Paid to: ${esc(inv.pay_to)}` : m === 'cash' ? 'Paid in cash to MY ROSE BD' : '',
    [inv.pay_from ? `From: ${esc(inv.pay_from)}` : '', inv.trx_id ? `Transaction ID: ${esc(inv.trx_id)}` : ''].filter(Boolean).join(' · '),
    inv.paid_at ? `Paid on: ${time(inv.paid_at)}` : '',
  ].filter(Boolean).join('<br>');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Invoice ${esc(inv.no)} · MY ROSE BD</title><meta name="robots" content="noindex,nofollow">
<link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@500;700&display=swap" rel="stylesheet">
<style>
@page{size:A4;margin:0}*{box-sizing:border-box}
body{margin:0;background:#cbd5e1;font-family:'Hind Siliguri',Arial,sans-serif;color:#0f172a;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.bar{max-width:794px;margin:14px auto;display:flex;gap:8px;justify-content:flex-end}.bar button,.bar a{border:0;border-radius:8px;padding:10px 16px;font:700 14px 'Hind Siliguri',Arial;background:#0b0e14;color:#fff;cursor:pointer;text-decoration:none}
.a4{width:794px;min-height:1123px;background:#fff;margin:0 auto 24px;position:relative;overflow:hidden}
.band{height:10px;background:linear-gradient(90deg,#db2777,#7c3aed)}
.head{display:flex;justify-content:space-between;padding:30px 44px 18px}
.brand{display:flex;gap:14px;align-items:center}.brand .lg{position:relative;width:76px;height:76px;overflow:hidden;flex:none;background:#fff;border:1px solid #e2e8f0}.brand .lg img{position:absolute;left:-27px;top:-27px;width:128px;height:128px;max-width:none}
.bn{font-weight:700;font-size:30px;line-height:1}.tag{font-size:12px;color:#7c3aed;letter-spacing:.14em;font-weight:700;margin-top:6px}
.addr{font-size:11.5px;color:#475569;line-height:1.55;margin-top:6px}
.inv{text-align:right}.inv h1{font-size:38px;margin:0;color:#db2777;letter-spacing:.08em}
.inv table{margin-left:auto;font-size:12px;border-collapse:collapse;margin-top:8px}.inv td{padding:2px 0 2px 14px}.inv td:first-child{color:#64748b}.inv td:last-child{font-weight:700;text-align:right}
.sep{height:1px;background:#e2e8f0;margin:0 44px}
.ct{border-collapse:collapse;margin-top:3px;line-height:1.45}.ct td{padding:1.5px 0;vertical-align:top;overflow-wrap:anywhere}.ct td:first-child{color:#64748b;width:70px;white-space:nowrap}
.parties{display:flex;gap:24px;padding:18px 44px}.box{flex:1;background:#f8fafc;border-radius:8px;padding:12px 14px;font-size:12px;line-height:1.6}
b.t{display:block;font-size:10.5px;letter-spacing:.14em;color:#7c3aed;margin-bottom:2px}
.items{padding:4px 44px}table.it{width:100%;border-collapse:collapse;font-size:12.5px}
.it th{background:#0b0e14;color:#fff;text-align:left;padding:9px 10px;font-size:11px;letter-spacing:.08em}
.it td{padding:11px 10px;border-bottom:1px solid #eef2f7;vertical-align:top}.it td small{color:#64748b;display:block}.r{text-align:right}
.sum{display:flex;justify-content:space-between;padding:14px 44px 0;gap:20px}
.pay{width:340px;font-size:12px;line-height:1.6;border:1px dashed #cbd5e1;border-radius:8px;padding:10px 14px}
.pm{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 8px;align-items:center}.pm .on{background:#e11d74;color:#fff;border-radius:5px;padding:2px 10px;font-weight:700}.pm .ck{color:#16a34a;font-weight:700;font-size:15px}.pm .o{border:1px solid #e2e8f0;color:#94a3b8;border-radius:5px;padding:1px 9px}
.tot{width:300px;font-size:12.5px}.tot div{display:flex;justify-content:space-between;padding:5px 0}.tot .dn{display:block;color:#64748b;font-size:11px;padding:0 0 4px}
.tot .g{border-top:2px solid #0b0e14;margin-top:4px;padding-top:9px;font-weight:700;font-size:17px}
.tot .p{background:#dcfce7;color:#166534;font-weight:700;padding:7px 10px;border-radius:6px}
.notes{padding:18px 44px 0;font-size:11px;color:#475569;line-height:1.6}
.stamp{position:absolute;top:850px;left:330px;transform:rotate(-16deg);border:4px solid #16a34a;color:#16a34a;font-weight:700;font-size:34px;padding:4px 18px;border-radius:10px;opacity:.85;letter-spacing:.12em}
.stamp.due{border-color:#dc2626;color:#dc2626}
.qr{position:absolute;bottom:110px;left:44px;font-size:10.5px;color:#64748b;display:flex;gap:10px;align-items:center}.qr svg{width:78px;height:78px}
.sign{position:absolute;bottom:110px;right:44px;text-align:center;font-size:11.5px;color:#475569}.sign .vf{display:table;margin:0 auto 6px;background:#dcfce7;color:#166534;font-weight:700;border-radius:20px;padding:3px 12px}
.sign .cn{font-weight:700;color:#0f172a;font-size:15px;letter-spacing:.04em}.sign .cw{font-weight:700;color:#334155;font-size:12px;margin:1px 0 3px}
.foot{position:absolute;bottom:0;left:0;right:0;background:#0b0e14;color:#cbd5e1;font-size:11px;padding:14px 44px;display:flex;justify-content:space-between}.foot b{color:#fff}
@media print{body{background:#fff}.bar{display:none}.a4{margin:0;box-shadow:none}}
@media (max-width:820px){.a4{transform-origin:top left;transform:scale(calc(100vw / 820px))}}
</style></head><body>
<div class="bar"><button onclick="window.print()">⬇ Download PDF / Print</button><a href="${SITE}">myrosebd.com</a></div>
<div class="a4"><div class="band"></div>
<div class="head"><div><div class="brand"><span class="lg"><img src="${SITE}/icons/shop-admin-512.png" alt="MY ROSE BD logo"></span><div><div class="bn">MY ROSE BD</div><div class="tag">ROSE AI · MADE IN BANGLADESH</div></div></div>
<div class="addr">31/2, Dakshin Janatabag, Rais Nagar, Kadamtali, Dhaka 1236, Bangladesh<br>info@myrosebd.com · 01719188777 · www.myrosebd.com<br>Trade License: DSCC · IT business (Sole proprietorship)</div></div>
<div class="inv"><h1>INVOICE</h1><table>
<tr><td>Invoice no.</td><td>${esc(inv.no)}</td></tr><tr><td>Invoice date</td><td>${day(inv.created_at)}</td></tr>
<tr><td>Payment date</td><td>${day(inv.paid_at)}</td></tr><tr><td>Payment status</td><td>${paid ? 'Paid' : 'Unpaid'}</td></tr></table></div></div>
<div class="sep"></div>
<div class="parties"><div class="box"><b class="t">BILLED TO</b><b style="font-size:14px">${esc(co || '—')}</b><table class="ct">${rows.map(([k, v]) => `<tr><td>${k}</td><td>${esc(v)}</td></tr>`).join('')}</table></div>
<div class="box"><b class="t">PLAN</b><b style="font-size:14px">${esc(inv.account_label || '—')}</b><table class="ct">${plan.map(([k, v]) => `<tr><td>${k}</td><td>${esc(v)}</td></tr>`).join('')}</table></div></div>
<div class="items"><table class="it"><tr><th style="width:28px">#</th><th>DESCRIPTION</th><th class="r" style="width:60px">QTY</th><th class="r" style="width:110px">UNIT PRICE</th><th class="r" style="width:110px">AMOUNT</th></tr>
${items.map((x, i) => `<tr><td>${i + 1}</td><td><b>${esc(x.title)}</b>${x.sub ? `<small>${esc(x.sub)}</small>` : ''}</td><td class="r">${Number(x.qty) || 1}</td><td class="r">${tk(x.unit)}</td><td class="r">${tk((Number(x.unit) || 0) * (Number(x.qty) || 1))}</td></tr>`).join('')}
</table></div>
<div class="sum"><div class="pay"><b class="t">PAYMENT METHOD</b><div class="pm">${METHODS.map(([k, l]) => (k === m ? `<span class="ck">✓</span><span class="on">${l}</span>` : `<span class="o">${l}</span>`)).join('')}</div>
<div>${pre ? 'Not paid yet.' : payLines || '—'}</div><b class="t" style="margin-top:6px">AMOUNT IN WORDS</b>${words(inv.total)}</div>
<div class="tot"><div><span>Subtotal</span><span>${tk(inv.subtotal)}</span></div>${discLine}<div><span>VAT</span><span>${tk(inv.vat)}</span></div>
<div class="g"><span>TOTAL</span><span>${tk(inv.total)}</span></div><div class="p"><span>Paid</span><span>${tk(inv.paid)}</span></div><div><span>Balance due</span><span><b>${tk(due)}</b></span></div></div></div>
<div class="notes"><b style="color:#0f172a">Notes &amp; terms</b><br>Thank you for choosing MY ROSE BD. This invoice is for the plan above; it renews only when you pay again. Refunds follow myrosebd.com/refund. For any question write to info@myrosebd.com with the invoice number.</div>
<div class="stamp${paid ? '' : ' due'}">${paid ? 'PAID' : pre ? 'UNPAID' : 'DUE'}</div>
${pre ? '' : `<div class="qr">${qrSvg || ''}<div>Scan to check this invoice<br><b style="color:#0f172a">myrosebd.com/i/…${esc(String(inv.token || '').slice(-6))}</b></div></div>`}
<div class="sign">${pre ? '' : '<div class="vf">✔ Verified by ROSE</div>'}<div class="cn">MY ROSE BD</div><div class="cw">Web Development Company · Dhaka, Bangladesh</div>Computer-generated invoice, valid without a signature.</div>
<div class="foot"><span><b>MY ROSE BD</b> · Web Development Company</span><span>www.myrosebd.com · info@myrosebd.com · 01719188777</span><span>Page 1 of 1</span></div>
</div></body></html>`;
}

export default async function handler(req, res) {
  const t = String((req.query && req.query.t) || '').replace(/[^a-f0-9]/gi, '');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Cache-Control', 'private, no-store');
  if (t.length < 16) { res.status(404).send('Not found'); return; }
  try {
    const r = await fetch(`${SB}/rest/v1/rpc/invoice_by_token`, {
      method: 'POST', headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_token: t }),
    });
    const inv = r.ok ? await r.json() : null;
    if (!inv || !inv.no) { res.status(404).send('Invoice not found'); return; }
    let qr = '';
    try { qr = await QRCode.toString(`${SITE}/i/${t}`, { type: 'svg', margin: 0, errorCorrectionLevel: 'M' }); } catch { qr = ''; }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.status(200).send(invoiceHtml(inv, qr));
  } catch (e) {
    res.status(500).send('Could not open the invoice');
  }
}
