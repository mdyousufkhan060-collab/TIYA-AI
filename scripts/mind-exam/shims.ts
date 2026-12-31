/* what the browser gives in the app, given by the lab here */
type L = { db: any; role: string; uid: string; mail: string; steps: string[] };
const lab = () => (globalThis as any).__lab as L;
// the two functions that ask "who is signed in" are read from their table instead (the lab has no sign-in)
function visits(cols: string) {
  const f: Array<(q: any) => any> = []; const o: any = {
    order: (c: string, x: any) => { f.push((q) => q.order(c, x)); return o; }, gte: (c: string, v: string) => { f.push((q) => q.gte(c, v)); return o; }, range: (a: number, b: number) => { f.push((q) => q.range(a, b)); return o; }, in: () => o,
    then: async (ok: any, no: any) => { try {
      const { data: st } = await lab().db.from('stores').select('id,name,owner_id'); const mine = (st || []).filter((s: any) => lab().role === 'admin' || s.owner_id === lab().uid);
      let q = lab().db.from('store_visits').select(cols.replace(/^shop,/, 'store_id,')).in('store_id', mine.map((s: any) => s.id)).gte('created_at', new Date(Date.now() - 30 * 864e5).toISOString()); for (const g of f) q = g(q);
      const { data, error } = await q; ok({ error, data: (data || []).map(({ store_id, ...r }: any) => ({ shop: mine.find((s: any) => s.id === store_id)?.name, ...r })) });
    } catch (e) { no?.(e); } } };
  return o;
}
export const supabase: any = {
  from: (t: string) => (t === 'rose_misses' ? { insert: () => Promise.resolve({}) } : lab().db.from(t)),
  rpc: (n: string) => (n === 'shop_visit_rows' ? { select: visits } : n === 'year_offer_now' ? lab().db.rpc(n) : n === 'admin_customers' && lab().role === 'admin' ? lab().db.auth.admin.listUsers({ perPage: 1000 }).then((r: any) => ({ data: (r.data?.users || []).map((u: any) => ({ id: u.id, last_sign_in_at: u.last_sign_in_at })), error: r.error })) : Promise.resolve({ data: null, error: null })),
  auth: { onAuthStateChange: () => ({}), getSession: async () => ({ data: { session: { user: { id: lab().uid, email: lab().mail } } } }), getUser: async () => ({ data: { user: { id: lab().uid } } }) },
  functions: { invoke: async () => ({ data: null, error: new Error('not in the lab') }) },
};
export const irisAllowed = () => lab().role === 'admin';
export const onlyRose = () => lab().role === 'student' || lab().role === 'personal';
export const getTiyaMode = () => lab().role;
export const loadSettings = () => ({ apiKey: 'lab', providerConnections: { groq: { apiKey: (lab() as any).groq || '' } } });
export const vtrace = () => undefined;
export const thinkCard = () => ({ step: (now: string) => { lab().steps.push(now); return (ok: boolean) => { if (!ok) lab().steps.push(`✕ ${now}`); }; }, end: () => undefined });
const no = async () => ({ ok: false, error: 'this place is not in the lab; use the lists' });
export const runShopTool = no, runCustomerInbox = no, runAdsReport = no, runBrainTool = no, runResearch = no, runMyTasks = no;
export const postReviewText = () => undefined, askPool = no, brainContextNow = () => '', companionNow = () => '', AGENTS: unknown[] = [];
