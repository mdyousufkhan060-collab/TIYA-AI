/**
 * 🔒 Dec 31 2026 23:45 (owner: after Open the admin app loaded for a long time). Own file, a part of the build (vite.config.ts).
 * The admin's big files used to arrive one after the other (start file → app → shop admin). Now: /shop-app-files.json lists them, the install page
 * (public/shop-admin.html) brings them before Open is pressed, and a page that opens a shop's admin asks for all of them at once.
 */
type Chunk = { type: string; name?: string; fileName: string };
type Bundle = Record<string, Chunk>;
const files = (b: Bundle): string[] => ['index', 'App', 'StorePanel'].map((n) => Object.values(b).find((c) => c.type === 'chunk' && c.name === n)?.fileName || '').filter(Boolean).map((f) => `/${f}`);
export const shopAppFiles = () => ({
  name: 'shop-app-files',
  apply: 'build' as const,
  generateBundle(this: { emitFile: (f: { type: 'asset'; fileName: string; source: string }) => void }, _o: unknown, bundle: unknown) {
    const b = bundle as Bundle, css = Object.keys(b).filter((k) => /^assets\/(index|App|StorePanel)-.*\.css$/.test(k)).map((k) => `/${k}`);
    this.emitFile({ type: 'asset', fileName: 'shop-app-files.json', source: JSON.stringify({ js: files(b), css }) });
  },
  transformIndexHtml: {
    order: 'post' as const,
    handler(html: string, ctx: { bundle?: unknown }) {
      const js = ctx.bundle ? files(ctx.bundle as Bundle).slice(1) : [];
      return html.replace('/*SHOP_APP_FILES*/', js.length ? JSON.stringify(js).slice(1, -1) : '');
    },
  },
});
