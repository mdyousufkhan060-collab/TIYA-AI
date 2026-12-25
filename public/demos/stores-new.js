/* Dec 16 2026: MERGED into stores.js (bottom). This file is no longer loaded — kept only for history. */
/* Dec 16 2026 (owner: "আরো ২–৩টা ওয়েবসাইট রেডি করো: চশমা-ঘড়ি-মানিব্যাগ, কম্পিউটার পার্টস-মনিটর, ইন্ডাস্ট্রিয়াল ইনভার্টার-IGBT-IC"):
   3 NEW demo designs — PREVIEW ONLY until the owner says OK (then they join the demo list, home page and the agents' knowledge).
   Same data shape as stores.js. Photos: Unsplash (free under the Unsplash License). Own file; store.html loads it after stores.js. */
(function () {
  var S = window.ROSE_STORES || (window.ROSE_STORES = {});
  S.dapperclub = {
    name: 'Ghorighor', nameBn: 'ঘড়িঘর', tagline: 'ঘড়ি, সানগ্লাস, মানিব্যাগ', logo: '⌚', type: 'Watches & accessories',
    color: '#111827', accent: '#d4a373', city: 'Dhaka',
    banners: [
      { title: 'Classic Watches for Every Day', badge: 'Up to 40% OFF', icon: '⌚', bg: 'linear-gradient(120deg,#f5f0e8,#d4a373)', img: 'photo-1524805444758-089113d48a6d' },
      { title: 'Summer Sunglasses Collection', badge: 'UV400 protection', icon: '🕶️', bg: 'linear-gradient(120deg,#e7e5e4,#a8a29e)', img: 'photo-1511499767150-a48a237f0083' },
    ],
    trust: ['✅ 100% original, money back', '🎁 Free gift box', '🚚 1-2 days in Dhaka', '💳 bKash / COD'],
    categories: [['Watches', '⌚'], ['Sunglasses', '🕶️'], ['Wallets', '👛'], ['Smart Watches', '📟'], ['Gift Sets', '🎁']],
    sectionTitle: 'Best Sellers',
    products: [
      ['Chronograph Leather Strap Watch', 'Watches', '⌚', 3490, 4990, '', 'photo-1524805444758-089113d48a6d'],
      ['Silver Steel Chain Watch', 'Watches', '⌚', 4290, 5490, '', 'photo-1547996160-81dfa63595aa'],
      ['Black Dial Sports Watch', 'Watches', '⌚', 2690, 3490, '', 'photo-1622434641406-a158123450f9'],
      ['Minimal White Dial Watch', 'Watches', '⌚', 2290, 2990, '', 'photo-1620625515032-6ed0c1790c75'],
      ['Brown Leather Chronograph', 'Watches', '⌚', 3890, '', '', 'photo-1542496658-e33a6d0d50f6'],
      ['Wayfarer Black Sunglasses', 'Sunglasses', '🕶️', 1290, 1890, '', 'photo-1572635196237-14b3f281503f'],
      ['Round Gold Frame Sunglasses', 'Sunglasses', '🕶️', 1490, 1990, '', 'photo-1511499767150-a48a237f0083'],
      ['White Frame Brown Lens', 'Sunglasses', '🕶️', 1190, '', '', 'photo-1577803645773-f96470509666'],
      ['Matte Black Polarized', 'Sunglasses', '🕶️', 1690, 2290, '', 'photo-1584036553516-bf83210aa16c'],
      ['Brown Leather Bifold Wallet', 'Wallets', '👛', 990, 1390, '', 'photo-1624538000860-24716b9050f2'],
      ['Black Leather Wallet', 'Wallets', '👛', 890, 1190, '', 'photo-1579014134953-1580d7f123f3'],
      ['Slim Card Holder', 'Wallets', '👛', 590, '', '', 'photo-1614330316567-11d8e572db16'],
      ['Smart Watch with Calling', 'Smart Watches', '📟', 3290, 4490, '', 'photo-1579586337278-3befd40fd17a'],
      ['Aluminium Smart Watch', 'Smart Watches', '📟', 4990, 5990, '', 'photo-1546868871-7041f2a55e12'],
      ['Watch + Wallet Gift Set', 'Gift Sets', '🎁', 3990, 4990, '', 'photo-1637169797848-12431f1d355c'],
    ],
    options: { label: 'Colour', values: ['Black', 'Brown', 'Silver', 'Gold'] },
    note: 'Every watch comes in a gift box with the warranty card. Check the product before you pay the rider.',
  };
  S.bytebuild = {
    name: 'Computerhaat', nameBn: 'কম্পিউটারহাট', tagline: 'পিসি, মনিটর, পার্টস', logo: '🖥️', type: 'Computer parts',
    color: '#0f172a', accent: '#22d3ee', city: 'Dhaka',
    banners: [
      { title: 'Build Your Dream Gaming PC', badge: 'Free assembly', icon: '🎮', bg: 'linear-gradient(120deg,#0f172a,#22d3ee)', img: 'photo-1587302912306-cf1ed9c33146' },
      { title: 'Monitors for Work & Play', badge: 'EMI 0% 6 months', icon: '🖥️', bg: 'linear-gradient(120deg,#e0f2fe,#38bdf8)', img: 'photo-1587831990711-23ca6441447b' },
    ],
    trust: ['🛡️ Official warranty', '🔧 Free PC assembly', '🚚 Same day in Dhaka', '💳 EMI available'],
    categories: [['Processors', '🧠'], ['Motherboards', '🧩'], ['RAM', '💾'], ['Storage', '🗄️'], ['Graphics Cards', '🎮'], ['Casings', '🖥️'], ['Monitors', '📺']],
    sectionTitle: 'Top Picks',
    products: [
      ['Intel Core i5 12th Gen Processor', 'Processors', '🧠', 17500, 18900, '', 'photo-1758159234917-0c76ccd29051'],
      ['AMD Ryzen 5 Processor', 'Processors', '🧠', 15900, 16900, '', 'photo-1672165407773-20262ff6ab13'],
      ['B760M DDR4 Motherboard', 'Motherboards', '🧩', 13900, 14900, '', 'photo-1517077304055-6e89abbf09b0'],
      ['B550 Gaming Motherboard', 'Motherboards', '🧩', 15500, '', '', 'photo-1593687395549-400945fed803'],
      ['16GB DDR4 3200MHz RAM', 'RAM', '💾', 4300, 4800, '', 'photo-1541029071515-84cc54f84dc5'],
      ['8GB Laptop RAM (SODIMM)', 'RAM', '💾', 2300, '', '', 'photo-1542978709-19c95dc3bc7e'],
      ['32GB DDR5 Kit (2x16)', 'RAM', '💾', 11900, 12900, '', 'photo-1760708626495-91e1415be067'],
      ['1TB Hard Disk 7200RPM', 'Storage', '🗄️', 4600, 5200, '', 'photo-1620368523635-df9d83338fc1'],
      ['512GB NVMe SSD', 'Storage', '🗄️', 4200, 4900, '', 'photo-1610642436394-81749134ffe8'],
      ['RTX Gaming Graphics Card 8GB', 'Graphics Cards', '🎮', 42500, 45900, '', 'photo-1555618254-84e2cf498b01'],
      ['Dual Fan Graphics Card', 'Graphics Cards', '🎮', 28900, '', '', 'photo-1555618565-9f2b0323a10d'],
      ['RGB Gaming Casing', 'Casings', '🖥️', 5900, 6900, '', 'photo-1587302912306-cf1ed9c33146'],
      ['Black Mid Tower Casing', 'Casings', '🖥️', 3900, '', '', 'photo-1591238372338-22d30c883a86'],
      ['24" IPS Full HD Monitor', 'Monitors', '📺', 13500, 14900, '', 'photo-1611648694931-1aeda329f9da'],
      ['27" 165Hz Gaming Monitor', 'Monitors', '📺', 28500, 31500, '', 'photo-1587831990711-23ca6441447b'],
    ],
    options: { label: 'Model', values: ['Standard', 'Gaming', 'Pro'] },
    note: 'Tell us your budget — we suggest the parts that work together and assemble the PC free. Warranty card and invoice with every item.',
  };
  // Dec 16 2026 12:55 (owner: "ইনভার্টার, পিএলসি — নিটিং/সুইং মেশিনে যেগুলো লাগে"): garment & textile factory automation parts
  S.powertech = {
    name: 'Machinehaat', nameBn: 'মেশিনহাট', tagline: 'কারখানার মেশিন ও পার্টস', logo: '⚡', type: 'Industrial automation',
    color: '#1e3a8a', accent: '#f59e0b', city: 'Dhaka',
    banners: [
      { title: 'VFD Inverters for Knitting & Dyeing Machines', badge: 'Delta · Danfoss · Siemens · INVT', icon: '⚡', bg: 'linear-gradient(120deg,#1e3a8a,#f59e0b)', img: 'photo-1636986056375-184676d8ca14' },
      { title: 'Servo Motors for Sewing Lines', badge: 'Save up to 70% power', icon: '🧵', bg: 'linear-gradient(120deg,#e0e7ff,#93c5fd)', img: 'photo-1741176505800-caaa3a52631a' },
    ],
    trust: ['🏭 For garment & textile factories', '🧾 VAT invoice', '🔧 Engineer sets it up', '🚚 Gazipur · Savar · Narayanganj'],
    categories: [['VFD Inverters', '⚡'], ['PLC', '🧠'], ['HMI Screens', '📟'], ['Servo Motors', '⚙️'], ['Sewing Machine Parts', '🧵'], ['IGBT & Boards', '🔲'], ['Panels & Sensors', '🎛️']],
    sectionTitle: 'Popular Items',
    products: [
      ['Delta VFD-EL 0.75 kW 1-phase (VFD007EL21A)', 'VFD Inverters', '⚡', 12500, 13900, '', 'https://www.myrosebd.com/demos/img/powertech/delta-el.svg'],
      ['Delta VFD-EL 1.5 kW 3-phase (VFD015EL43A)', 'VFD Inverters', '⚡', 16900, 18500, '', 'https://www.myrosebd.com/demos/img/powertech/delta-el.svg'],
      ['Delta MS300 2.2 kW 1-phase (VFD9A0MS21)', 'VFD Inverters', '⚡', 19900, 21500, '', 'https://www.myrosebd.com/demos/img/powertech/delta-ms300.svg'],
      ['Delta VFD-B 3.7 kW 3-phase (VFD037B43A)', 'VFD Inverters', '⚡', 29500, 32000, '', 'https://www.myrosebd.com/demos/img/powertech/delta-b.svg'],
      ['Delta VFD-B 7.5 kW 3-phase (VFD075B43A)', 'VFD Inverters', '⚡', 45900, '', '', 'https://www.myrosebd.com/demos/img/powertech/delta-b.svg'],
      ['Delta VFD-M 7.5 kW 440V (VFD075M43A)', 'VFD Inverters', '⚡', 42500, 45500, '', 'https://www.myrosebd.com/demos/img/powertech/delta-m.svg'],
      ['Delta C2000 11 kW for Knitting (VFD110C43A-21)', 'VFD Inverters', '⚡', 68900, '', '', 'https://www.myrosebd.com/demos/img/powertech/delta-c2000.svg'],
      ['Delta C2000 15 kW for Dyeing Machine', 'VFD Inverters', '⚡', 78500, 84000, '', 'https://www.myrosebd.com/demos/img/powertech/delta-c2000.svg'],
      ['Danfoss VLT Micro Drive FC51 2.2 kW', 'VFD Inverters', '⚡', 27500, 29900, '', 'https://www.myrosebd.com/demos/img/powertech/danfoss.svg'],
      ['Danfoss VLT FC302 5.5 kW', 'VFD Inverters', '⚡', 62000, '', '', 'https://www.myrosebd.com/demos/img/powertech/danfoss.svg'],
      ['Siemens SINAMICS V20 4 kW', 'VFD Inverters', '⚡', 34900, 37500, '', 'https://www.myrosebd.com/demos/img/powertech/siemens.svg'],
      ['INVT GD20 5.5 kW for Knitting Machine', 'VFD Inverters', '⚡', 31500, 33900, '', 'https://www.myrosebd.com/demos/img/powertech/invt.svg'],
      ['Mitsubishi FR-D720 1.5 kW', 'VFD Inverters', '⚡', 23900, '', '', 'https://www.myrosebd.com/demos/img/powertech/mitsubishi.svg'],
      ['Schneider Altivar ATV320 3 kW', 'VFD Inverters', '⚡', 38900, 41500, '', 'https://www.myrosebd.com/demos/img/powertech/schneider.svg'],
      ['PLC 16 I/O (DVP-SS2 type)', 'PLC', '🧠', 14500, 15900, '', 'photo-1753272691001-4d68806ac590'],
      ['PLC 32 I/O with Ethernet', 'PLC', '🧠', 32900, '', '', 'photo-1697071612388-1d1a86fb8cc1'],
      ['HMI Touch Screen 7"', 'HMI Screens', '📟', 18900, 20500, '', 'photo-1717386255773-a456c611dc4e'],
      ['HMI Touch Screen 10"', 'HMI Screens', '📟', 29500, '', '', 'photo-1717386255773-1e3037c81788'],
      ['AC Servo Motor 750 W + Drive', 'Servo Motors', '⚙️', 26500, 28900, '', 'photo-1524514587686-e2909d726e9b'],
      ['Servo Motor for Sewing Machine 550 W', 'Sewing Machine Parts', '🧵', 4900, 5900, '', 'photo-1768746350424-ee28a364dcf5'],
      ['Sewing Machine Control Box', 'Sewing Machine Parts', '🧵', 3200, '', '', 'photo-1741176505800-caaa3a52631a'],
      ['IGBT Module 1200V 100A', 'IGBT & Boards', '🔲', 6900, 7800, '', 'photo-1592659762303-90081d34b277'],
      ['Inverter Driver Board (PCB)', 'IGBT & Boards', '🔲', 7900, '', '', 'photo-1562408590-e32931084e23'],
      ['Control Panel with MCB & Contactor', 'Panels & Sensors', '🎛️', 24500, 26900, '', 'photo-1783419752280-46a2073ef7dc'],
      ['Proximity Sensor (pack of 5)', 'Panels & Sensors', '🎛️', 2490, '', '', 'photo-1697071354126-bbf6d7ea2acf'],
    ],
    options: { label: 'Rating', values: ['0.75 kW', '2.2 kW', '5.5 kW', '7.5 kW', '15 kW'] },
    note: 'Send your machine name and the old part’s model or a photo on WhatsApp — our engineer checks it fits, sets the VFD / PLC parameters and tests the machine. Repair and commissioning on request. Bulk orders get a quote.',
  };
  var K = window.ROSE_KINDS || {};
  K.accessories = { tabs: [['desc', 'Details', 'বিবরণ'], ['specs', 'Specs', 'স্পেক'], ['ship', 'Warranty', 'ওয়ারেন্টি']],
    specs: [['brand', 'Brand', 'ব্র্যান্ড', 'Original brand'], ['material', 'Material', 'ম্যাটেরিয়াল', 'Stainless steel / genuine leather'], ['water', 'Water resistance', 'পানিরোধী', '3 ATM'], ['warranty', 'Warranty', 'ওয়ারেন্টি', '1 year movement warranty'], ['box', 'In the box', 'বক্সে যা আছে', 'Gift box, warranty card']],
    ship: ['🎁 Comes in a gift box', '🚚 1-2 days in Dhaka, 2-4 days outside', '💵 Cash on delivery, check before you pay', '🔁 7-day exchange if anything is wrong'],
    opt: { labels: ['Colour', 'Size'], sets: [['Colour', ['Black', 'Brown', 'Silver', 'Gold']], ['Strap', ['Leather', 'Steel', 'Silicone']]],
      quick: { Colour: ['Black', 'Brown', 'Silver', 'Gold', 'Rose gold', 'Blue'], Size: ['38 mm', '40 mm', '42 mm', '44 mm', 'Free size'] } } };
  K.computer = { tabs: [['desc', 'Details', 'বিবরণ'], ['specs', 'Specs', 'স্পেক'], ['ship', 'Warranty', 'ওয়ারেন্টি']],
    specs: [['brand', 'Brand', 'ব্র্যান্ড', 'Original brand'], ['model', 'Model', 'মডেল', 'Latest model'], ['socket', 'Socket / Type', 'সকেট / ধরন', 'See the box'], ['speed', 'Speed', 'স্পিড', 'See the box'], ['warranty', 'Warranty', 'ওয়ারেন্টি', '3 years official warranty'], ['box', 'In the box', 'বক্সে যা আছে', 'Product, manual, invoice']],
    ship: ['🛡️ Official warranty with the invoice', '🔧 Free PC assembly in our shop', '🚚 Same day in Dhaka, 2-4 days outside', '💳 EMI with bank cards, cash on delivery'],
    opt: { labels: ['Model', 'Capacity'], sets: [['Capacity', ['8GB', '16GB', '32GB']], ['Storage', ['256GB', '512GB', '1TB']], ['Monitor', ['22"', '24"', '27"']]],
      quick: { Model: [], Capacity: ['8GB', '16GB', '32GB', '256GB', '512GB', '1TB', '2TB'] } } };
  K.industrial = { tabs: [['desc', 'Details', 'বিবরণ'], ['specs', 'Specs', 'স্পেক'], ['ship', 'Setup', 'সেটআপ']],
    specs: [['brand', 'Brand', 'ব্র্যান্ড', 'Delta / Danfoss / Siemens / INVT / Mitsubishi / Schneider'], ['rating', 'Power', 'পাওয়ার', 'See the model'], ['voltage', 'Input', 'ইনপুট', '220V 1-phase / 380V 3-phase'], ['use', 'Used in', 'কোথায় লাগে', 'Knitting, dyeing, sewing, compressor, pump'], ['warranty', 'Warranty', 'ওয়ারেন্টি', '1 year'], ['origin', 'Origin', 'উৎপত্তি', 'Imported']],
    ship: ['🔧 Our engineer sets the parameters and test-runs your machine', '🧾 VAT invoice for companies', '🚚 Same day to Gazipur, Savar, Narayanganj; courier all over Bangladesh', '💳 Bank transfer, bKash or cash on delivery'],
    opt: { labels: ['Rating', 'Pack'], sets: [['Power', ['1.5 kW', '2.2 kW', '5.5 kW', '7.5 kW']], ['Pack', ['1 pc', '5 pcs', '10 pcs']]],
      quick: { Rating: ['0.75 kW', '1.5 kW', '2.2 kW', '5.5 kW', '7.5 kW', '15 kW', '7" HMI', '10" HMI', '16 I/O', '32 I/O', '600V 50A', '1200V 100A'], Pack: ['1 pc', '5 pcs', '10 pcs', '50 pcs'] } } };
  var KO = window.ROSE_KIND_OF || (window.ROSE_KIND_OF = {});
  KO.dapperclub = 'accessories'; KO.bytebuild = 'computer'; KO.powertech = 'industrial';
  var KG = window.ROSE_DEMO_KG || (window.ROSE_DEMO_KG = {});
  KG.accessories = 0.3; KG.computer = 1; KG.industrial = 5;
})();
