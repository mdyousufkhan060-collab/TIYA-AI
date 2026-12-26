/**
 * 🔒 Dec 27 2026 01:44 (owner MD YOUSUF KHAN: "ভিতরে ঢুকে যেন এক প্রোডাক্টের নাম আরেক জায়গায় না থাকে"): a demo product's OWN choices
 * (jilapi: 500 g / 1 kg, bag: colours, TV: inches), details and weight, from public/demos/stores.js (ROSE_CRAFT_DEMO).
 * Before, every product in a new shop and in the demo admin got the shop's one common choice (a handbag got S · M · L).
 * Used by StartStorePage, StorePanel (new shop) and DemoAdminPage. Own file.
 */
type Own = { specs?: Record<string, unknown>; label?: string; opts?: string[]; kg?: number };
export function demoOwn(name: string, shop?: { label?: string; values?: string[] } | null) {
  const own = ((window as unknown as { ROSE_CRAFT_DEMO?: Record<string, Own> }).ROSE_CRAFT_DEMO || {})[name];
  const opts = own?.opts?.length ? own.opts : null;
  const specs = Object.fromEntries(Object.entries(own?.specs || {}).filter(([, v]) => v !== undefined && v !== null && v !== '')) as Record<string, string>;
  return {
    options_label: opts ? own?.label || 'Option' : shop?.label || '',
    options: opts || shop?.values || [],
    specs,
    weight_kg: Math.min(1000, Number(own?.kg) || 0.5),
  };
}
