import { watched } from "./nextVideo.ts";
const ok = (n: string, c: unknown) => { if (!c) throw new Error(n); console.log("ok", n); };
const now = Date.parse("2027-01-01T12:00:00Z"), v = (views: number, d: string, t = "2026-12-25T00:00:00+0000") => ({ views, description: d, created_time: t, length: 30 });
ok("few = nothing", watched([v(5, "a"), v(6, "b")], now) === "" && watched(undefined, now) === "");
const w = watched([v(10, "guide"), v(4000, "court"), v(30, "guide2"), v(1000, "king"), v(0, "draft"), v(9999, "today", "2027-01-01T11:00:00+0000")], now);
ok("best first, no draft, not today's", w.indexOf("court") < w.indexOf("king") && !/draft|today/.test(w) && /LEAST WATCHED:\n.*king/.test(w));
