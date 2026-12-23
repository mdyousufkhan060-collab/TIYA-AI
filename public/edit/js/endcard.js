// MY ROSE BD Editing — the 1.5 second MY ROSE BD banner added at the end of every exported video.
// A different banner is picked each time, so every video spreads a different message.
export const END_SECONDS = 1.5;

export const END_LINES = [
  { k: 'নিজের অনলাইন দোকান', s: '১৫ দিন ফ্রি · নিজের নামে ওয়েবসাইট' },
  { k: 'ROSE AI সহকারী', s: 'বাংলায় কথা বলে · কাজ করে দেয়' },
  { k: 'অর্ডার, কুরিয়ার, হিসাব', s: 'সব এক জায়গায় · MY ROSE BD' },
  { k: 'ফ্রি ভিডিও এডিটর', s: 'MY ROSE BD Editing · ফোন ও কম্পিউটারে' },
  { k: 'দোকানের ওয়েবসাইট', s: 'পণ্য, দাম, অর্ডার · এক লিংকে' },
  { k: 'গ্রাহকের মেসেজের উত্তর', s: 'ROSE টিম দেয় · আপনি শুধু দেখুন' },
];

export function pickEnd() {
  const i = Math.floor(Math.random() * END_LINES.length);
  return { line: END_LINES[i], dark: Math.random() < 0.5 };
}

const ease = p => p < 0 ? 0 : p > 1 ? 1 : 1 - Math.pow(1 - p, 3);

// p: 0..1 through the 1.5 s. logoB/logoW: black and white rose images.
export function drawEnd(ctx, W, H, p, pick, logoB, logoW) {
  const dark = pick.dark, line = pick.line;
  const fg = dark ? '#ffffff' : '#111111', red = '#e11d48';
  ctx.save();
  ctx.fillStyle = dark ? '#000' : '#fff'; ctx.fillRect(0, 0, W, H);
  const m = Math.min(W, H);
  // red bar sweeping in from the left
  const bar = ease(p / 0.35);
  ctx.fillStyle = red; ctx.fillRect(0, H * 0.5 + m * 0.36, W * bar, m * 0.012);
  // logo pop
  const lp = ease(p / 0.3);
  const ls = m * 0.26 * (0.6 + 0.4 * lp);
  const logo = dark ? logoW : logoB;
  ctx.globalAlpha = lp;
  if (logo && logo.complete) ctx.drawImage(logo, W / 2 - ls / 2, H / 2 - m * 0.33 - ls / 2 + m * 0.06, ls, ls);
  // name
  const tp = ease((p - 0.15) / 0.3);
  ctx.globalAlpha = tp; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = fg;
  ctx.font = `800 ${(m * 0.085).toFixed(0)}px "Poppins",sans-serif`;
  ctx.fillText('MY ROSE BD', W / 2, H / 2 - m * 0.02 + (1 - tp) * m * 0.05);
  // message
  const sp = ease((p - 0.28) / 0.3);
  ctx.globalAlpha = sp;
  ctx.font = `700 ${(m * 0.062).toFixed(0)}px "Hind Siliguri",sans-serif`;
  ctx.fillStyle = red; ctx.fillText(line.k, W / 2, H / 2 + m * 0.1 + (1 - sp) * m * 0.04);
  ctx.font = `500 ${(m * 0.042).toFixed(0)}px "Hind Siliguri",sans-serif`;
  ctx.fillStyle = fg; ctx.fillText(line.s, W / 2, H / 2 + m * 0.19 + (1 - sp) * m * 0.04);
  // website button
  const bp = ease((p - 0.4) / 0.3);
  ctx.globalAlpha = bp;
  ctx.font = `700 ${(m * 0.05).toFixed(0)}px "Poppins",sans-serif`;
  const tw = ctx.measureText('myrosebd.com').width + m * 0.08, th = m * 0.09;
  ctx.fillStyle = red; ctx.fillRect(W / 2 - tw / 2, H / 2 + m * 0.27, tw, th);
  ctx.fillStyle = '#fff'; ctx.fillText('myrosebd.com', W / 2, H / 2 + m * 0.27 + th / 2);
  ctx.restore();
}
