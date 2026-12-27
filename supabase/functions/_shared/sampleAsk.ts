// 🔒 Dec 27 2026 20:50 (seen in the test copy: "Birds" was asked "আপনার থ্রি পিসের জন্য একটা নমুনা দোকান দেখাব?" while the sample shop went along):
// one last look at MIRA's line before it goes. The sample goes along → she does not ask whether to show it. Never a product he did not name.
// Our shops never by their old names. Only for MY ROSE BD's own inbox (ourMira.ts). Own file.
const OLD: [RegExp, string][] = [[/(?<![=/.\w])food ?bazaar|ফুড ?বাজার/gi, "Khabarwala"], [/(?<![=/.\w])fashion ?hub/gi, "Poshakmela"], [/(?<![=/.\w])sotadari/gi, "Bazarjhuri"], [/(?<![=/.\w])gadget ?zone/gi, "Gadgetbari"],
  [/(?<![=/.\w])home ?nest/gi, "Furniturebari"], [/(?<![=/.\w])glow ?beauty/gi, "Beautymela"], [/(?<![=/.\w])cake ?house/gi, "Cakebari"], [/(?<![=/.\w])byte ?build/gi, "Computerhaat"], [/(?<![=/.\w])power ?tech/gi, "Machinehaat"],
  [/(?:পো[শষস]াক|প[শস]র|পোশক)[ -]?মেলা(?:র)?(?=[\s,।]|$)/g, "Poshakmela"], [/খাবার ?ও(?:য়|য়)ালা(?=[\s,।]|$)/g, "Khabarwala"]]; // Dec 27 2026: "পশরমেলার দোকানটা"
const ASKS = /(নমুনা|ডেমো)[^।?!\n]{0,40}(দেখাব|দেখাবো|দেখিয়ে দেব|দেখতে চান)[^।?!\n]{0,12}\?/;

export function sampleAsk(reply: string, goesAlong: boolean, said: string, bn: boolean, shownBefore = false): string {
  let t = String(reply || "");
  for (const [re, name] of OLD) t = t.replace(re, name);
  if (!bn) return t;
  if (!/পিস|\bpi[ei]?[cs]/i.test(said)) t = t.replace(/আপনার থ্রি ?পিসের জন্য/g, "আপনার পণ্যের জন্য");
  if ((goesAlong || shownBefore) && ASKS.test(t)) {
    t = (t.match(/[^।?!\n]*[।?!\n]+|[^।?!\n]+$/g) || [t]).filter((x) => !ASKS.test(x)).join("").replace(/\n{3,}/g, "\n\n").trim();
    if (!/\?/.test(t)) t = `${t}\n\n${goesAlong ? "নমুনাটা দেখে বলুন তো, কেমন লাগল?" : "আপনি নিজে শুরু করবেন, নাকি আমরা সাজিয়ে দেব?"}`.trim();
  }
  return t;
}
