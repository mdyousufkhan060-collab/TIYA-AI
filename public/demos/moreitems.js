/* 🔒 Dec 20 2026 13:39 (owner MD YOUSUF KHAN: "ফ্যাশনে থ্রি পিস, শাড়ি, মহিলাদের আইটেম… প্রত্যেকটা ওয়েবসাইট এরকম ভাবে দেখো,
   মানুষ চাইলে একটার ভিতরে ওই ক্যাটাগরির বিভিন্ন ধরনের প্রোডাক্ট যেন আপলোড দিতে পারে"): more categories + products for the
   DEMO shops, so each demo shows the whole range of its kind (a clothes shop has women's, men's and kids' wear, a grocery has
   fish, meat, eggs…). Added on top of stores.js (which stays LOCKED and untouched); loaded right after it.
   Customers' own shops are not touched: every shop owner already adds any category / product in Website Admin › CATEGORIES /
   PRODUCTS. Photos: Unsplash (free under the Unsplash License). Product = [name, category, emoji, price, old price, badge, photo]. */
(function () {
  var S = window.ROSE_STORES || {};
  var add = function (key, cats, products) {
    var s = S[key];
    if (!s) return;
    var have = {};
    (s.categories || []).forEach(function (c) { have[c[0]] = 1; });
    cats.forEach(function (c) { if (!have[c[0]]) s.categories.push(c); });
    s.products = (s.products || []).concat(products);
  };
  // Bangla names for the new categories (humanlook.js shows them on the demo home)
  window.ROSE_CAT_BN = Object.assign(window.ROSE_CAT_BN || {}, {
    'Three Piece': 'থ্রি পিস', 'Saree': 'শাড়ি', 'Kurti & Tops': 'কুর্তি ও টপস', 'Borka & Abaya': 'বোরকা ও আবায়া',
    'Panjabi': 'পাঞ্জাবি', 'Kids Wear': 'বাচ্চাদের পোশাক', 'Shoes': 'জুতা',
    'Fish & Meat': 'মাছ ও মাংস', 'Eggs & Dairy': 'ডিম ও দুধ', 'Kitchen': 'রান্নাঘর', 'Beds': 'খাট', 'Lighting': 'লাইট',
    'Baby Care': 'শিশুর যত্ন', 'Fashion': 'ফ্যাশন',
  });

  add('fashionhub',
    [['Three Piece', '👗'], ['Saree', '🥻'], ['Kurti & Tops', '👚'], ['Borka & Abaya', '🧕'], ['Panjabi', '🕌'], ['Kids Wear', '🧒'], ['Shoes', '👠']],
    [
      ['Red Embroidered Three Piece', 'Three Piece', '👗', 2450, 3200, 'New', 'photo-1759840278381-bf7d5e332050'],
      ['Pink Cotton Three Piece', 'Three Piece', '👗', 1850, 2400, '', 'photo-1790499401365-24d8268efe7f'],
      ['Blue Lawn Three Piece', 'Three Piece', '👗', 1650, 2100, '', 'photo-1780247723311-2dae151784d1'],
      ['Party Wear Three Piece', 'Three Piece', '👗', 2950, 3800, 'Hot', 'photo-1759840278862-ef629e9b0f64'],
      ['Red & Gold Katan Saree', 'Saree', '🥻', 4500, 5800, 'Best Seller', 'photo-1617633150878-7df1d12a9a57'],
      ['Green Silk Saree', 'Saree', '🥻', 3800, 4600, '', 'photo-1679006831648-7c9ea12e5807'],
      ['Pink & Orange Jamdani Saree', 'Saree', '🥻', 5200, 6500, 'New', 'photo-1617627143750-d86bc21e42bb'],
      ['Blue & Yellow Cotton Saree', 'Saree', '🥻', 1450, 1900, '', 'photo-1610189013429-a703f4b245cf'],
      ['Floral Print Kurti', 'Kurti & Tops', '👚', 950, 1250, '', 'photo-1766556514059-303c3b790424'],
      ['Blue Floral Tunic Set', 'Kurti & Tops', '👚', 1350, 1700, 'New', 'photo-1768289222345-64b6b53bf78b'],
      ['Leaf Embroidery Kurti', 'Kurti & Tops', '👚', 1150, 1500, '', 'photo-1768289222318-fd35f29a8403'],
      ['Patterned Kurti & Pant', 'Kurti & Tops', '👚', 1550, 1950, '', 'photo-1768478701607-db8c96dbb87f'],
      ['Printed Abaya (Free Size)', 'Borka & Abaya', '🧕', 2200, 2800, 'New', 'photo-1570771887955-9d20fd91403e'],
      ['Black Dubai Borka', 'Borka & Abaya', '🧕', 2600, 3200, 'Best Seller', 'photo-1570771887955-9d20fd91403e'],
      ['Navy Cotton Panjabi', 'Panjabi', '🕌', 1650, 2100, 'Eid', 'photo-1759567066672-4b9f48000096'],
      ['White Thobe / Jubba', 'Panjabi', '🕌', 1450, 1800, '', 'photo-1554400695-5973d75d179e'],
      ['Girls Party Frock', 'Kids Wear', '🧒', 850, 1100, '', 'photo-1599624427857-461fd60c23e5'],
      ['Boys Denim Jacket', 'Kids Wear', '🧒', 1250, 1600, '', 'photo-1554889160-1f693e60f196'],
      ['Kids Cotton T-Shirt', 'Kids Wear', '🧒', 350, 450, '', 'photo-1628345703968-6767aeea2728'],
      ['Floral Ladies Pumps', 'Shoes', '👠', 1450, 1850, '', 'photo-1543163521-1bf539c55dd2'],
      ['White Party Heels', 'Shoes', '👠', 1650, 2200, 'New', 'photo-1670938258821-2956d4ce9c9b'],
      ['Running Sneakers', 'Shoes', '👟', 1950, 2600, '', 'photo-1560769629-975ec94e6a86'],
    ]);

  add('sotadari',
    [['Fish & Meat', '🐟'], ['Eggs & Dairy', '🥚']],
    [
      ['Fresh River Fish (1 kg)', 'Fish & Meat', '🐟', 380, 420, 'Fresh', 'photo-1498654200943-1088dd4438ae'],
      ['Fish on Ice (1 kg)', 'Fish & Meat', '🐟', 450, 500, '', 'photo-1576330383200-2bf325cfec52'],
      ['Fish Fillet (500 g)', 'Fish & Meat', '🐟', 320, 360, '', 'photo-1499125562588-29fb8a56b5d5'],
      ['Beef Cut (1 kg)', 'Fish & Meat', '🥩', 780, 820, '', 'photo-1599600657272-a747c46ebf9a'],
      ['Farm Brown Eggs (12 pcs)', 'Eggs & Dairy', '🥚', 165, 180, 'Fresh', 'photo-1506976785307-8732e854ad03'],
      ['Deshi Eggs (12 pcs)', 'Eggs & Dairy', '🥚', 210, 230, '', 'photo-1518569656558-1f25e69d93d7'],
      ['Eggs Basket (30 pcs)', 'Eggs & Dairy', '🥚', 390, 420, '', 'photo-1559738928-5d5dc5c2458d'],
    ]);

  add('shopshotoi',
    [['Fashion', '👗'], ['Kitchen', '🍳'], ['Baby Care', '🍼']],
    [
      ['Ladies Three Piece', 'Fashion', '👗', 1850, 2400, '', 'photo-1790499401365-24d8268efe7f'],
      ['Cotton Saree', 'Fashion', '🥻', 1450, 1900, '', 'photo-1610189013429-a703f4b245cf'],
      ['Men Panjabi', 'Fashion', '🕌', 1650, 2100, '', 'photo-1759567066672-4b9f48000096'],
      ['Kitchen Cookware Shelf Set', 'Kitchen', '🍳', 2400, 2900, '', 'photo-1556910096-6f5e72db6803'],
      ['Drawer Cutlery Organizer', 'Kitchen', '🍴', 650, 850, '', 'photo-1783099780120-9519bd6f7251'],
      ['Baking Pan & Board Set', 'Kitchen', '🍳', 1250, 1600, '', 'photo-1786413847287-b746f56cd1af'],
      ['Baby Diaper Pack', 'Baby Care', '🍼', 1150, 1300, '', 'photo-1584839404042-8bc21d240e91'],
      ['Baby Cotton Onesie Set', 'Baby Care', '👶', 550, 700, '', 'photo-1622290291720-ac961c43ee30'],
      ['Soft Toy Basket', 'Baby Care', '🧸', 850, 1100, '', 'photo-1780399382196-5713cf936f3f'],
    ]);

  add('homenest',
    [['Beds', '🛏️'], ['Lighting', '💡']],
    [
      ['Wooden Double Bed', 'Beds', '🛏️', 32000, 38000, 'Best Seller', 'photo-1617325247661-675ab4b64ae2'],
      ['White Bed Frame (Queen)', 'Beds', '🛏️', 28500, 33000, '', 'photo-1610307522657-8c0304960189'],
      ['Modern Bed with Side Table', 'Beds', '🛏️', 45000, 52000, 'New', 'photo-1779903726446-6f796d533d47'],
      ['White Pendant Lamp', 'Lighting', '💡', 2200, 2800, '', 'photo-1565814329452-e1efa11c5b89'],
      ['Black Pendant Lamp', 'Lighting', '💡', 2600, 3200, '', 'photo-1592622515232-6e3e2a0d3d9a'],
      ['Wicker Ceiling Light', 'Lighting', '💡', 1950, 2500, 'New', 'photo-1643509877015-c90830bb8519'],
    ]);

  add('medicare',
    [['Baby Care', '🍼']],
    [
      ['Baby Diapers (Medium, 40)', 'Baby Care', '🍼', 1150, 1300, '', 'photo-1584839404042-8bc21d240e91'],
      ['Baby Diaper Pack (Large)', 'Baby Care', '🍼', 1290, 1450, '', 'photo-1695998575483-b215c8b2f619'],
      ['Baby Cotton Onesie', 'Baby Care', '👶', 450, 550, '', 'photo-1552511762-898bfd9fb837'],
    ]);
})();
