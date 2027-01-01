import { isMixed, mixedGoods } from "./mixedGoods.ts";
const her = "আমি  হোম মেড ভর্তা আচার\nচালের গুড়ি \nরেডি টু কুক  কোয়েল পাখি \nমাংস\nহেমক দোলনা\nরেডি শাড়ি \nডায়াোর এগুলো  সেল করি";
const said = "এত সুন্দর ও হরেক রকমের জিনিস বিক্রি করেন!\n\nহোমমেড ভর্তা-আচার, শাড়ি বা ডায়াপারের মতো সব পণ্য আমাদের Poshakmela দোকানে আলাদা ক্যাটাগরি করে বিক্রি করতে পারবেন।\n\nএটা দিয়ে নিজে শুরু করবেন, নাকি আমরা সাজিয়ে দেব?";
const ok = (n: string, c: boolean) => { if (!c) throw new Error(n); console.log("ok", n); };
const o = mixedGoods(said, her, "Poshakmela", true);
ok("mixed", isMixed(her)); ok("sample", /শুধু নমুনা/.test(o) && /একটা দোকানেই/.test(o) && /সাজিয়ে দেব\?$/.test(o));
for (const t of ["কাপড়", "কাপড়, জুতা, ব্যাগ", "শাড়ি, থ্রি পিস, কসমেটিকস", "হোম মেড নানা ধরনের পিঠা", "ওয়েবসাইটের দাম জানতে চাই"]) ok("same: " + t, mixedGoods(said, t, "Poshakmela", true) === said);
ok("english", mixedGoods(said, her, "Poshakmela", false) === said);
