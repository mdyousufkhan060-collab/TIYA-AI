// 🔒 Dec 25 2026 10:36 (owner: "হাজার হাজার টেমপ্লেট … বাংলা এবং ইংরেজি"). Own file. The words of the new text templates.
// One template = small line | big line | small line. Section names are in English; the Bangla sections show Bangla words.
const T = s => s.trim().split('\n').map(l => l.split('|').map(x => x.trim()));
export const BN_SECTIONS = [
  ['Bangla', T(`আজকের|বিশেষ আয়োজন|সাথেই থাকুন
শুরু হচ্ছে|নতুন অধ্যায়|আমাদের সাথে
একটু থামুন|এটা দেখুন|কাজে লাগবে
প্রথমবার|বাংলাদেশে|এখন হাতের কাছে
সত্যি বলতে|অসাধারণ!|নিজের চোখে দেখুন
জানেন কি?|মজার তথ্য|শেষ পর্যন্ত দেখুন
আমার চোখে|সোনার বাংলা|প্রিয় দেশ
দেখতে থাকুন|গল্প এখনো বাকি|পরের অংশ আসছে
চলুন যাই|ঘুরে আসি|নতুন জায়গায়
এক নজরে|পুরো ঘটনা|সহজ ভাষায়
মন থেকে|ভালোবাসি|সবাইকে
হয়ে গেল|দারুণ কাজ|ধন্যবাদ সবাইকে`)],
  ['Bangla Sale', T(`সীমিত সময়|৫০% ছাড়|আজই অর্ডার করুন
শুধু আজ|মেগা অফার|স্টক শেষ হওয়ার আগে
একটা কিনলে|একটা ফ্রি|অফার চলছে
সারা দেশে|ফ্রি ডেলিভারি|হাতে পেয়ে টাকা দিন
এখন মাত্র|৪৯৯ টাকা|আগের দাম ৯৯৯
নতুন এসেছে|শীতের কালেকশন|সীমিত পিস
ঈদ উপলক্ষে|বিশাল ছাড়|পুরো পরিবারের জন্য
গ্রাহকের পছন্দ|সেরা বিক্রি|নিজে যাচাই করুন
অর্ডার করতে|ইনবক্স করুন|সাথে সাথে উত্তর
শেষ সুযোগ|আর মাত্র ২ দিন|দেরি করবেন না
পাইকারি দামে|ঘরে বসে কিনুন|আসল পণ্য
উদ্বোধনী অফার|নতুন দোকান|সবাইকে স্বাগতম`)],
  ['Bangla Vlog', T(`আমার|একটা দিন|সকাল থেকে রাত
চলো যাই|গ্রামের বাড়ি|মাটির টানে
ভ্রমণ ডায়েরি|কক্সবাজার|সাগরের কাছে
মেঘের দেশ|সাজেক ভ্যালি|প্রথম দিন
আজকের ভ্লগ|বন্ধুদের সাথে|আড্ডা আর হাসি
নতুন সকাল|শুভ সকাল|দিনটা সুন্দর হোক
রাতের শহর|ঢাকা|আলো আর মানুষ
পরিবারের সাথে|ছুটির দিন|একটু সময়
পথে পথে|বাইক ট্রিপ|পর্ব ১
দিন শেষে|শুভ রাত্রি|কাল আবার দেখা হবে
আমার ঘর|নতুন সাজ|আগে আর পরে
বৃষ্টির দিনে|এক কাপ চা|জানালার পাশে`)],
  ['Bangla Islamic', T(`পবিত্র|জুম্মা মোবারক|দোয়ায় রাখবেন
আসসালামু আলাইকুম|শান্তি বর্ষিত হোক|আপনার উপর
আল্লাহর উপর|ভরসা রাখুন|সব সহজ হবে
সবাইকে|ঈদ মোবারক|তাকাব্বালাল্লাহু মিন্না
রহমতের মাস|রমজান মোবারক|সিয়াম ও সংযম
আজকের|ছোট্ট আমল|প্রতিদিন করুন
নামাজের|সময় হয়েছে|কাজ একটু পরে
সব অবস্থায়|আলহামদুলিল্লাহ|কৃতজ্ঞ থাকুন
মায়ের দোয়া|সবচেয়ে বড় সম্পদ|খেয়াল রাখুন
সুন্দর কথা|মন ভালো করে|আজ কাউকে বলুন
ভুল হলে|তওবার দরজা খোলা|ফিরে আসুন
শেষ রাতে|তাহাজ্জুদ|নীরব দোয়ার সময়`)],
  ['Bangla Festival', T(`১৪৩৪|শুভ নববর্ষ|এসো হে বৈশাখ
শুভ|জন্মদিন|অনেক ভালোবাসা
১৬ ডিসেম্বর|মহান বিজয় দিবস|বীরদের জানাই শ্রদ্ধা
২৬ মার্চ|স্বাধীনতা দিবস|আমার বাংলাদেশ
২১ ফেব্রুয়ারি|অমর একুশে|ভাষার জন্য ভালোবাসা
শারদীয়|শুভেচ্ছা|আনন্দে কাটুক দিন
নতুন জীবনের|শুভ বিবাহ|দুজনের জন্য দোয়া
অভিনন্দন|তুমি পেরেছ|আমরা গর্বিত
পহেলা ফাল্গুন|বসন্ত এসেছে|ফুলে ফুলে
শুভ বড়দিন|আলোর উৎসব|সবার সাথে
গায়ে হলুদ|আনন্দের দিন|ছবি আর গান
নতুন বছর|২০২৭|নতুন স্বপ্ন`)],
  ['Bangla News', T(`এইমাত্র পাওয়া|ব্রেকিং নিউজ|বিস্তারিত আসছে
আজকের|প্রধান খবর|এক মিনিটে
সরাসরি|লাইভ|ঘটনাস্থল থেকে
বিশেষ|প্রতিবেদন|আমাদের প্রতিনিধি
আবহাওয়া|আজ বৃষ্টি হতে পারে|ছাতা সঙ্গে রাখুন
খেলার খবর|দারুণ জয়|পুরো ম্যাচের হিসাব
তথ্য যাচাই|সত্য না গুজব?|শেষ পর্যন্ত দেখুন
জরুরি|ঘোষণা|সবার জানা দরকার
সাক্ষাৎকার|মুখোমুখি|বিশেষ অতিথি
আজকের|বাজার দর|কেনার আগে দেখুন
সংক্ষেপে|সারা দিনের খবর|রাত ৯টা
প্রযুক্তি|নতুন ফোন এলো|দাম কত?`)],
  ['Bangla Story', T(`গল্পের নাম|দাদার খাতা|পর্ব ১
অনেক দিন আগে|এক গ্রামে|একটা ছেলে ছিল
তারপর|হঠাৎ একদিন|সব বদলে গেল
পরের পর্বে|কী হবে?|চোখ রাখুন
সত্যি ঘটনা|অবলম্বনে|নাম বদলানো হয়েছে
দশ বছর পর|ফিরে এলো|নিজের ঠিকানায়
শেষ|কিন্তু গল্প চলবে|আমাদের সাথে থাকুন
মা বললেন|সাবধানে যাস|বাবা
সেই রাতে|কেউ একজন ছিল|দরজার ওপাশে
প্রবাসের|১২ বছর|একটা চিঠি
বন্ধু মানে|পাশে থাকা|সব সময়
মনে পড়ে|ছোটবেলা|মাঠের বিকেল`)],
  ['Bangla Food', T(`আজকের রান্না|কাচ্চি বিরিয়ানি|ঘরোয়া স্বাদে
মায়ের হাতের|ভুনা খিচুড়ি|সাথে ইলিশ
রাস্তার খাবার|ফুচকা!|ঝাল একটু বেশি
শীতের|ভাপা পিঠা|গরম গরম
মাত্র ১০ মিনিটে|সহজ রেসিপি|নতুনদের জন্য
খেয়ে বলছি|দারুণ স্বাদ|১০ এ ১০
উপকরণ|যা যা লাগবে|লিখে রাখুন
চায়ের আড্ডা|এক কাপ চা|দুই বন্ধু
নতুন রেস্টুরেন্ট|খেতে গেলাম|দাম আর স্বাদ
মিষ্টি মুখ|রসমালাই|কুমিল্লার আসল
ঝাল ঝাল|মাংস ভুনা|পরোটার সাথে
স্বাস্থ্যকর|সকালের নাস্তা|সারা দিন শক্তি`)],
  ['Bangla Quotes', T(`মনে রেখো|তুমি পারবে|থেমো না
আজ কষ্ট|কাল সাফল্য|ধৈর্য ধরো
ছোট শুরু|বড় স্বপ্ন|প্রতিদিন একটু
হার মানা|শেষ কথা নয়|আবার চেষ্টা করো
নিজেকে|বিশ্বাস করো|বাকিটা সময় বলবে
সময়|কারও জন্য থামে না|কাজে লাগাও
ভালো মানুষ|হওয়াটাই আসল|বাকি সব পরে
চুপচাপ|কাজ করে যাও|ফল কথা বলবে
ভয় পেলে|আরও এক ধাপ|সামনে যাও
জীবন|একটাই|সুন্দর করে বাঁচো
শেখার|কোনো বয়স নেই|আজই শুরু
যা আছে|তাতেই খুশি|মন হালকা রাখো`)],
  ['Bangla Social', T(`নতুন ভিডিও পেতে|সাবস্ক্রাইব করুন|বেল বাটন চাপুন
ভালো লাগলে|লাইক দিন|শেয়ার করুন
আমাদের পেজ|ফলো করুন|প্রতিদিন নতুন কিছু
আপনার মত|কমেন্টে জানান|সব পড়ি আমরা
বন্ধুকে|ট্যাগ করুন|যার দরকার
লিংক আছে|প্রথম কমেন্টে|দেখে নিন
পরে দেখতে|সেভ করে রাখুন|কাজে লাগবে
দেখার জন্য|ধন্যবাদ|আবার দেখা হবে
যোগাযোগ|হোয়াটসঅ্যাপ করুন|যেকোনো সময়
আজ রাত ৯টায়|লাইভে আসছি|প্রশ্ন নিয়ে থাকুন
উত্তর দিন|হ্যাঁ না কি না?|কমেন্ট করুন
আমাদের|পরিবারে স্বাগতম|নতুন সদস্য`)],
  ['Bangla Title', T(`পর্ব|এক|শুরুর কথা
উপস্থাপনায়|আপনার নাম|প্রতিষ্ঠানের নাম
নিবেদন করছে|আমাদের চ্যানেল|একটি নতুন ধারাবাহিক
অধ্যায় ২|পথের খোঁজে|ভ্রমণ কাহিনি
প্রামাণ্যচিত্র|নদী ও মানুষ|২০২৬
ধাপ ১|প্রস্তুতি|খাতা কলম নিন
আজকের বিষয়|সহজ হিসাব|সবার জন্য
পরিচালনা|আপনার নাম|চিত্রগ্রহণ
সমাপ্ত|দেখা হবে আবার|ধন্যবাদ
প্রথম অংশ|সূচনা|মন দিয়ে শুনুন
বিশেষ পর্ব|মুখোমুখি|অতিথি
শিরোনাম|এখানে লিখুন|ছোট করে`)],
  ['Bangla Education', T(`আজকের ক্লাস|পদার্থবিজ্ঞান|অধ্যায় ১
পরীক্ষার আগে|এটা দেখো|নম্বর বাড়বে
মনে রাখার|সহজ কৌশল|এক মিনিটে
প্রশ্ন ১|উত্তর কী হবে?|থামিয়ে ভাবো
সূত্র|মুখস্থ নয়, বুঝে|উদাহরণসহ
ইংরেজি শিখি|প্রতিদিন ৫টা শব্দ|আজ দিন ১
ভর্তি প্রস্তুতি|রুটিন|প্রতিদিন ৩ ঘণ্টা
ভুল যেখানে|সেখানেই শেখা|আবার চেষ্টা
কম্পিউটার|একদম শুরু থেকে|ফ্রি কোর্স
সাধারণ জ্ঞান|জানো কি?|কমেন্টে উত্তর
গণিত|মজার অঙ্ক|সময় ৩০ সেকেন্ড
ফল প্রকাশ|অভিনন্দন|সবাইকে`)],
];
// English sections: small lines above and below, used with the section's own words (texttpldata.js)
const P = (up, down) => [up.split('/'), down.split('/')];
export const POOLS = {
  Trending: P('NOW/THE MOMENT/MUST WATCH/HERE IT IS', 'watch till the end/you will love it/save this one/part one'), Christmas: P('SEASON OF JOY/25 DECEMBER/WITH LOVE/HO HO HO', 'to you and your family/peace and warmth/let it snow/winter 2026'), 'Vision Board': P('THIS YEAR/2027/MY PLAN/DREAM', 'one step a day/write it down/make it real/no excuses'), Classic: P('PRESENTING/VOLUME 1/SINCE 2026/A STORY', 'your subtitle here/directed by you/chapter one/the beginning'), NEW: P('JUST IN/FRESH/FIRST LOOK/NOW LIVE', 'see it first/out today/tap to watch/do not miss it'), Hits: P('TOP PICK/WAIT FOR IT/NUMBER 1/BIG', 'did you see that?/one more time/best of the week/turn it up'), Ducky: P('HELLO/SO CUTE/YAY/LITTLE ONE', 'splish splash/be happy/sunny day/hug time'), Icons: P('TAP/CHECK/HERE/LOOK', 'link in bio/save for later/right here/one tap'), Title: P('EPISODE 01/A FILM BY/THE STORY OF/INTRODUCING', 'your name here/subtitle here/season one/watch now'), '3D': P('LEVEL/FULL/REAL/HEAVY', 'solid look/full power/no limits/stand out'), Retro: P('BACK TO/SIDE A/EST. 1986/PLAY', 'good old days/rewind it/on tape/stereo sound'), Advertisement: P('LIMITED TIME/TODAY ONLY/HURRY/SPECIAL', 'order now/while stock lasts/free delivery/shop the look'), 'Social media': P('HEY YOU/DO NOT FORGET TO/STAY CLOSE/JOIN US', 'new video every week/see you there/it helps a lot/thank you'), Vlog: P('DAY IN MY LIFE/WITH ME/VLOG/THIS WEEK', 'come along/episode 12/just a normal day/slow living'), Tag: P('TAG/TOPIC/TREND/FIND', 'more like this/follow the tag/post yours/join in'), Chapter: P('PART/BOOK ONE/NOW/NEXT', 'how it began/the road/what we learned/the end is near'), Daily: P('TODAY/A LITTLE/NOTE TO SELF/RIGHT NOW', 'take it slow/one thing at a time/you got this/small wins'), Travel: P('NEXT STOP/POSTCARD FROM/ROAD TO/LOST IN', 'day one/worth the trip/bag packed/window seat'), Autumn: P('GOLDEN/SEASON OF/HELLO/COZY', 'leaves and tea/soft light/warm scarf/slow days'), Life: P('REMEMBER/ALWAYS/BE KIND/BREATHE', 'one day at a time/it gets better/keep it simple/with love'), Makeup: P('GET READY/STEP BY STEP/SOFT/FULL', 'before and after/easy at home/my routine/five minutes'), Spark: P('SHINE/PURE/BRIGHT/GOLD', 'made to glow/light it up/night edition/feel it'), Music: P('NOW PLAYING/LIVE/VOL. 1/SOUND ON', 'artist name/feel the beat/on repeat/out now'), Sports: P('MATCH DAY/ROUND 1/FULL TIME/GAME ON', 'home vs away/no days off/give it all/what a game'), Festival: P('WARM WISHES/HAPPY/WITH LOVE/CELEBRATE', 'from our family/joy and peace/together again/enjoy the day'), Caption: P('NOTE/FACT/QUICK TIP/READ', 'more in the caption/save this/think about it/true story'), Message: P('1 NEW/FROM ME/HEY/PSST', 'read it now/sent with love/reply soon/just saying'), Game: P('PLAYER 1/STAGE 3/READY?/FINAL', 'press start/new high score/one life left/next round'), News: P('LIVE/TOP STORY/UPDATE/REPORT', 'more details soon/from our desk/what we know/tonight at 9'), Time: P('IT IS/AFTER/STILL/ONLY', 'time flies/a moment later/right on time/the wait is over'), Technology: P('NEW TECH/HANDS ON/VERSION 2.0/INSIDE', 'worth it?/full review/how it works/tips and tricks'), Food: P('HOMEMADE/TODAY WE COOK/FRESH/HOT', 'easy recipe/ten minutes/so good/try this'), Summer: P('SUNNY/HELLO/WAVES/GOOD VIBES', 'sun and sea/cold drinks/long days/no plans'), Kaomoji: P('HI/YAY/MOOD/HMM', 'that is me/today/so cute/lol'), Campus: P('CLASS OF 2027/LESSON 1/STUDY/SCHOOL', 'take notes/you can do it/exam week/ask me anything'), Pet: P('MEET/MY/GOOD/SLEEPY', 'best friend/treat please/so fluffy/nap time'), Outro: P('THAT IS ALL/UNTIL NEXT TIME/CREDITS/BYE', 'see you soon/like and follow/thanks for your time/more to come'),
};
