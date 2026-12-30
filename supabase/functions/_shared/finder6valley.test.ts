import { expect, test } from "vitest";
import { findProducts, plain } from "./productFinder";
import { sixValleyProduct } from "./finder6valley";
const H = '<link href="https://s.com/assets/front-end/css/theme.css"><img src="https://s.com/storage/product/thumbnail/a.png">';
const page = (n: string, sizes = "") => `${H}<li><a class="breadcrumb_item_anchor"> <span>Home</span></a></li><li><a class="breadcrumb_item_anchor" style="x"> <span>JOGGER &amp; TROUSER</span></a></li><li><span class="breadcrumb_item_anchor breadcrumb_item_anchor_last" style="b"> ${n} </span></li>
<img class="cz-image-zoom w-100" src="https://s.com/storage/product/1.webp" data-zoom="https://s.com/storage/product/1.webp"><img class="cz-image-zoom w-100" src="https://s.com/storage/product/2.webp">
<p><strong>Product Code:</strong> 129881</p><div class="short-description"> <h2>Key Features</h2> <ul><p>Terry cotton</p></ul> </div>
<span class="f-20 text-accent "> \u09f3650.00 <del class='text-muted'>\u09f3850.00</del> </span><form id="add-to-cart-form">${sizes}</form><div class="tab-pane" id="overview" role="tabpanel"><p>Long words about it</p><p>&bull; ✅ Soft</p></div><div class="tab-pane fade" id="reviews" role="tabpanel">REVIEW</div>`;
test("one 6Valley page", () => {
  const p = sixValleyProduct(page("Baggy \u2013 Trouser", '<input type="radio" id="a" name="choice_1" value="M"><input type="radio" name="choice_1" value="L"><input type="radio" name="color" value="#fff">'), "https://s.com/product/x", plain)!;
  expect(p).toMatchObject({ name: "Baggy \u2013 Trouser", price: 650, old: 850, sku: "129881", cat: "JOGGER & TROUSER", desc: "Long words about it\n✅ Soft", short: "Terry cotton", options: ["M", "L"], stock: null });
  expect(p.images).toEqual(["https://s.com/storage/product/1.webp", "https://s.com/storage/product/2.webp"]);
});
test("the whole shop, page after page", async () => {
  const get = async (u: string) => {
    const x = new URL(u); let t = "", ok = true;
    if (x.pathname === "/") t = H; else if (x.pathname === "/products") { const n = Number(x.searchParams.get("page")); t = n < 3 ? H + [1, 2, 3].map((k) => `<a href="https://s.com/product/p-${n}-${k}">`).join("") : H; } else if (x.pathname.startsWith("/product/")) t = page(x.pathname.slice(9)); else ok = false;
    return { ok, status: ok ? 200 : 404, text: t, type: "text/html", url: u };
  };
  const r = await findProducts("https://s.com/", get); expect(r.kind).toBe("6Valley"); expect(r.currency).toBe(""); expect(r.products).toHaveLength(6);
});
