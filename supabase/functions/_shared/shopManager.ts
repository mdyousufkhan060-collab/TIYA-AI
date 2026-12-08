// LOCKED (owner MD YOUSUF KHAN, Dec 8 2026 16:55): when a customer asks "মালিকের নাম কী" / who runs the shop, ROSE / MIRA
// give the name of the shop's MANAGER from Website Admin › STAFF (name typed by the owner; active, not suspended), and
// say the customer can talk with the manager through the shop's own contact. The staff member's private mobile is
// never given out here. No manager name saved = the old answer (pass it to the shop). Own file.
// deno-lint-ignore no-explicit-any
export async function managerLine(db: any, storeId: string | null | undefined): Promise<string> {
  if (!storeId) return '';
  try {
    const { data } = await db.from('store_staff').select('staff_name').eq('store_id', storeId).eq('role', 'manager').eq('suspended', false).not('staff_name', 'is', null).order('created_at').limit(1).maybeSingle();
    const n = String(data?.staff_name || '').trim();
    if (!n) return '';
    return `SHOP MANAGER: ${n}. If the customer asks the owner's name, the manager's name, or who runs the shop, say that our manager is ${n} and they can talk with our manager through the shop's contact (WhatsApp / this chat). Never invent another name and never give the manager's personal mobile number.`;
  } catch {
    return '';
  }
}
