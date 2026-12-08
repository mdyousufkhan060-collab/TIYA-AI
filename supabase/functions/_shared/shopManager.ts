// LOCKED (owner MD YOUSUF KHAN, Dec 8 2026 17:13): when a customer asks the owner's name / who runs the shop, ROSE and
// MIRA answer with the shop's MANAGER (or MODERATOR) from Website Admin › STAFF — never the owner's own name
// (OWNER NAME in SHOP DETAILS is for the admin only):
//   name + mobile -> "কোনো প্রয়োজনে আমাদের ম্যানেজার <name>-এর সাথে যোগাযোগ করতে পারেন, নম্বর <mobile>।"
//   name only     -> "আমাদের ম্যানেজার <name>। আমাদের WhatsApp-এ যোগাযোগ করলে ওনাকে পাবেন।"
//   mobile only   -> "দুঃখিত, ম্যানেজারের নামটা আমার জানা নেই, তবে ওনার নম্বর <mobile>।"
//   nothing       -> "আমাদের WhatsApp-এ যোগাযোগ করলে ম্যানেজারকে পাবেন।"
// Also: SHOWROOM addresses and ONLINE SHOP (stores.showrooms / online_shop) for "শোরুম আছে?" questions. Own file.
// deno-lint-ignore no-explicit-any
export async function managerLine(db: any, storeId: string | null | undefined): Promise<string> {
  if (!storeId) return '';
  try {
    const { data } = await db.from('store_staff').select('role,staff_name,phone').eq('store_id', storeId).in('role', ['manager', 'moderator']).eq('suspended', false).order('created_at').limit(10);
    const rows = (data || []) as Array<{ role: string; staff_name: string | null; phone: string | null }>;
    const best = rows.find((r) => r.role === 'manager' && (r.staff_name || r.phone)) || rows.find((r) => r.staff_name || r.phone) || null;
    const n = String(best?.staff_name || '').trim();
    const p = String(best?.phone || '').trim();
    const who = best?.role === 'moderator' ? 'moderator' : 'manager';
    const say = n && p
      ? `say the customer can contact our ${who} ${n} for anything, number ${p}`
      : n
        ? `say our ${who} is ${n} and they can reach the ${who} through the shop's WhatsApp`
        : p
          ? `say sorry, you do not know the ${who}'s name, but the ${who}'s number is ${p}`
          : `say they can reach our manager through the shop's WhatsApp`;
    return `OWNER / MANAGER QUESTION: if the customer asks the owner's name, the manager's name, or who runs the shop, never give the owner's name; ${say}. Say it once, warmly, in your own words.`;
  } catch {
    return '';
  }
}

// deno-lint-ignore no-explicit-any
export function placesLine(store: any): string {
  const rooms = (Array.isArray(store?.showrooms) ? store.showrooms : []).map((x: unknown) => String(x || '').trim()).filter(Boolean);
  const online = store?.online_shop !== false;
  if (store?.showrooms === undefined) return '';
  if (!rooms.length) return `SHOWROOM: no showroom is listed for this shop. If asked, say they can order online here with home delivery, and for a visit they can ask the shop on WhatsApp. Never call the shop address a showroom.`;
  return `SHOWROOMS (customers can visit): ${rooms.map((r: string, i: number) => `${i + 1}) ${r}`).join(' · ')}.${online ? ' The shop ALSO sells online: order on this website for home delivery.' : ' Orders are taken at the showroom.'}`;
}
