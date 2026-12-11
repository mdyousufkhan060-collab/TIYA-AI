// 🔒 Dec 12 2026 00:10 (owner: "BD Courier দিনে ৮০টা লিমিট… একটা একটা কুরিয়ার নিজে বসাবো, রিয়েলভাবে যেন কাজ করে"):
// ROSE's OWN courier record per courier, no daily limit from a middle-man. Each courier is used only when the owner has
// put ROSE's central merchant account for it in Supabase secrets himself (never in code, never shown to shops):
//   PATHAO  → PATHAO_MERCHANT_EMAIL + PATHAO_MERCHANT_PASSWORD (the merchant.pathao.com login)
// More couriers are added here one by one as the owner gets their accounts. A courier with no secret is skipped, and
// any error returns null, so the check never slows down or breaks an order. Shared by shield-lookup and store-shield.
export type CourierRow = { id: string; total: number; delivered: number; cancelled: number };

const local = (phone: string) => String(phone || '').replace(/\D/g, '').replace(/^880/, '0').replace(/^(?!0)/, '0').slice(0, 11);

// ---------- Pathao (merchant panel record: successful / total deliveries of this phone across Pathao) ----------
let pathaoToken = '';
let pathaoAt = 0;
async function pathaoLogin(force = false): Promise<string> {
  const email = Deno.env.get('PATHAO_MERCHANT_EMAIL');
  const pass = Deno.env.get('PATHAO_MERCHANT_PASSWORD');
  if (!email || !pass) return '';
  if (!force && pathaoToken && Date.now() - pathaoAt < 6 * 3600e3) return pathaoToken;
  try {
    const r = await fetch('https://merchant.pathao.com/api/v1/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ username: email, password: pass }), signal: AbortSignal.timeout(6000),
    });
    const j = await r.json().catch(() => null);
    const t = String(j?.access_token || j?.data?.access_token || '');
    if (t) { pathaoToken = t; pathaoAt = Date.now(); }
    return t;
  } catch { return ''; }
}

export async function pathaoCheck(phone: string): Promise<CourierRow | null> {
  const ph = local(phone);
  if (ph.length !== 11) return null;
  for (const force of [false, true]) {
    const t = await pathaoLogin(force);
    if (!t) return null;
    try {
      const r = await fetch('https://merchant.pathao.com/api/v1/user/success', {
        method: 'POST', headers: { Authorization: `Bearer ${t}`, 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ phone: ph }), signal: AbortSignal.timeout(6000),
      });
      if (r.status === 401 || r.status === 403) { pathaoToken = ''; continue; } // token expired → log in once more
      if (!r.ok) return null;
      const j = await r.json().catch(() => null);
      const c = j?.data?.customer || j?.data || {};
      const total = Number(c.total_delivery ?? c.total ?? 0) || 0;
      const delivered = Number(c.successful_delivery ?? c.success ?? 0) || 0;
      return { id: 'pathao', total, delivered, cancelled: Math.max(0, total - delivered) };
    } catch { return null; }
  }
  return null;
}

/** every courier ROSE has its own account for (only those whose secrets are set), in parallel */
export async function ownCourierRows(phone: string): Promise<CourierRow[]> {
  const rows = await Promise.all([pathaoCheck(phone)]);
  return rows.filter((x): x is CourierRow => !!x);
}

export const ownCouriersOn = () => !!(Deno.env.get('PATHAO_MERCHANT_EMAIL') && Deno.env.get('PATHAO_MERCHANT_PASSWORD'));
