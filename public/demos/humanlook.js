/* 🔒 Dec 16 2026 13:43 (owner OK, mockup human-design-mockup.png): DEMO shops that look made by people, not a template.
   Only for demo shops that have an entry in H below (live/customer shops are never touched — their own real data shows).
   Home page of such a demo: who we are line + facts (rating, hours, delivery time) · "today's special" photo with a price
   sticker · round category photos · "most ordered" list with a short Bangla description and "+ নিন" · a real-sounding
   review · "আমাদের কথা" note from the owner · then the normal grid and trust row. Each shop keeps its own look ('kind').
   All names, reviews and notes here are SAMPLE text for the demo; a new shop never gets them (StartStorePage copies only
   products/categories). Own file; store-app.js home() calls window.__human.home(c) when window.__human.has(key).
   Add one shop at a time: FoodBazaar first (owner: "প্রথমে FoodBazaar"). Dec 17 2026 12:45 owner OK on FoodBazaar → all 16 demo shops,
   each with its own words (allLabel, rvTitle, moreTitle, btn, go). */
(function () {
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var BN = '০১২৩৪৫৬৭৮৯';
  function bnNum(n) { return Number(n).toLocaleString('en-IN').replace(/\d/g, function (d) { return BN[d]; }); }
  var H = {
    foodbazaar: {
      kind: 'menu', font: 'Georgia,"Noto Serif Bengali",serif', bg: '#fffaf3', line: '#f0e6d8',
      who: 'মিরপুর ১০-এর রান্নাঘর · ২০১৯ থেকে',
      facts: ['⭐ ৪.৮ · ১,২৪০ রিভিউ', '🕙 সকাল ১১টা – রাত ১১টা', '🛵 ৩০–৪৫ মিনিট'],
      special: { p: 1, tag: 'আজকের স্পেশাল', title: 'ডাবল চিজ বার্গার, হাতে বানানো বান', sticker: 'আজ শুধু' },
      catBn: { Burger: 'বার্গার', Pizza: 'পিৎজা', 'Fried Chicken': 'ফ্রাইড চিকেন', Biryani: 'বিরিয়ানি', Drinks: 'ড্রিংকস', Desserts: 'ডেজার্ট' },
      listTitle: 'সবচেয়ে বেশি অর্ডার হয়',
      list: [
        [0, 'ক্লাসিক বিফ বার্গার', '১৫০ গ্রাম বিফ প্যাটি, লেটুস, টমেটো আর আমাদের নিজের সস', 'বেস্টসেলার'],
        [1, 'ডাবল চিজ বার্গার', 'দুই পরত বিফ, গলানো চেডার, ক্যারামেল পেঁয়াজ'],
        [8, 'কাচ্চি বিরিয়ানি', 'খাসির মাংস, আলু আর সুগন্ধি চাল — দমে রান্না', 'শুক্রবার বেশি চলে'],
        [5, 'ফ্রাইড চিকেন প্লেটার', '৪ পিস মুচমুচে চিকেন, ফ্রাই আর গার্লিক সস'],
        [3, 'চিজ পিৎজা ১০"', 'মোজারেলা চিজ, টমেটো সস, পাতলা ক্রাস্ট'],
        [10, 'কোল্ড কফি', 'বরফ দেওয়া ঘন কফি, উপরে ক্রিম'],
      ],
      reviews: [
        ['★★★★★', 'গরম গরম পেয়েছি, ৩৫ মিনিটে চলে এসেছে। বান টা খুব নরম।', 'রাকিব হাসান, উত্তরা · ২ দিন আগে'],
        ['★★★★☆', 'কাচ্চিটা ভালো ছিল, মাংস নরম। পরের বার একটু বেশি আলু দিলে খুশি হব 🙂', 'নুসরাত জাহান, মিরপুর ২ · ১ সপ্তাহ আগে'],
      ],
      note: ['আমাদের কথা', 'প্রতিদিন সকালে বাজার থেকে তাজা মাংস আনি, ফ্রোজেন কিছু রাখি না। খাবার পছন্দ না হলে ফোন দিন, বদলে দেব।', '— করিম ভাই, মালিক'],
    },
    fashionhub: {
      kind: 'fashion', font: '"Hind Siliguri",system-ui,sans-serif', bg: '#fafafa', line: '#ececec',
      who: 'ধানমন্ডির ছোট্ট কাপড়ের দোকান · নিজেদের সেলাই ঘর',
      facts: ['⭐ ৪.৭ · ৮৬০ রিভিউ', '📏 সাইজ না মিললে বদল', '🚚 ঢাকায় ২৪ ঘণ্টায়'],
      special: { p: 24, tag: 'এই সপ্তাহের নতুন', title: 'ওভারসাইজড বেইজ হুডি, শীতের জন্য', sticker: 'নতুন দাম' },
      catBn: { 'T-Shirts': 'টি-শার্ট', 'Polo Shirts': 'পোলো', Shirts: 'শার্ট', Hoodies: 'হুডি', Jeans: 'জিন্স' },
      listTitle: 'সবচেয়ে বেশি বিক্রি', allLabel: 'সব কাপড় ›', rvTitle: 'যারা পরেছেন', moreTitle: 'আরও কালেকশন',
      list: [
        [0, 'সাদা কটন টি-শার্ট', '১৮০ জিএসএম সুতি, ধোয়ার পরেও আকার ঠিক থাকে', 'বেস্টসেলার'],
        [10, 'ড্রপ শোল্ডার টি', 'ঢিলেঢালা কাট, কলেজ আর আড্ডার জন্য'],
        [3, 'ক্লাসিক পোলো শার্ট', 'পিকে কাপড়, কলারে শক্ত বোতাম'],
        [17, 'সাদা ফরমাল শার্ট', 'অফিসের জন্য, সহজে ভাঁজ পড়ে না', 'অফিসের প্রিয়'],
        [5, 'সাদা হুডি', 'ভেতরে নরম ফ্লিস, শীতে আরাম'],
        [7, 'স্লিম ফিট নীল জিন্স', 'হালকা স্ট্রেচ, সারাদিন পরেও আরাম'],
      ],
      reviews: [
        ['★★★★★', 'সাইজ চার্ট দেখে নিয়েছি, একদম মাপমতো হয়েছে। কাপড়টা মোটা আর ভালো।', 'তানভীর আহমেদ, মোহাম্মদপুর · ৩ দিন আগে'],
        ['★★★★☆', 'হুডিটা সুন্দর, তবে রংটা ছবির চেয়ে একটু হালকা। আরামদায়ক 🙂', 'সাদিয়া ইসলাম, বনানী · ১ সপ্তাহ আগে'],
      ],
      note: ['আমাদের কথা', 'প্রতিটা কাপড় নিজেরা হাতে দেখে প্যাক করি। সাইজ না মিললে ৭ দিনের মধ্যে বদলে দিই, কোনো প্রশ্ন ছাড়া।', '— রাফি, মালিক'],
    },
    sotadari: {
      kind: 'grocery', font: '"Hind Siliguri",system-ui,sans-serif', bg: '#f7fbf3', line: '#e3eed8',
      who: 'সাভারের খামার থেকে সরাসরি · প্রতিদিন ভোরে তোলা',
      facts: ['⭐ ৪.৮ · ২,১০০ রিভিউ', '🌅 সকাল ৭টা – রাত ১০টা', '🛵 একই দিনে ডেলিভারি'],
      special: { p: 2, tag: 'আজকের তাজা বাক্স', title: 'পরিবারের সবজি বাক্স, আজ ভোরে তোলা', sticker: 'আজকের দাম' },
      catBn: { Vegetables: 'সবজি', Fruits: 'ফল', Groceries: 'মুদি' },
      listTitle: 'সবাই প্রতি সপ্তাহে নেয়', allLabel: 'সব পণ্য ›', rvTitle: 'যারা নিয়েছেন', moreTitle: 'আরও বাজার', btn: '+ ব্যাগে',
      list: [
        [0, 'আলু ১ কেজি', 'মুন্সিগঞ্জের আলু, ভাজি আর তরকারি দুটোতেই ভালো', 'রোজকার'],
        [11, 'টমেটো ১ কেজি', 'লাল টকটকে, সালাদ আর ঝোলের জন্য'],
        [1, 'মিক্সড সবজি প্যাক', 'গাজর, বরবটি, ফুলকপি — কেটে রাঁধলেই হয়'],
        [13, 'মিনিকেট চাল ৫ কেজি', 'ঝরঝরে ভাত, নতুন বস্তা থেকে'],
        [15, 'মসুর ডাল ১ কেজি', 'দেশি ছোট দানা, তাড়াতাড়ি সেদ্ধ হয়'],
        [5, 'কমলা ১ কেজি', 'মিষ্টি আর রসালো, বাচ্চাদের টিফিনে'],
      ],
      reviews: [
        ['★★★★★', 'সবজি একদম তাজা ছিল, পাতা পর্যন্ত সবুজ। দাম বাজারের মতোই।', 'শাহানা পারভীন, আশুলিয়া · গতকাল'],
        ['★★★★☆', 'চাল ভালো, শুধু ডেলিভারি একটু দেরি হয়েছিল বৃষ্টির জন্য।', 'মাসুদ রানা, সাভার · ৫ দিন আগে'],
      ],
      note: ['আমাদের কথা', 'আমরা নিজেরাই কৃষকের কাছ থেকে কিনি, মাঝে দালাল নেই। পচা বা নষ্ট কিছু পেলে ছবি পাঠান, টাকা ফেরত।', '— জামাল ভাই, সদাই ঘর'],
    },
    shopshotoi: {
      kind: 'market', font: '"Hind Siliguri",system-ui,sans-serif', bg: '#f8fafc', line: '#e5e7eb',
      who: 'উত্তরার অনলাইন দোকান · প্রতিটা জিনিস হাতে পরীক্ষা করে পাঠাই',
      facts: ['⭐ ৪.৬ · ৯৮০ রিভিউ', '🔁 ৭ দিনে বদল', '💵 ক্যাশ অন ডেলিভারি'],
      special: { p: 0, tag: 'এই মাসের সেরা দাম', title: 'ওয়্যারলেস ইয়ারবাডস প্রো, প্রায় অর্ধেক দামে', sticker: 'স্টক সীমিত' },
      catBn: { Audio: 'অডিও', Watches: 'ঘড়ি', Computers: 'কম্পিউটার', 'Home & Living': 'ঘর সাজানো', Beauty: 'বিউটি' },
      listTitle: 'মানুষ যা বারবার কেনে', allLabel: 'সব পণ্য ›', rvTitle: 'কেনার পর যা বললেন', moreTitle: 'আরও পণ্য', btn: '+ কার্টে',
      list: [
        [0, 'ওয়্যারলেস ইয়ারবাডস প্রো', 'এক চার্জে ৬ ঘণ্টা, কেসে আরও ২০ ঘণ্টা', 'বেস্টসেলার'],
        [4, 'স্মার্ট ওয়াচ সিলভার', 'হার্ট রেট, ঘুম, ধাপ গোনে · বাংলা নোটিফিকেশন'],
        [17, 'ওয়্যারলেস মাউস', 'শব্দহীন ক্লিক, এক ব্যাটারিতে মাসের পর মাস'],
        [22, 'মডার্ন দেয়াল ঘড়ি', 'টিক টিক শব্দ নেই, শোবার ঘরে ঘুম ভাঙাবে না'],
        [9, 'টবসহ ইনডোর প্ল্যান্ট', 'কম রোদে বাঁচে, সপ্তাহে একবার পানি'],
        [29, 'সানস্ক্রিন SPF ৫০', 'চটচটে না, মেকআপের নিচেও দেওয়া যায়'],
      ],
      reviews: [
        ['★★★★★', 'ইয়ারবাডস খুলে দেখে নিয়েছি ডেলিভারি ম্যানের সামনেই। আওয়াজ পরিষ্কার।', 'আরিফ হোসেন, টঙ্গী · ২ দিন আগে'],
        ['★★★★☆', 'ঘড়িটা দেখতে দামি লাগে। স্ট্র্যাপটা আরেকটু নরম হলে ভালো হতো।', 'মিম আক্তার, উত্তরা · ১ সপ্তাহ আগে'],
      ],
      note: ['আমাদের কথা', 'নকল জিনিস বেচি না। পাঠানোর আগে প্রতিটা ইলেকট্রনিক চালু করে দেখি। সমস্যা হলে সরাসরি আমাকে ফোন দিন।', '— সজীব, মালিক'],
    },
    homenest: {
      kind: 'furniture', font: 'Georgia,"Noto Serif Bengali",serif', bg: '#fbf8f4', line: '#ece4d9',
      who: 'মিরপুরের কাঠের কারখানা · ২০১৫ থেকে নিজেরা বানাই',
      facts: ['⭐ ৪.৮ · ৪২০ রিভিউ', '🪚 সেগুন ও গামারি কাঠ', '🚚 ঢাকায় ফ্রি ফিটিং'],
      special: { p: 11, tag: 'শোরুমের প্রিয়', title: 'এল-শেপ ধূসর সোফা, বসার ঘর ভরে যাবে', sticker: 'ফ্রি ডেলিভারি' },
      catBn: { Sofas: 'সোফা', Dining: 'ডাইনিং', Chairs: 'চেয়ার', Office: 'অফিস', Decor: 'সাজসজ্জা' },
      listTitle: 'সবচেয়ে বেশি অর্ডার', allLabel: 'সব ফার্নিচার ›', rvTitle: 'যাদের বাসায় আছে', moreTitle: 'আরও ফার্নিচার', btn: '+ নিন',
      list: [
        [0, 'সবুজ ফ্যাব্রিক সোফা ৩ সিট', 'ভেতরে মোটা ফোম, কাভার খুলে ধোয়া যায়', 'বেশি বিক্রি'],
        [14, '৬ সিটের ওক ডাইনিং সেট', 'পুরো কাঠের টেবিল, ৬টা গদি চেয়ার'],
        [4, 'হলুদ অ্যাকসেন্ট চেয়ার', 'জানালার পাশে বই পড়ার কোণের জন্য'],
        [21, 'অফিস ডেস্ক ৪ ফুট', 'ড্রয়ারসহ, ঘরে বসে কাজের জন্য'],
        [24, '৫ তাকের বুকশেলফ', 'মজবুত কাঠ, দেয়ালে আটকানোর ব্যবস্থা'],
        [26, 'গোল দেয়াল আয়না', 'পিতলের ফ্রেম, ছোট ঘরও বড় দেখায়'],
      ],
      reviews: [
        ['★★★★★', 'সোফা নিজেরা এসে ফিট করে দিয়ে গেছে। কাপড়টা দেখতে ছবির মতোই।', 'রেহানা চৌধুরী, পল্লবী · ১ সপ্তাহ আগে'],
        ['★★★★☆', 'ডাইনিং টেবিল খুব মজবুত। ডেলিভারি এক দিন পিছিয়েছিল, আগে ফোন করে জানিয়েছিল।', 'কামরুল হাসান, শ্যামলী · ২ সপ্তাহ আগে'],
      ],
      note: ['আমাদের কথা', 'আমাদের কারখানায় এসে কাঠ নিজের চোখে দেখে যেতে পারেন। মাপ বলে দিলে আপনার ঘরের মতো করে বানিয়ে দিই।', '— হাবিব মিস্ত্রি, কারখানার মালিক'],
    },
    medicare: {
      kind: 'pharmacy', font: '"Hind Siliguri",system-ui,sans-serif', bg: '#f5fbfb', line: '#dcefef',
      who: 'রেজিস্টার্ড ফার্মেসি · মোহাম্মদপুর · ফার্মাসিস্ট আছেন',
      facts: ['⭐ ৪.৯ · ১,৬৫০ রিভিউ', '🕘 সকাল ৮টা – রাত ১২টা', '📄 প্রেসক্রিপশনের ওষুধ ছবি দেখে'],
      special: { p: 26, tag: 'বাসায় রাখার মতো', title: 'ডিজিটাল বিপি মনিটর, বাসায় নিজেই মাপুন', sticker: '১ বছর ওয়ারেন্টি' },
      catBn: { Medicine: 'ওষুধ', OTC: 'সাধারণ ওষুধ', Vitamins: 'ভিটামিন', 'Personal Care': 'যত্ন', Devices: 'যন্ত্র' },
      listTitle: 'প্রতিদিন যা বেশি লাগে', allLabel: 'সব পণ্য ›', rvTitle: 'যারা নিয়েছেন', moreTitle: 'আরও পণ্য', btn: '+ কার্টে',
      list: [
        [0, 'প্যারাসিটামল ৫০০ মি.গ্রা.', 'জ্বর আর ব্যথায় · পাতা হিসেবে', 'সবসময় লাগে'],
        [13, 'ওরস্যালাইন (১০ প্যাকেট)', 'ডায়রিয়া আর গরমে পানিশূন্যতায়'],
        [2, 'ভিটামিন সি ৫০০ মি.গ্রা.', '৩০টা ট্যাবলেট, রোজ একটা'],
        [25, 'ডিজিটাল থার্মোমিটার', '১০ সেকেন্ডে জ্বর মাপে, বিপ শব্দ দেয়'],
        [27, 'পালস অক্সিমিটার', 'আঙুলে লাগালেই অক্সিজেন আর পালস'],
        [21, 'হ্যান্ড স্যানিটাইজার ২৫০ মি.লি.', '৭০% অ্যালকোহল, ব্যাগে রাখা যায়'],
      ],
      reviews: [
        ['★★★★★', 'রাত ১০টায় অর্ডার দিয়েছিলাম, ১ ঘণ্টায় ওষুধ এসেছে। মেয়াদ দেখে নিয়েছি, ঠিক আছে।', 'নাজমুল হক, লালমাটিয়া · ৩ দিন আগে'],
        ['★★★★★', 'আব্বার বিপি মেশিন নিয়েছি, ফোনে কীভাবে ব্যবহার করতে হয় বুঝিয়ে দিয়েছে।', 'ফারজানা ইয়াসমিন, আদাবর · ১ সপ্তাহ আগে'],
      ],
      note: ['আমাদের কথা', 'প্রেসক্রিপশনের ওষুধ ডাক্তারের লেখা ছবি দেখে তবেই দিই। কোন ওষুধ কখন খাবেন বুঝতে না পারলে ফোন করুন, ফার্মাসিস্ট বুঝিয়ে দেবেন।', '— ফার্মাসিস্ট শামীম আহমেদ'],
    },
    printpack: {
      kind: 'packaging', font: '"Hind Siliguri",system-ui,sans-serif', bg: '#fafaf7', line: '#e7e5dc',
      who: 'আরামবাগের প্রেস · ছোট অনলাইন ব্যবসার প্যাকেজিং',
      facts: ['⭐ ৪.৭ · ৫৪০ রিভিউ', '🖨️ ৩–৫ দিনে প্রিন্ট', '🎨 ডিজাইন ফ্রি'],
      special: { p: 7, tag: 'অনলাইন দোকানের পছন্দ', title: 'ক্রাফট মেইলার বক্স, আপনার লোগো সহ', sticker: '৫০ পিস' },
      catBn: { Stickers: 'স্টিকার', Labels: 'লেবেল', 'Paper Bags': 'ব্যাগ', Boxes: 'বক্স', Cards: 'কার্ড', 'Tape & Wrap': 'টেপ' },
      listTitle: 'ব্যবসায়ীরা যা বেশি নেন', allLabel: 'সব পণ্য ›', rvTitle: 'যারা প্রিন্ট করিয়েছেন', moreTitle: 'আরও প্যাকেজিং', btn: '+ অর্ডার',
      list: [
        [0, 'ডাই-কাট লোগো স্টিকার (১০০)', 'আপনার লোগোর আকারে কাটা, পানিতে নষ্ট হয় না', 'বেশি অর্ডার'],
        [2, 'থ্যাংক ইউ স্টিকার (২০০)', 'প্যাকেটে লাগালে কাস্টমার খুশি হয়'],
        [3, 'হাতলওয়ালা ক্রাফট ব্যাগ (১০০)', 'মোটা কাগজ, ৩ কেজি পর্যন্ত নেয়'],
        [10, 'ভিজিটিং কার্ড ম্যাট (৫০০)', '৩৫০ জিএসএম, হাতে নিলেই ভারী লাগে'],
        [12, 'ব্র্যান্ড প্যাকিং টেপ (৬ রোল)', 'টেপেই আপনার নাম, প্যাকেট খোলা ধরা পড়ে'],
        [20, 'শিপিং লেবেল A6 (৫০০)', 'কুরিয়ারের ঠিকানা লেখার জন্য, আঠা শক্ত'],
      ],
      reviews: [
        ['★★★★★', 'আমার কাপড়ের পেজের জন্য স্টিকার আর ব্যাগ নিয়েছি, প্রিন্ট একদম পরিষ্কার।', 'নুসরাত, পেজের মালিক, মিরপুর · ১ সপ্তাহ আগে'],
        ['★★★★☆', 'বক্স ভালো, লোগোর রং আরেকটু গাঢ় চাইলে আগে বলতে হয় — পরেরবার বলব।', 'রিয়াজ, অনলাইন শপ, চট্টগ্রাম · ২ সপ্তাহ আগে'],
      ],
      note: ['আমাদের কথা', 'প্রিন্টের আগে আপনাকে নমুনা ছবি পাঠাই, আপনি ঠিক বললে তবেই ছাপি। ভুল আমাদের হলে আবার ছেপে দিই।', '— মিজান, প্রেসের মালিক'],
    },
    // 🔒 Dec 26 2026 22:35 (owner): household shop in Printghor's place. No made-up reviews or ratings here.
    thalabati: {
      kind: 'homeware', font: '"Hind Siliguri",system-ui,sans-serif', bg: '#f7fbfa', line: '#dcebe8',
      who: 'কাপ, প্লেট, গ্লাস, মাটির জিনিস · রোজকার ব্যবহার আর ঘর সাজানো',
      facts: ['📦 ভাঙার জিনিস শক্ত প্যাকেটে', '🔁 পথে ভাঙলে বদলে দিই', '💵 হাতে পেয়ে টাকা'],
      special: { p: 9, tag: 'মেহমান এলে', title: 'ফুলেল টি-সেট, কেটলি সহ', sticker: '৬ জনের' },
      catBn: { 'Cups & Mugs': 'কাপ ও মগ', 'Plates & Bowls': 'প্লেট ও বাটি', 'Glasses & Jugs': 'গ্লাস ও জগ', Jars: 'জার', 'Plastic & Bottles': 'প্লাস্টিক', 'Trays & Spoons': 'ট্রে, চামচ', 'Home Decor': 'ঘর সাজানো', 'Clay Items': 'মাটির জিনিস', Showpieces: 'শোপিস', 'Wall Pictures': 'ছবি' },
      listTitle: 'রোজ যা লাগে', allLabel: 'সব পণ্য ›', moreTitle: 'আরও ঘরের জিনিস', btn: '+ নিন',
      list: [
        [0, 'ফুলেল কাপ-পিরিচ (৬ সেট)', 'সকাল-বিকালের চায়ের জন্য, হালকা আর সুন্দর'],
        [1, 'সাদা ডিনার প্লেট ১০ ইঞ্চি (৬টা)', 'ভাত-তরকারি সব ধরে, ধোয়া সহজ'],
        [2, 'পানির গ্লাস (৬টা)', 'রোজকার পানি, শরবত, লাচ্ছি'],
        [7, 'কাচের জগ ১.৫ লিটার', 'টেবিলে রাখলে সুন্দর দেখায়'],
        [10, 'মাটির কলস', 'গরমে পানি ঠান্ডা থাকে, ঘরের কোণেও মানায়', 'মাটির'],
        [11, 'মাটির প্লেট (২টা)', 'পান্তা-ইলিশ বা মেহমানের টেবিলে আলাদা সাজ', 'মাটির'],
        [13, 'কাঠের হাতি', 'বসার ঘরের তাকে রাখার শোপিস'],
        [12, 'ফ্রেমে বাঁধানো ফুলের ছবি', 'খালি দেয়াল ভরে দেয়'],
        [3, 'কাঠের ঢাকনার কাচের জার (৫টা)', 'চাল, ডাল, চিনি, মসলা গুছিয়ে রাখুন'],
        [4, 'রঙিন প্লাস্টিকের জার (৩টা)', 'পড়লে ভাঙে না, মুড়ি-বিস্কুট রাখার জন্য'],
      ],
      slides: [
        ['photo-1551051828-9ef7b1303a05', 'মেহমান এলে', 'ফুলেল টি-সেট, কেটলি সহ', '#/c/Cups%20%26%20Mugs', '৳২,৪৫০', '৬ জনের'],
        ['photo-1777613112814-0ffd5df34853', 'মাটির জিনিস', 'মাটির প্লেট, কলস, ডিনার সেট', '#/c/Clay%20Items', '৳২২০', 'থেকে শুরু'],
        ['photo-1739281468485-dfb4231a004d', 'ঘর সাজান', 'শোপিস আর দেয়ালের ছবি', '#/c/Showpieces', '৳৬৫০', 'থেকে শুরু'],
        ['photo-1686820740642-5a1fcd0300a9', 'রান্নাঘর গোছান', 'কাচের আর প্লাস্টিকের জার', '#/c/Jars', '৳১৯০', 'থেকে শুরু'],
        ['photo-1571987530791-58e3e7744d99', 'রোজকার টেবিল', 'প্লেট, বাটি, গ্লাস', '#/c/Plates%20%26%20Bowls', '', ''],
      ],
      strips: [
        ['গ্রামের ছোঁয়া', 'মাটির কলস, প্লেট আর হাঁড়ি', 'Clay Items', 'photo-1510828561531-05a3388f6d3d'],
        ['খালি দেয়াল', 'ফ্রেমে বাঁধানো ছবি', 'Wall Pictures', 'photo-1568842377941-63a9550044bf'],
        ['বসার ঘর', 'শোপিস', 'Showpieces', 'photo-1551754809-831e7bd2deed'],
      ],
      reviews: [],
      note: ['আমাদের কথা', 'কাচ, মাটি আর সিরামিকের জিনিস মোটা মোড়কে শক্ত বাক্সে পাঠাই। ডেলিভারির লোকের সামনে খুলে দেখুন, ভাঙা থাকলে জানান, বদলে দেব।', '— থালাবাটি'],
    },
    glowbeauty: {
      kind: 'beauty', font: 'Georgia,"Noto Serif Bengali",serif', bg: '#fff7f9', line: '#f6dfe6',
      who: 'বনানীর বিউটি কর্নার · শুধু আসল পণ্য',
      facts: ['⭐ ৪.৮ · ১,৩২০ রিভিউ', '✅ আসল পণ্যের গ্যারান্টি', '🎁 প্রতিটা অর্ডারে স্যাম্পল'],
      special: { p: 12, tag: 'এই মাসের কম্বো', title: 'স্কিনকেয়ার কম্বো — সিরাম, ক্রিম আর রোলার', sticker: 'সাশ্রয়' },
      catBn: { Makeup: 'মেকআপ', Skincare: 'স্কিনকেয়ার', 'Hair Care': 'চুলের যত্ন', Fragrance: 'সুগন্ধি', 'Body Care': 'শরীরের যত্ন', 'Combo Offers': 'কম্বো' },
      listTitle: 'সবার প্রিয়', allLabel: 'সব পণ্য ›', rvTitle: 'যারা ব্যবহার করছেন', moreTitle: 'আরও পণ্য', btn: '+ কার্টে',
      list: [
        [4, 'ভিটামিন সি ফেস সিরাম', 'রোজ সকালে ২-৩ ফোঁটা, ত্বক উজ্জ্বল দেখায়', 'বেস্টসেলার'],
        [0, 'ম্যাট লিপস্টিক (লাল)', 'সারাদিন থাকে, ঠোঁট শুকায় না'],
        [18, 'সানস্ক্রিন জেল SPF ৫০', 'হালকা জেল, সাদা দাগ পড়ে না'],
        [7, 'হেয়ার সিরাম ১০০ মি.লি.', 'জট ছাড়ায়, চুলে চকচকে ভাব'],
        [24, 'বডি মিস্ট ভ্যানিলা', 'মিষ্টি হালকা গন্ধ, কলেজ-অফিসে'],
        [34, 'ডেইলি স্কিনকেয়ার ট্রায়ো', 'ফেসওয়াশ, ময়েশ্চারাইজার, সানস্ক্রিন একসাথে'],
      ],
      reviews: [
        ['★★★★★', 'সিরামটা ৩ সপ্তাহ ব্যবহার করছি, দাগ কমেছে। বক্সে ছোট একটা স্যাম্পলও ছিল 🥰', 'তাসনিম জাহান, গুলশান · ৪ দিন আগে'],
        ['★★★★☆', 'লিপস্টিকের রং সুন্দর, তবে ছবির চেয়ে একটু গাঢ়।', 'রুমানা আক্তার, বাড্ডা · ১ সপ্তাহ আগে'],
      ],
      note: ['আমাদের কথা', 'আমি নিজে যে পণ্য ব্যবহার করে ভালো পাইনি, সেটা দোকানে রাখি না। কোনটা আপনার ত্বকে মানাবে জানতে চাইলে মেসেজ দিন।', '— নাবিলা, মালিক'],
    },
    // 🔒 Dec 27 2026 00:14 (owner): the gadget shop filled again (Gadgetbari, once Mobilebari). No made-up reviews or ratings.
    gadgetzone: {
      kind: 'electronics', font: '"Hind Siliguri",system-ui,sans-serif', bg: '#f6f8fb', line: '#e2e8f0',
      who: 'মোবাইল, হেডফোন, মাইক, ভিডিও লাইট · মোবাইলের সব এক্সেসরিজ',
      facts: ['🛡️ ওয়ারেন্টি কার্ড সহ', '📦 সিল করা বক্স', '💵 হাতে পেয়ে টাকা'],
      special: { p: 1, tag: 'নতুন গ্যাজেট', title: 'মোবাইল থেকে মাইক্রোফোন, সব এক দোকানে', sticker: 'ইয়ারবাডস' },
      catBn: { 'Mobile Phones': 'মোবাইল', 'Headphones & Earbuds': 'হেডফোন', 'Selfie & Video Lights': 'সেলফি, লাইট', Microphones: 'মাইক', 'Mobile Accessories': 'এক্সেসরিজ', 'Chargers & Cables': 'চার্জার', 'Power Banks': 'পাওয়ার ব্যাংক', 'Smart Watches': 'স্মার্ট ওয়াচ', Speakers: 'স্পিকার', Gaming: 'গেমিং', 'Computer & Storage': 'কম্পিউটার', 'CCTV & WiFi': 'সিসিটিভি' },
      listTitle: 'এখন যা বেশি চলছে', allLabel: 'সব গ্যাজেট ›', moreTitle: 'সব গ্যাজেট', btn: '+ কার্টে',
      list: [
        [0, 'অ্যান্ড্রয়েড ফোন ৮/১২৮', 'বড় পর্দা, পরিষ্কার ক্যামেরা'],
        [5, 'সেলফি স্টিক, রিমোট সহ', 'ঘুরতে গেলে সবাই এক ছবিতে', 'নতুন'],
        [6, 'ভিডিও লাইট, স্ট্যান্ড সহ', 'লাইভ আর পণ্যের ভিডিও পরিষ্কার আসে', 'কনটেন্ট'],
        [2, 'স্টুডিও মাইক্রোফোন, স্ট্যান্ড সহ', 'ভিডিও আর ভয়েস রেকর্ডের জন্য'],
        [4, 'ফোনের কভার (৪ রং)', 'পড়লে ফোন বাঁচায়, হাতে পিছলায় না'],
        [3, '৬৭W ফাস্ট চার্জার, কেবল সহ', 'অল্প সময়ে ফোন চার্জ'],
      ],
      slides: [
        ['photo-1678852524356-08188528aed9', 'নতুন গ্যাজেট', 'মোবাইল থেকে মাইক্রোফোন, সব এক দোকানে', '#/all', '৪৮', 'গ্যাজেট'],
        ['photo-1595406236320-a9aa2a54a00e', 'ভিডিও বানান', 'লাইট, সেলফি স্টিক আর ট্রাইপড', '#/c/Selfie%20%26%20Video%20Lights', '৳৩৫০', 'থেকে শুরু'],
        ['photo-1535157412991-2ef801c1748b', 'ফোন সাজান', 'কভার, চার্জার, হোল্ডার', '#/c/Mobile%20Accessories', '৳২২০', 'থেকে শুরু'],
        ['photo-1505740420928-5e560c06d30e', 'গান শুনুন', 'হেডফোন ও ইয়ারবাডস', '#/c/Headphones%20%26%20Earbuds', '৳২৯০', 'থেকে শুরু'],
        ['photo-1774103249154-32adc0bf71a7', 'খেলা জমবে', 'গেম কন্ট্রোলার', '#/c/Gaming', '', ''],
      ],
      strips: [
        ['ভিডিও বানানোর সেট', 'সেলফি স্টিক, রিং লাইট, ট্রাইপড', 'Selfie & Video Lights', 'photo-1780413747936-1df5c1255d9f'],
        ['ফোন সাজান', 'কভার ২২০ টাকা থেকে', 'Mobile Accessories', 'photo-1593055454503-531d165c2ed8'],
        ['খেলা জমবে', 'কন্ট্রোলার ও হেডফোন', 'Gaming', 'photo-1612287230202-1ff1d85d1bdf'],
      ],
      reviews: [],
      note: ['আমাদের কথা', 'কোন গ্যাজেট আপনার ফোনের সাথে মিলবে বুঝতে না পারলে ফোনের মডেল লিখে পাঠান, আমরা মিলিয়ে বলে দেব।', '— গ্যাজেটবাড়ি'],
    },
    // 🔒 Dec 27 2026 00:31 (owner): TV, fridge, AC and home machines, in Islamic Shombhar's place. No made-up reviews or ratings.
    electrohaat: {
      kind: 'electronics', font: '"Hind Siliguri",system-ui,sans-serif', bg: '#fbf8f8', line: '#eee2e2',
      who: 'টিভি, ফ্রিজ, এসি, ফ্যান, ব্লেন্ডার · ঘরের সব মেশিন',
      facts: ['🛡️ ওয়ারেন্টি কার্ড সহ', '🚛 বাসায় পৌঁছে ফিটিং', '💵 হাতে পেয়ে টাকা'],
      special: { p: 0, tag: 'নতুন মডেল', title: 'স্মার্ট এলইডি টিভি', sticker: '৪৩ ইঞ্চি' },
      catBn: { 'LED & Smart TV': 'টিভি', 'Fridge & Freezer': 'ফ্রিজ', 'Air Conditioner': 'এসি', 'Washing Machine': 'ওয়াশিং মেশিন', 'Kitchen Machines': 'রান্নাঘর', Fans: 'ফ্যান', Irons: 'আয়রন', 'Vacuum Cleaners': 'ভ্যাকুয়াম', Monitors: 'মনিটর', Laptops: 'ল্যাপটপ' },
      listTitle: 'ঘরে যা লাগে', allLabel: 'সব পণ্য ›', moreTitle: 'সব পণ্য', btn: '+ কার্টে',
      list: [
        [0, 'স্মার্ট এলইডি টিভি ৪৩ ইঞ্চি', 'YouTube সহ, ছবি পরিষ্কার', 'নতুন'],
        [1, 'দুই দরজার ফ্রিজ ৫২০ লিটার', 'বড় পরিবারের জন্য, বরফ কম জমে'],
        [2, 'স্প্লিট এসি ১.৫ টন', 'মাঝারি ঘর তাড়াতাড়ি ঠান্ডা'],
        [4, 'এয়ার ফ্রায়ার ৪ লিটার', 'অল্প তেলে মচমচে ভাজা'],
        [3, 'কাচের জারের ব্লেন্ডার', 'মসলা, শরবত, ভর্তা'],
        [5, 'স্টিম আয়রন', 'এক টানে কাপড়ের ভাঁজ সোজা'],
      ],
      slides: [
        ['photo-1595935736128-db1f0a261263', 'নতুন মডেল', 'স্মার্ট টিভি, এলইডি টিভি', '#/c/LED%20%26%20Smart%20TV', '৳১৬,৯০০', 'থেকে শুরু'],
        ['photo-1721613877687-c9099b698faa', 'ঘর ঠান্ডা, খাবার তাজা', 'ফ্রিজ আর এসি', '#/c/Fridge%20%26%20Freezer', '', ''],
        ['photo-1585515320310-259814833e62', 'রান্নাঘরের কাজ সহজ', 'ব্লেন্ডার, ওভেন, এয়ার ফ্রায়ার', '#/c/Kitchen%20Machines', '৳১,৬৫০', 'থেকে শুরু'],
        ['photo-1622473590925-e3616c0a41bf', 'হাতে আর কাচতে হবে না', 'ওয়াশিং মেশিন', '#/c/Washing%20Machine', '', ''],
        ['photo-1587831990711-23ca6441447b', 'পড়া আর কাজের জন্য', 'মনিটর ও ল্যাপটপ', '#/c/Monitors', '৳১৪,৯০০', 'থেকে শুরু'],
      ],
      strips: [
        ['গরমে আরাম', 'এসি, স্ট্যান্ড ফ্যান, সিলিং ফ্যান', 'Fans', 'photo-1665298455913-dd43714f5ad1'],
        ['কাপড় সোজা', 'আয়রন', 'Irons', 'photo-1662221156544-3355c817ed74'],
        ['ঘর পরিষ্কার', 'ভ্যাকুয়াম ক্লিনার', 'Vacuum Cleaners', 'photo-1600322305530-45714a0bc945'],
      ],
      reviews: [],
      note: ['আমাদের কথা', 'টিভি, ফ্রিজ বা এসি কোন মাপেরটা আপনার ঘরে মানাবে বুঝতে না পারলে ঘরের মাপ লিখে পাঠান, আমরা বলে দেব।', '— ইলেকট্রোহাট'],
    },
    noorislamic: {
      kind: 'islamic', font: 'Georgia,"Noto Serif Bengali",serif', bg: '#f7faf6', line: '#e2ebde',
      who: 'বায়তুল মোকাররমের পাশের দোকান · ২০১২ থেকে',
      facts: ['⭐ ৪.৯ · ১,১০০ রিভিউ', '🌿 অ্যালকোহল-মুক্ত আতর', '🎁 উপহার মোড়ক ফ্রি'],
      special: { p: 12, tag: 'উপহারের জন্য প্রিয়', title: 'কুরআন, তাসবিহ আর আতরের উপহার বক্স', sticker: 'ফ্রি মোড়ক' },
      catBn: { Attar: 'আতর', 'Prayer Mats': 'জায়নামাজ', Tasbih: 'তাসবিহ', 'Islamic Books': 'বই', 'Hijab & Abaya': 'হিজাব', 'Gift Sets': 'উপহার' },
      listTitle: 'সবচেয়ে বেশি নেওয়া হয়', allLabel: 'সব পণ্য ›', rvTitle: 'যারা নিয়েছেন', moreTitle: 'আরও পণ্য', btn: '+ নিন',
      list: [
        [0, 'প্রিমিয়াম উদ আতর ৬ মি.লি.', 'গাঢ় কাঠের গন্ধ, সারাদিন থাকে', 'বেশি বিক্রি'],
        [3, 'ভেলভেট জায়নামাজ', 'নরম আর পুরু, হাঁটুতে ব্যথা লাগে না'],
        [7, 'বাংলা অনুবাদসহ আল-কুরআন', 'বড় হরফ, পাশে সহজ বাংলা অর্থ'],
        [5, 'কাঠের তাসবিহ ৯৯ দানা', 'হালকা, হাতে নিতে আরাম'],
        [10, 'শিফন হিজাব', 'নরম কাপড়, পিন ছাড়াই থাকে'],
        [20, 'ডিজিটাল তাসবিহ কাউন্টার', 'আঙুলে পরে জিকির গোনা যায়'],
      ],
      reviews: [
        ['★★★★★', 'আম্মার জন্য কুরআন আর জায়নামাজ নিয়েছি, সুন্দর করে মুড়িয়ে পাঠিয়েছে। আলহামদুলিল্লাহ।', 'আব্দুল্লাহ আল মামুন, যাত্রাবাড়ী · ৩ দিন আগে'],
        ['★★★★★', 'উদ আতরের গন্ধ খুব ভালো, জুমার দিনে দিই।', 'হাসান মাহমুদ, পুরান ঢাকা · ২ সপ্তাহ আগে'],
      ],
      note: ['আমাদের কথা', 'আমাদের সব আতর অ্যালকোহল ছাড়া। কুরআন শরিফ যত্ন করে মুড়িয়ে পাঠাই, যাতে কোনো ক্ষতি না হয়।', '— হাফেজ ইউনুস, মালিক'],
    },
    boighor: {
      kind: 'books', font: 'Georgia,"Noto Serif Bengali",serif', bg: '#fbf8f1', line: '#ece5d3',
      who: 'নীলক্ষেতের বইয়ের দোকান · বই পড়ুয়াদের জন্য',
      facts: ['⭐ ৪.৮ · ৯২০ রিভিউ', '📚 ৫,০০০+ বই', '🎒 ছাত্রদের জন্য কম দাম'],
      special: { p: 15, tag: 'এই মাসের সেরা', title: 'বেস্টসেলার বক্স সেট — একসাথে ৫টা বই', sticker: 'সাশ্রয়' },
      catBn: { Novels: 'উপন্যাস', Academic: 'পাঠ্য', 'Self-help': 'আত্মউন্নয়ন', Children: 'শিশুদের', 'English Books': 'ইংরেজি', Stationery: 'স্টেশনারি' },
      listTitle: 'পাঠকরা যা বেশি নেন', allLabel: 'সব বই ›', rvTitle: 'যারা পড়েছেন', moreTitle: 'আরও বই', btn: '+ নিন',
      list: [
        [0, 'বাংলা উপন্যাস সংগ্রহ (৩টি)', 'ছুটির দিনে পড়ার মতো তিনটা গল্প', 'পাঠকের প্রিয়'],
        [2, 'এইচএসসি ফিজিক্স গাইড', 'অধ্যায় ধরে সমাধান আর বোর্ড প্রশ্ন'],
        [18, 'ভর্তি পরীক্ষার প্রশ্ন ব্যাংক', 'গত ১০ বছরের প্রশ্ন, উত্তরসহ'],
        [4, 'ভালো অভ্যাসের বই', 'ছোট ছোট অভ্যাসে জীবন বদলানোর কথা'],
        [27, 'রূপকথার গল্প সংগ্রহ', 'ঘুমের আগে বাচ্চাদের পড়ে শোনানোর জন্য'],
        [31, 'IELTS প্র্যাকটিস বুক', 'চারটা অংশের মডেল টেস্ট'],
      ],
      reviews: [
        ['★★★★★', 'বইগুলো নতুন, কোনো পাতা ভাঁজ নেই। প্যাকিং খুব যত্নের।', 'সুমাইয়া আক্তার, ঢাকা বিশ্ববিদ্যালয় · ৪ দিন আগে'],
        ['★★★★☆', 'ভর্তির প্রশ্ন ব্যাংক কাজে লাগছে। আরেকটু আগে হাতে পেলে ভালো হতো।', 'তানজিম, রাজশাহী · ১ সপ্তাহ আগে'],
      ],
      note: ['আমাদের কথা', 'বই আমাদের ভালোবাসা। কোন বই খুঁজছেন কিন্তু পাচ্ছেন না, নাম লিখে পাঠান — নীলক্ষেত ঘুরে এনে দেব।', '— বাবলু ভাই, বইবাড়ি'],
    },
    cakehouse: {
      kind: 'cake', font: 'Georgia,"Noto Serif Bengali",serif', bg: '#fff8f5', line: '#f4e2da',
      who: 'বেইলি রোডের ঘরোয়া বেকারি · প্রতিদিন তাজা',
      facts: ['⭐ ৪.৯ · ১,৪৮০ রিভিউ', '🎂 নাম লিখে দেওয়া ফ্রি', '🕑 ৩ ঘণ্টায় ডেলিভারি'],
      special: { p: 1, tag: 'জন্মদিনের প্রিয়', title: 'ব্ল্যাক ফরেস্ট কেক, আজই বানানো', sticker: 'নাম ফ্রি' },
      catBn: { 'Birthday Cakes': 'কেক', Cupcakes: 'কাপকেক', Cookies: 'কুকিজ', Chocolates: 'চকলেট', Flowers: 'ফুল', 'Gift Boxes': 'উপহার' },
      listTitle: 'সবচেয়ে বেশি অর্ডার হয়', allLabel: 'সব কেক ›', rvTitle: 'যারা খেয়েছেন', moreTitle: 'আরও মিষ্টি', btn: '+ নিন',
      list: [
        [0, 'চকলেট বার্থডে কেক (২ পাউন্ড)', 'ঘন চকলেট ক্রিম, ভেতরে নরম স্পঞ্জ', 'বেস্টসেলার'],
        [13, 'রেড ভেলভেট কেক (২ পাউন্ড)', 'ক্রিম চিজ ফ্রস্টিং, বেশি মিষ্টি না'],
        [4, 'কাপকেক বক্স (৬টি)', 'ছয় রকম স্বাদ, অফিসের ছোট আয়োজনে'],
        [6, 'চকলেট চিপ কুকিজ (১২টি)', 'বাইরে মুচমুচে, ভেতরে নরম'],
        [27, 'লাল গোলাপের তোড়া (১২টি)', 'কেকের সাথে পাঠালে সারপ্রাইজ'],
        [31, 'ফুল আর চকলেট কম্বো', 'বিবাহবার্ষিকী বা জন্মদিনের উপহার'],
      ],
      reviews: [
        ['★★★★★', 'মেয়ের জন্মদিনে ঠিক সময়ে কেক এসেছে, নামটাও সুন্দর করে লেখা। সবাই খুব খেয়েছে।', 'শারমিন সুলতানা, মগবাজার · ২ দিন আগে'],
        ['★★★★☆', 'কেক অনেক মজা। ক্রিমটা আমার জন্য একটু বেশি মিষ্টি ছিল।', 'জুবায়ের রহমান, শান্তিনগর · ১ সপ্তাহ আগে'],
      ],
      note: ['আমাদের কথা', 'আমাদের কেকে কোনো প্রিজারভেটিভ নেই, অর্ডার পেলে তারপর বানাই। কেক নষ্ট বা ভাঙা এলে ছবি পাঠান, নতুন করে দেব।', '— লুবনা আপু, বেকারির মালিক'],
    },
    tour: {
      kind: 'travel', font: '"Hind Siliguri",system-ui,sans-serif', bg: '#f4f9fc', line: '#dceaf3',
      who: 'পান্থপথের ট্রাভেল এজেন্সি · ১০ বছর ধরে ঘুরতে নিয়ে যাই',
      facts: ['⭐ ৪.৮ · ৭৬০ রিভিউ', '🧭 অভিজ্ঞ গাইড সাথে', '🚌 এসি বাস · হোটেল · খাবার'],
      special: { p: 1, tag: 'এই শীতের সেরা ট্যুর', title: 'সেন্ট মার্টিন ৩ দিন — নীল পানি আর প্রবাল', sticker: 'সিট সীমিত' },
      catBn: { Beach: 'সমুদ্র', Hills: 'পাহাড়', Nature: 'প্রকৃতি', International: 'বিদেশ', Honeymoon: 'হানিমুন' },
      listTitle: 'সবাই যেখানে বেশি যায়', allLabel: 'সব ট্যুর ›', rvTitle: 'যারা ঘুরে এসেছেন', moreTitle: 'আরও ট্যুর', btn: 'বুক করুন', go: 'এখনই বুক →',
      list: [
        [0, "কক্সবাজার ৩ দিন ২ রাত", 'সমুদ্রের পাশে হোটেল, ইনানী-হিমছড়ি ঘোরা', 'সবচেয়ে জনপ্রিয়'],
        [2, 'সাজেক ভ্যালি ২ দিন', 'মেঘের উপর সকাল, কটেজে রাত'],
        [3, 'বান্দরবান নীলগিরি ৩ দিন', 'নীলগিরি, নীলাচল আর বগা লেকের পথ'],
        [4, 'সিলেট চা বাগান ও রাতারগুল', 'নৌকায় জলাবন, চা বাগানে বিকেল'],
        [5, 'সুন্দরবন বোট সাফারি ৩ দিন', 'লঞ্চে থাকা, হরিণ আর কুমির দেখা'],
        [6, 'ব্যাংকক ও পাতায়া ৫ দিন', 'ভিসা সহায়তা, হোটেল আর ঘোরা সব প্যাকেজে'],
      ],
      reviews: [
        ['★★★★★', 'সাজেক ট্যুরে গাইড ভাই সবসময় পাশে ছিলেন। খাবার আর কটেজ দুটোই ভালো ছিল।', 'আশিক ও বন্ধুরা, মিরপুর · গত সপ্তাহে'],
        ['★★★★☆', 'কক্সবাজারের হোটেল সুন্দর। বাস একটু দেরিতে ছেড়েছিল, বাকি সব ঠিক।', 'নাদিয়া ও পরিবার, খুলনা · ২ সপ্তাহ আগে'],
      ],
      note: ['আমাদের কথা', 'আমরা নিজেরা আগে প্রতিটা জায়গায় গিয়ে হোটেল আর খাবার দেখে আসি। পরিবার নিয়ে গেলে মেয়েদের আলাদা নিরাপত্তার ব্যবস্থা রাখি।', '— শাকিল ভাই, ট্যুর গাইড ও মালিক'],
    },
    dapperclub: {
      kind: 'accessories', font: 'Georgia,"Noto Serif Bengali",serif', bg: '#f7f7f5', line: '#e5e4df',
      who: 'যমুনা ফিউচার পার্কের পাশে · ছেলেদের এক্সেসরিজ',
      facts: ['⭐ ৪.৭ · ৬৪০ রিভিউ', '🎁 উপহার বক্সে পাঠাই', '🔁 ৭ দিনে বদল'],
      special: { p: 14, tag: 'উপহারের জন্য সেরা', title: 'ঘড়ি আর মানিব্যাগের উপহার সেট', sticker: 'বক্স ফ্রি' },
      catBn: { Watches: 'ঘড়ি', Sunglasses: 'সানগ্লাস', Wallets: 'মানিব্যাগ', 'Smart Watches': 'স্মার্ট ওয়াচ', 'Gift Sets': 'উপহার' },
      listTitle: 'সবচেয়ে বেশি বিক্রি', allLabel: 'সব পণ্য ›', rvTitle: 'যারা নিয়েছেন', moreTitle: 'আরও পণ্য', btn: '+ কার্টে',
      list: [
        [0, 'ক্রোনোগ্রাফ চামড়ার ঘড়ি', 'আসল চামড়ার বেল্ট, ৩টা ছোট ডায়াল', 'বেস্টসেলার'],
        [1, 'সিলভার স্টিল চেইন ঘড়ি', 'অফিস আর বিয়ের দাওয়াতে মানায়'],
        [8, 'ম্যাট কালো পোলারাইজড সানগ্লাস', 'রোদে চোখ আরাম, বাইক চালাতে ভালো'],
        [9, 'বাদামি চামড়ার মানিব্যাগ', '৮টা কার্ডের ঘর, পাতলা গড়ন'],
        [12, 'কলিং স্মার্ট ওয়াচ', 'কল, মেসেজ আর ব্যায়ামের হিসাব'],
        [11, 'স্লিম কার্ড হোল্ডার', 'সামনের পকেটে আরামে আঁটে'],
      ],
      reviews: [
        ['★★★★★', 'আব্বুর জন্মদিনে ঘড়ি দিয়েছি, বক্সটা এত সুন্দর যে আলাদা মোড়ক লাগেনি।', 'সাকিব হাসান, বসুন্ধরা · ৫ দিন আগে'],
        ['★★★★☆', 'মানিব্যাগের চামড়া ভালো, তবে প্রথম কয়েকদিন একটু শক্ত লাগে।', 'ফাহিম, মিরপুর · ২ সপ্তাহ আগে'],
      ],
      note: ['আমাদের কথা', 'প্রতিটা ঘড়ি চালু করে, সময় মিলিয়ে তারপর পাঠাই। ব্যাটারি শেষ হলে আমাদের দোকানে এলে ফ্রি বদলে দিই।', '— নাঈম, মালিক'],
    },
    bytebuild: {
      kind: 'pcparts', font: '"Hind Siliguri",system-ui,sans-serif', bg: '#f5f7fa', line: '#e1e6ee',
      who: 'আইডিবি ভবনের পিসি দোকান · গেমার আর অফিসের জন্য',
      facts: ['⭐ ৪.৮ · ১,০৫০ রিভিউ', '🛠️ ফ্রি পিসি বিল্ড', '🛡️ অফিসিয়াল ওয়ারেন্টি'],
      special: { p: 14, tag: 'গেমারদের পছন্দ', title: '২৭" ১৬৫Hz গেমিং মনিটর, স্মুথ গেম', sticker: 'অফার দাম' },
      catBn: { Processors: 'প্রসেসর', Motherboards: 'মাদারবোর্ড', RAM: 'র‍্যাম', Storage: 'স্টোরেজ', 'Graphics Cards': 'গ্রাফিক্স', Casings: 'কেসিং', Monitors: 'মনিটর' },
      listTitle: 'সবচেয়ে বেশি বিক্রি', allLabel: 'সব পার্টস ›', rvTitle: 'যারা পিসি বানিয়েছেন', moreTitle: 'আরও পার্টস', btn: '+ কার্টে',
      list: [
        [0, 'ইন্টেল কোর i5 ১২তম জেন', 'অফিস, ফ্রিল্যান্সিং আর গেম সবই চলে', 'বেশি বিক্রি'],
        [8, '৫১২GB NVMe SSD', 'উইন্ডোজ ১০ সেকেন্ডে চালু'],
        [4, '১৬GB DDR4 র‍্যাম', 'একসাথে অনেক ট্যাব আর সফটওয়্যার'],
        [9, 'RTX গেমিং গ্রাফিক্স কার্ড ৮GB', 'নতুন গেম হাই সেটিংসে'],
        [13, '২৪" IPS ফুল এইচডি মনিটর', 'চোখে আরাম, রং পরিষ্কার'],
        [11, 'RGB গেমিং কেসিং', 'কাচের পাশ, ভেতরের আলো দেখা যায়'],
      ],
      reviews: [
        ['★★★★★', 'বাজেট বলেছিলাম, ওরাই পার্টস মিলিয়ে পিসি বানিয়ে দিয়েছে। খুব ঠান্ডা থাকে।', 'রাহাত, গেমার, ধানমন্ডি · ১ সপ্তাহ আগে'],
        ['★★★★☆', 'SSD আর র‍্যাম ঠিক আছে। ডেলিভারির আগে ফোন করে মডেল মিলিয়ে নিয়েছে।', 'তারেক, ফ্রিল্যান্সার, কুমিল্লা · ২ সপ্তাহ আগে'],
      ],
      note: ['আমাদের কথা', 'কোন পার্টসের সাথে কোনটা চলবে বুঝতে না পারলে বাজেট বলুন, আমরা মিলিয়ে দেব। পিসি বানিয়ে, পরীক্ষা করে তারপর পাঠাই।', '— শুভ, টেকনিশিয়ান ও মালিক'],
    },
    powertech: {
      kind: 'industrial', font: '"Hind Siliguri",system-ui,sans-serif', bg: '#f6f7f9', line: '#e2e5ea',
      who: 'নবাবপুরের ইন্ডাস্ট্রিয়াল দোকান · গার্মেন্টস আর কারখানার জন্য',
      facts: ['⭐ ৪.৮ · ৩১০ রিভিউ', '👷 ইঞ্জিনিয়ারের পরামর্শ', '🏭 কারখানায় পৌঁছে দিই'],
      special: { p: 6, tag: 'নিটিং কারখানার পছন্দ', title: 'ডেল্টা C2000 ১১ কিলোওয়াট ভিএফডি', sticker: 'স্টকে আছে' },
      catBn: { 'VFD Inverters': 'ভিএফডি', PLC: 'পিএলসি', 'HMI Screens': 'এইচএমআই', 'Servo Motors': 'সার্ভো', 'Sewing Machine Parts': 'সেলাই মেশিন', 'IGBT & Boards': 'আইজিবিটি', 'Panels & Sensors': 'প্যানেল' },
      listTitle: 'কারখানায় যা বেশি লাগে', allLabel: 'সব পণ্য ›', rvTitle: 'যে কারখানাগুলো নিয়েছে', moreTitle: 'আরও পণ্য', btn: '+ কার্টে',
      list: [
        [1, 'ডেল্টা VFD-EL ১.৫ কিলোওয়াট', 'ছোট মোটরের গতি নিয়ন্ত্রণ, বিদ্যুৎ বাঁচায়', 'বেশি বিক্রি'],
        [10, 'সিমেন্স V20 ৪ কিলোওয়াট', 'পাম্প আর ফ্যানের জন্য সহজ সেটিং'],
        [14, 'পিএলসি ১৬ I/O', 'ছোট মেশিনের স্বয়ংক্রিয় কাজের জন্য'],
        [16, 'এইচএমআই টাচ স্ক্রিন ৭"', 'মেশিনের সব সেটিং এক পর্দায়'],
        [19, 'সেলাই মেশিনের সার্ভো মোটর', 'শব্দ কম, বিদ্যুৎ খরচ অর্ধেক'],
        [21, 'আইজিবিটি মডিউল ১২০০V ১০০A', 'ইনভার্টার মেরামতের জন্য'],
      ],
      reviews: [
        ['★★★★★', 'নিটিং মেশিনের ভিএফডি নষ্ট হয়েছিল, এক দিনে নতুনটা এনে বসিয়ে দিয়েছে। উৎপাদন বন্ধ হয়নি।', 'প্রোডাকশন ম্যানেজার, গাজীপুরের কারখানা · ১ সপ্তাহ আগে'],
        ['★★★★☆', 'সার্ভো মোটরে বিদ্যুৎ বিল কমেছে। আরও ৫০টা অর্ডার দেব।', 'মেইনটেন্যান্স ইনচার্জ, আশুলিয়া · ২ সপ্তাহ আগে'],
      ],
      note: ['আমাদের কথা', 'কোন ভিএফডি বা মোটর লাগবে বুঝতে না পারলে নেমপ্লেটের ছবি পাঠান — আমাদের ইঞ্জিনিয়ার মিলিয়ে বলে দেবেন। বড় অর্ডারে কারখানায় গিয়ে বসিয়ে দিই।', '— ইঞ্জিনিয়ার মাহবুব, মালিক'],
    },
  };
  function css(h) {
    return '<style>.hl{--hlf:' + h.font + ';--hlb:' + h.line + '}' +
      '.hl-who{margin:2px 2px 8px;color:var(--mute,#78716c);font-size:12.5px}.hl-facts{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 12px}.hl-facts span{font-size:11.5px;background:var(--card,#fff);border:1px solid var(--line,var(--hlb));border-radius:99px!important;padding:5px 10px;color:inherit}' +
      '.hl-hero{position:relative;display:block;height:220px;border-radius:18px!important;overflow:hidden;color:#fff;text-decoration:none}.hl-hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}' +
      '.hl-hero:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(20,10,0,.78),rgba(0,0,0,0) 72%)}.hl-ht{position:absolute;left:18px;top:20px;z-index:1;max-width:62%}' +
      '.hl-ht em{font-style:normal;font-weight:700;font-size:12.5px;color:#fde68a}.hl-ht b{display:block;font:800 24px/1.2 var(--hlf);margin:5px 0 10px}.hl-ht u{text-decoration:none;display:inline-block;background:#fff;color:var(--c,#15803d);font-weight:800;font-size:13px;padding:8px 14px;border-radius:99px!important}' +
      '.hl-stk{position:absolute;right:16px;bottom:16px;z-index:1;width:82px;height:82px;border-radius:99px!important;background:#facc15;color:#422006;display:grid;place-items:center;text-align:center;transform:rotate(-12deg);box-shadow:0 4px 12px rgba(0,0,0,.3);font:900 17px/1.05 var(--hlf)}.hl-stk small{display:block;font:700 10px Arial}' +
      '.hl-cats{display:flex;gap:14px;overflow-x:auto;scrollbar-width:none;padding:16px 2px 4px}.hl-cats::-webkit-scrollbar{display:none}.hl-cats a{flex:none;text-align:center;font-size:12.5px;font-weight:600;color:inherit;text-decoration:none;width:72px}' +
      '.hl-cats i{display:block;width:68px;height:68px;margin:0 auto 6px;border-radius:99px!important;overflow:hidden;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.14);background:#f5f5f4;font-style:normal;font-size:28px;line-height:62px}.hl-cats i img{width:100%;height:100%;object-fit:cover}' +
      '.hl-h{display:flex;justify-content:space-between;align-items:baseline;margin:18px 2px 10px}.hl-h b{font:800 20px var(--hlf)}.hl-h a{font-size:13px;font-weight:700;color:var(--c,#15803d);text-decoration:none}' +
      '.hl-list{display:grid;gap:10px}@media(min-width:760px){.hl-list{grid-template-columns:1fr 1fr}}' +
      '.hl-it{display:flex;gap:12px;background:var(--card,#fff);border:1px solid var(--line,var(--hlb));border-radius:16px!important;padding:10px}.hl-it .im{flex:none;width:96px;height:96px;border-radius:12px!important;overflow:hidden;display:grid;place-items:center;font-size:38px;background:#f5f5f4}.hl-it .im img{width:100%;height:100%;object-fit:cover}' +
      '.hl-it .t{flex:1;min-width:0}.hl-it .t a{color:inherit;text-decoration:none;font-weight:700;font-size:15px}.hl-it .t p{font-size:12px;color:var(--mute,#78716c);margin:3px 0 8px;line-height:1.4}.hl-tag{font-size:10.5px;font-weight:700;color:#b45309;background:#fef3c7;border-radius:6px!important;padding:2px 7px;margin-left:6px;white-space:nowrap}' +
      '.hl-r{display:flex;justify-content:space-between;align-items:center}.hl-r b{color:var(--c,#15803d);font-size:16px}.hl-r s{color:#a8a29e;font-size:11.5px;margin-left:5px}.hl-r button{border:0;background:var(--c,#15803d);color:#fff;font-weight:700;font-size:13px;padding:8px 14px;border-radius:99px!important;cursor:pointer}' +
      '.hl-rvs{display:grid;gap:10px}@media(min-width:760px){.hl-rvs{grid-template-columns:1fr 1fr}}.hl-rv{background:var(--card,#fff);border:1px solid var(--line,var(--hlb));border-radius:16px!important;padding:13px}.hl-rv .s{color:#f59e0b}.hl-rv p{font-size:13.5px;line-height:1.45;margin:6px 0}.hl-rv small{color:var(--mute,#78716c);font-size:11.5px}' +
      '.hl-hs{position:relative;height:220px}.hl-hs .hl-hero{position:absolute;inset:0;opacity:0;pointer-events:none;transition:opacity .7s}.hl-hs .hl-hero.on{opacity:1;pointer-events:auto}.hl-hs .hl-hero.on img{animation:hlz 4.5s ease-out both}@keyframes hlz{from{transform:scale(1.08)}to{transform:scale(1)}}.hl-dt{position:absolute;left:18px;bottom:14px;z-index:2;display:flex;gap:5px}.hl-dt s{width:7px;height:7px;border-radius:99px!important;background:rgba(255,255,255,.5);text-decoration:none;transition:width .3s}.hl-dt s.on{width:20px;background:#fff}@media(min-width:760px){.hl-hs,.hl-hs .hl-hero{height:300px}}@media(prefers-reduced-motion:reduce){.hl-hs .hl-hero.on img{animation:none}}' +
      '.hl-up{margin:18px 0 4px;background:var(--card,#fff);border:1px solid var(--line,var(--hlb));border-radius:16px!important;padding:14px}.hl-up b{font:800 17px var(--hlf)}.hl-up p{display:flex;flex-wrap:wrap;gap:7px;margin:10px 0 0}.hl-up span{font-size:13px;font-weight:600;border:1.5px solid var(--c,#15803d);border-radius:99px!important;padding:5px 11px}.hl-up em{display:block;font-style:normal;font-size:12.5px;color:var(--mute,#78716c);margin-top:12px}.hl-up .m span{font-size:12px;font-weight:500;border:1px solid var(--line,var(--hlb));padding:4px 9px}' +
      '.hl-st{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:16px 0 4px}.hl-st a{position:relative;display:block;height:150px;border-radius:16px!important;overflow:hidden;color:#fff;text-decoration:none}.hl-st a:first-child{grid-column:1/-1;height:170px}.hl-st img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.hl-st a:after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(0,0,0,.72),rgba(0,0,0,.05) 70%)}.hl-st span{position:absolute;left:14px;right:12px;bottom:12px;z-index:1}.hl-st b{display:block;font:800 18px/1.2 var(--hlf)}.hl-st small{font-size:12.5px;opacity:.95}@media(min-width:760px){.hl-st{grid-template-columns:2fr 1fr 1fr}.hl-st a,.hl-st a:first-child{grid-column:auto;height:210px}}' +
      '.hl-note{margin:14px 0 6px;background:var(--c,#14532d);color:#fff;border-radius:16px!important;padding:15px 16px}.hl-note b{font:800 17px var(--hlf)}.hl-note p{font-size:13px;line-height:1.5;margin-top:5px;opacity:.92}.hl-note small{display:block;margin-top:8px;font:italic 13px var(--hlf);color:#fde68a}' +
      '</style>';
  }
  var KBN = { furniture: 'ফার্নিচার', craft: 'হাতে তৈরি জিনিস', hometex: 'চাদর ও পর্দা', kitchen: 'রান্নাঘরের যন্ত্র', homeware: 'কাপ, প্লেট, জার', plants: 'গাছ ও বীজ', fashion: 'জামা-কাপড়', shoes: 'জুতা', jewel: 'ব্যাগ ও গহনা', baby: 'শিশুর জিনিস, খেলনা', pet: 'পোষা প্রাণীর জিনিস', hardware: 'হার্ডওয়্যার ও ইলেকট্রিক', auto: 'গাড়ি ও বাইকের জিনিস', stationery: 'স্টেশনারি', gift: 'গিফট ও ফুল', sports: 'খেলার জিনিস', service: 'সার্ভিস', food: 'খাবার', cake: 'কেক ও মিষ্টি', grocery: 'মুদি পণ্য', pharmacy: 'ওষুধ', beauty: 'কসমেটিকস', electronics: 'মোবাইল ও গ্যাজেট', appliance: 'টিভি, ফ্রিজ, এসি', computer: 'কম্পিউটার', accessories: 'ঘড়ি ও চশমা', islamic: 'ইসলামিক পণ্য', books: 'বই', packaging: 'প্রিন্টিং', industrial: 'মেশিন', tour: 'ট্যুর' };
  // the main banners change every 3.5 s; nothing happens on other pages or while the page is hidden
  setInterval(function () {
    var b = document.querySelector('.hl-hs'); if (!b || document.hidden) return;
    var a = b.querySelectorAll('.hl-hero'), d = b.querySelectorAll('.hl-dt s'), n = 0; if (a.length < 2) return;
    for (var i = 0; i < a.length; i++) if (a[i].className.indexOf(' on') > 0) n = i;
    a[n].className = 'hl-hero'; if (d[n]) d[n].className = ''; n = (n + 1) % a.length; a[n].className = 'hl-hero on'; if (d[n]) d[n].className = 'on';
  }, 3500);
  window.__human = {
    has: function (key) { return !!H[key]; },
    home: function (c) {
      var h = H[c.key], P = c.P, out = '';
      // 🔒 Dec 20 2026: products were mixed in stores.js — old numbers point to where they moved; new ones join the big rows
      var OI = (c.S && c.S.__oldIdx) || null, ix = function (i) { return OI && OI[i] != null ? OI[i] : i; };
      var MO = (c.S && c.S.__hlMore) || [], hf = (c.S && c.S.__hlFirst) || 0;
      var HL = MO.slice(0, hf).concat(h.list.map(function (x) { return [ix(x[0])].concat(x.slice(1)); }), MO.slice(hf)); // Dec 25 2026: a shop can open with its new rows
      var SP = (c.S && c.S.__special) || null; if (SP) h = Object.assign({}, h, { special: SP });
      var sp = P[SP ? SP.p : ix(h.special.p)] || P[0], heroImg = (c.S.banners[0] && c.S.banners[0].img) ? c.bimg(c.S.banners[0].img) : (sp && sp.img) || '';
      if (sp && sp.img) heroImg = sp.imgs && sp.imgs[0] ? sp.imgs[0] : sp.img;
      out += css(h) + '<div class="hl"><div class="hl-who">' + esc(h.who) + '</div><div class="hl-facts">' + h.facts.map(function (f) { return '<span>' + esc(f) + '</span>'; }).join('') + '</div>';
      // 🔒 Dec 27 2026 00:25 (owner: "মেন ব্যানারে কয়েকটা ব্যানার দিবে যেন এটা চেঞ্জ হয়"): several main banners that change by themselves (turn() below).
      // h.slides = [[photo, small line, title, '#/link', sticker number, sticker words]…]; without it: the special one + the first categories of the shop
      var bnCat = function (k) { return (h.catBn || {})[k] || (window.ROSE_CAT_BN || {})[k] || k; };
      var sl = h.slides ? h.slides.map(function (x) { return [c.bimg(x[0]), x[1], x[2], x[3], x[4] || '', x[5] || '']; }) : [[heroImg, h.special.tag, h.special.title, '#/p/' + sp.id, '৳' + bnNum(sp.price), h.special.sticker]].concat(
        c.S.categories.map(function (k) { var ps = P.filter(function (p) { return p.cat === k[0] && p.img; }); return ps.length ? [ps[ps.length > 1 ? 1 : 0].img, 'এই দোকানে পাবেন', bnCat(k[0]), '#/c/' + encodeURIComponent(k[0]), '', '']: null; }).filter(Boolean).slice(0, 4));
      out += '<div class="hl-hs">' + sl.map(function (x, n) {
        return '<a class="hl-hero' + (n ? '' : ' on') + '" href="' + esc(x[3]) + '"><img src="' + esc(x[0]) + '" alt="' + esc(x[2]) + '"' + (n ? ' loading="lazy"' : ' fetchpriority="high"') + '><span class="hl-ht"><em>' + esc(x[1]) + '</em><b>' + esc(x[2]) + '</b><u>' + esc(n ? 'দেখুন →' : h.go || 'এখনই অর্ডার →') + '</u></span>' +
          (x[4] ? '<span class="hl-stk"><span>' + esc(x[4]) + '<small>' + esc(x[5]) + '</small></span></span>' : '') + '</a>';
      }).join('') + '<i class="hl-dt">' + sl.map(function (x, n) { return '<s' + (n ? '' : ' class="on"') + '></s>'; }).join('') + '</i></div>';
      if (c.recent) out += c.recent;
      out += '<div class="hl-cats">' + c.S.categories.map(function (k) {
        var f = P.filter(function (p) { return p.cat === k[0] && p.img; })[0];
        return '<a href="#/c/' + encodeURIComponent(k[0]) + '"><i>' + (f ? '<img src="' + esc(f.img) + '" alt="" loading="lazy">' : k[1]) + '</i>' + esc((h.catBn || {})[k[0]] || (window.ROSE_CAT_BN || {})[k[0]] || k[0]) + '</a>';
      }).join('') + '</div>';
      out += '<div class="hl-h"><b>' + esc(h.listTitle) + '</b><a href="#/all">' + esc(h.allLabel || 'পুরো মেনু ›') + '</a></div><div class="hl-list">' + HL.map(function (x) {
        var p = P[x[0]]; if (!p) return '';
        return '<div class="hl-it"><a class="im" href="#/p/' + p.id + '">' + c.pic(p) + '</a><div class="t"><a href="#/p/' + p.id + '">' + esc(x[1]) + '</a>' + (x[3] ? '<span class="hl-tag">' + esc(x[3]) + '</span>' : '') +
          '<p>' + esc(x[2]) + '</p><div class="hl-r"><span><b>৳' + bnNum(p.price) + '</b>' + (p.old > p.price ? '<s>৳' + bnNum(p.old) + '</s>' : '') + '</span><button type="button" onclick="__rose.add(' + p.id + ')">' + esc(h.btn || '+ নিন') + '</button></div></div></div>';
      }).join('') + '</div>';
      if (h.reviews.length) out += '<div class="hl-h"><b>' + esc(h.rvTitle || 'যারা খেয়েছেন') + '</b></div><div class="hl-rvs">' + h.reviews.map(function (r) { return '<div class="hl-rv"><div class="s">' + r[0] + '</div><p>“' + esc(r[1]) + '”</p><small>' + esc(r[2]) + ' · ✓ কিনেছেন</small></div>'; }).join('') + '</div>';
      // 🔒 Dec 27 2026 00:25 (owner: "কি কি প্রোডাক্ট এটাতে আপলোড দিতে পারবে এটা যেন বোঝা যায়"): this shop's own categories, then the other kinds Add Product takes here
      var KT = ((window.ROSE_KIND_TYPES || {})[(window.ROSE_KIND_OF || {})[c.key]] || []).slice(1).filter(function (t) { return !c.S.categories.some(function (k) { return bnCat(k[0]) === KBN[t[2]]; }); }).map(function (t) { return t[0] + ' ' + (KBN[t[2]] || t[1]); });
      out += '<div class="hl-up"><b>এই দোকানে যা যা তুলে বিক্রি করতে পারবেন</b><p>' + c.S.categories.map(function (k) { return '<span>' + esc(k[1] + ' ' + bnCat(k[0])) + '</span>'; }).join('') + '</p>' +
        (KT.length ? '<em>চাইলে এগুলোও তোলা যায়</em><p class="m">' + KT.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</p>' : '') + '</div>';
      // 🔒 Dec 27 2026 00:14 (owner: "নিচের ব্যানারগুলো ইউনিক করো"): lower banners — one wide, then two small; only shops with 'strips' have them
      if (h.strips) out += '<div class="hl-st">' + h.strips.map(function (x) { return '<a href="#/c/' + encodeURIComponent(x[2]) + '"><img src="' + esc(c.bimg(x[3])) + '" alt="" loading="lazy"><span><b>' + esc(x[0]) + '</b><small>' + esc(x[1]) + '</small></span></a>'; }).join('') + '</div>';
      out += '<div class="hl-note"><b>' + esc(h.note[0]) + '</b><p>' + esc(h.note[1]) + '</p><small>' + esc(h.note[2]) + '</small></div>';
      // 🔒 Dec 27 2026 00:20 (owner: "ক্যাটাগরি ছাড়া যেন প্রোডাক্টগুলো দেখা যায়, নিচে স্ক্রল করলে"): all the other products, not only 8
      var used = {}; HL.forEach(function (x) { used[x[0]] = 1; });
      out += '<div class="hl-h"><b>' + esc(h.moreTitle || 'আরও খাবার') + '</b><a href="#/all">সব দেখুন ›</a></div></div><div class="grid">' + P.filter(function (p) { return !used[p.id]; }).map(c.card).join('') + '</div>';
      return out + (c.trust ? c.trust() : '');
    },
  };
})();
