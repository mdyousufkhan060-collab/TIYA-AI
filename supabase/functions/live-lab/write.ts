// 🔒 Dec 30 2026: LAB for a shop's written MIRA: the same orders, the same tools, answered here from the shop's own rows (no page, no buyer, nothing saved in the chat). Only live-lab uses it.
// deno-lint-ignore-file no-explicit-any
import { shopFacts, talkBrain, TOOLS } from "../_shared/shopTalkBrain.ts";
import { lookAt } from "../_shared/productEyes.ts";
import { judge, mayKeep } from "../_shared/ownerTaught.ts"; // Dec 30 2026 14:00
export async function writeLab(db: any, s: any, key: string, b: any) {
  if (b.judge) return await Promise.all(b.judge.slice(0, 5).map(async (x: any) => { const j = await judge(key, String(x.q), String(x.p || ""), String(x.said)); return { said: x.said, ...j, kept: !!j && j.answers && j.general && mayKeep(j.line, String(x.said)) }; })); // nothing is saved
  const facts = await shopFacts(db, s) + (b.teach ? `\nTHE OWNER HIMSELF ANSWERED THESE BEFORE (true, answer from them; newest first; a line with a product's name is only about that product):\n${b.teach.join("\n")}` : ""), { data: all } = await db.from("store_products").select("id,name,price,old_price,stock,options,specs").eq("store_id", s.id).eq("active", true).order("sort").limit(200);
  const codes: Record<string, any> = {}; let n = 0; const code = (p: any) => { for (const k in codes) if (codes[k].id === p.id) return k; const k = "p" + ++n; codes[k] = p; return k; };
  const brief = (p: any) => ({ code: code(p), name: p.name, price: p.price, was: p.old_price > p.price ? p.old_price : undefined, stock: p.stock != null && p.stock <= 0 ? "OUT OF STOCK" : "in stock", sizes: p.options || [], details: Object.entries(p.specs || {}).filter(([k, v]) => !k.startsWith("_") && typeof v === "string").map(([k, v]) => `${k}: ${v}`).join("; ").slice(0, 400) || "nothing more is written" });
  const run = async (name: string, a: any) => {
    if (name === "find_products") { const w = `${a.bangla || ""} ${a.english || ""}`.toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).filter((x) => x.length > 1); const l = (all || []).filter((p: any) => !a.max_price || p.price <= a.max_price).map((p: any) => ({ p, n: w.filter((x) => `${p.name} ${p.specs?._en || ""}`.toLowerCase().includes(x.replace(/s$/, ""))).length })).filter((x: any) => x.n || !w.length).sort((x: any, y: any) => y.n - x.n).slice(0, 4).map((x: any) => brief(x.p)); return { found: l.length, products: l, note: l.length ? "On their screen now." : "Nothing like this is in the shop." }; }
    if (name === "look_at_product") { const p = codes[a.code]; const t = p ? await lookAt(db, s.id, p.id, key) : null; return t ? { ok: true, seen_in_photo: t } : { ok: false }; }
    if (name === "order_status") return { ok: false, why: "no order with this number and mobile" };
    return { ok: true };
  };
  const out: any[] = [];
  for (const [ti, talk] of (b.write || []).slice(0, 12).entries()) {
    if (ti && b.pace) await new Promise((r) => setTimeout(r, Math.min(20000, b.pace)));
    const said: any[] = [], lines: any[] = [];
    for (const q of (Array.isArray(talk) ? talk : [talk]).slice(0, 5)) {
      const t0 = Date.now(), turn: any[] = [], used: string[] = []; let t = "";
      const sys = talkBrain(s.name, facts, false, "", q) + `\nON THE BUYER'S SCREEN NOW: ${Object.entries(codes).slice(-8).map(([k, p]) => `${k} = ${p.name}, ${p.price} Tk`).join("; ") || "nothing chosen yet"}. ORDER FORM: closed.`;
      for (let i = 0; i < 5; i++) {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${b.model || "gemini-3.5-flash-lite"}:generateContent`, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, signal: AbortSignal.timeout(30000),
          body: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents: [...said, { role: "user", parts: [{ text: q }] }, ...turn], tools: [{ functionDeclarations: TOOLS.filter((x: any) => x.name !== "end_talk") }], generationConfig: { temperature: 0.4, maxOutputTokens: 2500, ...(b.level ? { thinkingConfig: { thinkingLevel: b.level } } : {}) } }) }).catch(() => null);
        const d = r ? await r.json().catch(() => null) : null, parts = d?.candidates?.[0]?.content?.parts || [], calls = parts.filter((p: any) => p.functionCall); t = parts.filter((p: any) => p.text && !p.thought).map((p: any) => p.text).join("").trim();
        if (!r?.ok) { t = `(${r?.status || "late"}) ${String(d?.error?.message || "").slice(0, 80)}`; break; } if (!calls.length) break;
        turn.push({ role: "model", parts: calls }); turn.push({ role: "user", parts: await Promise.all(calls.map(async (c: any) => { used.push(c.functionCall.name + JSON.stringify(c.functionCall.args).slice(0, 120)); return { functionResponse: { name: c.functionCall.name, response: await run(c.functionCall.name, c.functionCall.args || {}) } }; })) });
      }
      said.push({ role: "user", parts: [{ text: q }] }, { role: "model", parts: [{ text: t || "…" }] }); lines.push({ q, a: t, s: +((Date.now() - t0) / 1000).toFixed(1), used });
    }
    out.push(...lines);
  }
  return { size: talkBrain(s.name, facts, false).length, out };
}
