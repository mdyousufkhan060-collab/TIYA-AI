import test from "node:test";
import assert from "node:assert/strict";
import { gridMessage, sendShopPictures, SHOTS } from "./shopGrid.ts";
import { designKinds, designUrl } from "./shopPicker.ts";
const d = (key: string) => ({ key, name: "Poshakmela", url: designUrl(key), start: "https://www.myrosebd.com/start?d=" + key });
test("every sample shop has its pictures, within Messenger's limits", () => {
  for (const k of designKinds()) {
    assert.ok(SHOTS.includes(k.key), k.key);
    for (const en of [true, false]) {
      const e = (gridMessage(d(k.key), "https://a.b", en) as any).attachment.payload.elements;
      assert.equal(e.length, 1); assert.equal(e[0].images.length, 4); assert.ok(e[0].title.length <= 45 && e[0].subtitle.length <= 80 && e[0].buttons.length <= 3);
      for (const b of e[0].buttons) assert.ok(b.title.length <= 20, b.title);
    }
  }
});
const run = async (answers: (boolean | null)[]) => {
  const sent: any[] = []; const f = (async (_u: string, i: any) => { sent.push(JSON.parse(i.body).message); const a = answers[sent.length - 1]; if (a === null) throw new Error("late"); return new Response("{}", { status: a ? 200 : 400 }); }) as any;
  const r = await sendShopPictures("g", { page_id: "1", token: "t" }, "2", { intro: "hi", grid: { g: 1 }, cards: { c: 1 }, taps: [{ t: 1 }] }, f); return { r, sent };
};
test("pictures accepted: no cards", async () => { const { r, sent } = await run([true, true]); assert.deepEqual([r.ok, sent.length], [true, 2]); assert.ok(sent[1].quick_replies); });
test("pictures refused: the cards go", async () => { const { r, sent } = await run([true, false, true]); assert.equal(r.how, "cards"); assert.equal(sent[2].c, 1); assert.ok(r.ok); });
test("no answer: never twice", async () => { const { sent } = await run([true, null]); assert.equal(sent.length, 2); });
