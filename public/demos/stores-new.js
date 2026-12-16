/* Dec 16 2026 (owner: "আরো ২–৩টা ওয়েবসাইট রেডি করো: চশমা-ঘড়ি-মানিব্যাগ, কম্পিউটার পার্টস-মনিটর, ইন্ডাস্ট্রিয়াল ইনভার্টার-IGBT-IC"):
   3 NEW demo designs — PREVIEW ONLY until the owner says OK (then they join the demo list, home page and the agents' knowledge).
   Same data shape as stores.js. Photos: Unsplash (free under the Unsplash License). Own file; store.html loads it after stores.js. */
(function () {
  var S = window.ROSE_STORES || (window.ROSE_STORES = {});
  S.dapperclub = {
    name: 'Dapper Club', tagline: 'Watches · Sunglasses · Wallets', logo: '⌚', type: 'Watches & accessories',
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
    name: 'ByteBuild', tagline: 'PC Parts · Monitors · Builds', logo: '🖥️', type: 'Computer parts',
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
  S.powertech = {
    name: 'PowerTech Industrial', tagline: 'Inverters · IGBT · IC · Panels', logo: '⚡', type: 'Industrial & electrical',
    color: '#1e3a8a', accent: '#f59e0b', city: 'Dhaka',
    banners: [
      { title: 'Industrial Inverters & Drives', badge: 'Factory price', icon: '⚡', bg: 'linear-gradient(120deg,#1e3a8a,#f59e0b)', img: 'photo-1509389807183-f0fbe962761a' },
      { title: 'IGBT, IC & Spare Parts in Stock', badge: 'Bulk discount', icon: '🔌', bg: 'linear-gradient(120deg,#e0e7ff,#93c5fd)', img: 'photo-1518770660439-4636190af475' },
    ],
    trust: ['🏭 For factories & workshops', '🧾 VAT invoice', '🚚 All over Bangladesh', '📞 Engineer support'],
    categories: [['Inverters & Drives', '⚡'], ['IGBT Modules', '🔲'], ['ICs & Chips', '🧩'], ['Control Panels', '🎛️'], ['Breakers & Wires', '🔌'], ['Test Tools', '🔧']],
    sectionTitle: 'Popular Items',
    products: [
      ['3-Phase Industrial Inverter 5.5 kW', 'Inverters & Drives', '⚡', 38500, 42000, '', 'photo-1509389807183-f0fbe962761a'],
      ['Variable Frequency Drive 2.2 kW', 'Inverters & Drives', '⚡', 21500, 23900, '', 'photo-1544724569-5f546fd6f2b5'],
      ['Power Transformer Unit', 'Inverters & Drives', '⚡', 96000, '', '', 'photo-1509390144018-eeaf65052242'],
      ['IGBT Module 1200V 100A', 'IGBT Modules', '🔲', 6900, 7800, '', 'photo-1592659762303-90081d34b277'],
      ['IGBT Module 600V 50A', 'IGBT Modules', '🔲', 3900, '', '', 'photo-1765256931300-ceeaed648d21'],
      ['Microcontroller IC (pack of 10)', 'ICs & Chips', '🧩', 1450, 1690, '', 'photo-1640955785023-1854685dae05'],
      ['Power Driver IC', 'ICs & Chips', '🧩', 690, '', '', 'photo-1675602488512-bdd631490fcb'],
      ['Assorted Electronic Components Kit', 'ICs & Chips', '🧩', 2290, 2690, '', 'photo-1754572861240-5b3f5a5959ea'],
      ['PLC Control Panel Board', 'Control Panels', '🎛️', 18500, 19900, '', 'photo-1783419752280-46a2073ef7dc'],
      ['Inverter Control Board (PCB)', 'Control Panels', '🎛️', 7900, '', '', 'photo-1562408590-e32931084e23'],
      ['MCB Circuit Breaker Set', 'Breakers & Wires', '🔌', 2490, 2890, '', 'photo-1635335874521-7987db781153'],
      ['Industrial Cable Roll', 'Breakers & Wires', '🔌', 5900, '', '', 'photo-1761507320645-b11a00bfcc34'],
      ['Digital Multimeter', 'Test Tools', '🔧', 1890, 2290, '', 'photo-1758101755915-462eddc23f57'],
      ['Precision Tool Set', 'Test Tools', '🔧', 1490, '', '', 'photo-1621713827010-ed4f67435aca'],
    ],
    options: { label: 'Rating', values: ['Standard', 'Heavy duty'] },
    note: 'Send the model number or a photo of the old part on WhatsApp — our engineer confirms the right one before delivery. Bulk orders get a quote.',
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
  K.industrial = { tabs: [['desc', 'Details', 'বিবরণ'], ['specs', 'Specs', 'স্পেক'], ['ship', 'Delivery', 'ডেলিভারি']],
    specs: [['brand', 'Brand', 'ব্র্যান্ড', 'Original brand'], ['rating', 'Rating', 'রেটিং', 'See the datasheet'], ['voltage', 'Voltage', 'ভোল্টেজ', '220V / 380V'], ['warranty', 'Warranty', 'ওয়ারেন্টি', '1 year'], ['origin', 'Origin', 'উৎপত্তি', 'Imported']],
    ship: ['🧾 VAT invoice for companies', '🚚 Courier or truck all over Bangladesh', '📞 Engineer checks the model before delivery', '💳 Bank transfer, bKash or cash on delivery'],
    opt: { labels: ['Rating', 'Pack'], sets: [['Power', ['1.5 kW', '2.2 kW', '5.5 kW', '7.5 kW']], ['Pack', ['1 pc', '5 pcs', '10 pcs']]],
      quick: { Rating: ['1.5 kW', '2.2 kW', '5.5 kW', '7.5 kW', '600V 50A', '1200V 100A'], Pack: ['1 pc', '5 pcs', '10 pcs', '50 pcs', '100 pcs'] } } };
  var KO = window.ROSE_KIND_OF || (window.ROSE_KIND_OF = {});
  KO.dapperclub = 'accessories'; KO.bytebuild = 'computer'; KO.powertech = 'industrial';
  var KG = window.ROSE_DEMO_KG || (window.ROSE_DEMO_KG = {});
  KG.accessories = 0.3; KG.computer = 1; KG.industrial = 5;
})();
