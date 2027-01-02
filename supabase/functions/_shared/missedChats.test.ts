import { expect, test } from "vitest";
import { leftOnes, missedChats } from "./missedChats.ts";
const P = "1", now = Date.parse("2027-01-02T04:00:00Z"), m = (id: string, from: string, min: number, message: string) => ({ id, from: { id: from }, message, created_time: new Date(now - min * 60000).toISOString() });
const talk = (...x: any[]) => ({ messages: { data: x } });
test("only who was left", () => {
  const l = leftOnes([talk(m("a2", "A", 60, "শুরু করতে চাই"), m("a1", "A", 61, "থ্রি পিস"), m("p", P, 62, "সালাম"), m("z", P, 63, "A replied to an ad.")), talk(m("b2", P, 5, "উত্তর"), m("b1", "B", 6, "দাম")), talk(m("c", "C", 1, "hi")), talk(m("d", "D", 1500, "hi")),
    talk(m("e2", "E", 50, "Facebook created this chat because E commented on your post."), m("e1", "E", 50, "রিসেলার")), talk(m("f", "F", 30, "You can call F within the next 7 days."), m("f0", P, 31, "x"))], P, now);
  expect(l.map((x) => [x.psid, x.text])).toEqual([["A", "থ্রি পিস\nশুরু করতে চাই"]]);
});
test("known words are left alone, no answer from the database = nothing", async () => {
  const run = async (reply: any) => { const said: string[] = []; const q: any = { then: (r: any) => r(reply) }; for (const k of ["select", "in", "limit", "eq", "gt"]) q[k] = () => q;
    const t = Date.now(); await missedChats({ from: () => q }, { page_id: P, token: "t" }, async () => ({ data: [talk({ id: "a", from: { id: "A" }, message: "দাম", created_time: new Date(t - 10 * 60000).toISOString() })] }), async () => 0, async (_p, ev) => void said.push(ev.message.text)); return said; };
  expect(await run({ data: [], error: null })).toEqual(["দাম"]); expect(await run({ data: [{ id: 1 }], error: null })).toEqual([]); expect(await run({ data: null, error: { message: "x" } })).toEqual([]);
});
