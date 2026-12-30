/* LOCKED (owner, Nov 28 2026): 12 demo designs. Do not change unless the owner asks.
   ROSE Store Builder: demo store data. Photos: Unsplash (free under the Unsplash License). */
window.ROSE_IMG = function (id, w) { if (/^https?:/.test(String(id || ''))) return id; /* Dec 5 2026: full photo links (tour demo) */ return 'https://images.unsplash.com/' + id + '?auto=format&fit=crop&q=70&w=' + (w || 420); }; /* Dec 7 2026 (owner: faster shops): cards 420 px (was 600), big photos ask 900 themselves */
window.ROSE_STORES = {
  foodbazaar: {
    name: 'Khabarwala', nameBn: 'খাবারওয়ালা', tagline: 'গরম খাবার, ঘরে ডেলিভারি', logo: '🍽️', type: 'Food delivery',
    color: '#16a34a', accent: '#facc15', city: 'Dhaka',
    banners: [
      { title: 'Delicious Food Delivered at Your Door', badge: 'Up to 50% OFF', icon: '🍔', bg: 'linear-gradient(120deg,#d9f99d,#facc15)', img: 'photo-1568901346375-23c9450c58cd' },
      { title: 'Hot & Fresh Pizza Every Day', badge: 'Buy 1 Get 1', icon: '🍕', bg: 'linear-gradient(120deg,#fde68a,#fb923c)', img: 'photo-1513104890138-7c749659a591' },
    ],
    trust: ['🚚 30 min delivery', '✅ Hygienic kitchen', '💬 24/7 Support', '💳 Easy payment'],
    categories: [['Burger', '🍔'], ['Pizza', '🍕'], ['Fried Chicken', '🍗'], ['Biryani', '🍛'], ['Drinks', '🧋'], ['Desserts', '🍰']],
    sectionTitle: 'Popular Foods',
    products: [
      ['Classic Beef Burger', 'Burger', '🍔', 220, 280, '', 'photo-1568901346375-23c9450c58cd'],
      ['Double Cheese Burger', 'Burger', '🍔', 320, 380, '', 'photo-1572802419224-296b0aeee0d9'],
      ['Smash Burger Combo', 'Burger', '🍔', 390, 450, '', 'photo-1586190848861-99aa4a171e90'],
      ['Cheese Pizza 10"', 'Pizza', '🍕', 549, 699, '', 'photo-1513104890138-7c749659a591'],
      ['Chicken Pizza 12"', 'Pizza', '🍕', 799, 950, '', 'photo-1565299624946-b28f40a0ae38'],
      ['Fried Chicken Platter', 'Fried Chicken', '🍗', 350, 420, '', 'photo-1569058242253-92a9c755a0ec'],
      ['BBQ Chicken Wings 6 pcs', 'Fried Chicken', '🍗', 290, 340, '', 'photo-1766589221606-08bc21fa1acd'],
      ['Chicken Biryani', 'Biryani', '🍛', 260, 300, '', 'photo-1589302168068-964664d93dc0'],
      ['Kacchi Biryani', 'Biryani', '🍛', 380, 420, '', 'photo-1631515243349-e0cb75fb8d3a'],
      ['Iced Latte', 'Drinks', '🧋', 180, 220, '', 'photo-1461023058943-07fcbe16d735'],
      ['Cold Coffee', 'Drinks', '🧋', 150, 190, '', 'photo-1562447457-579fc34967fb'],
      ['Chocolate Cake (1 lb)', 'Desserts', '🍰', 650, 750, '', 'photo-1606983340126-99ab4feaa64a'],
    ],
    options: { label: 'Portion', values: ['Regular', 'Large'] },
    note: 'Delivery inside Dhaka in 30-45 minutes. Choose a time slot at checkout.',
  },
  fashionhub: {
    name: 'Poshakmela', nameBn: 'পোশাকমেলা', tagline: 'থ্রি পিস, শাড়ি, শার্ট, প্যান্ট', logo: '👕', type: 'Clothing',
    color: '#6d28d9', accent: '#facc15', city: 'Dhaka',
    banners: [
      { title: 'Three Piece & Saree Collection', badge: 'New Collection', icon: '👗', bg: 'linear-gradient(120deg,#ede9fe,#c4b5fd)', img: 'photo-1713621181744-44c07e82f088' }, // owner Dec 25 2026: women's items first
      { title: 'New Collection: T-Shirts & Polo', badge: 'Up to 60% OFF', icon: '👕', bg: 'linear-gradient(120deg,#ede9fe,#c4b5fd)', img: 'photo-1521572163474-6864f9cf17ab' },
      { title: 'Men\'s Fashion Week', badge: 'Up to 70% OFF', icon: '🧥', bg: 'linear-gradient(120deg,#c4b5fd,#7c3aed)', img: 'photo-1489987707025-afc232f7ea0f' },
    ],
    trust: ['🚚 Free delivery 999+', '🔁 7 days easy return', '✅ 100% cotton', '💬 Live chat'],
    categories: [['T-Shirts', '👕'], ['Polo Shirts', '👔'], ['Shirts', '🥼'], ['Hoodies', '🧥'], ['Jeans', '👖']],
    sectionTitle: 'Hot Deals',
    products: [
      ['White Cotton T-Shirt', 'T-Shirts', '👕', 399, 799, '', 'photo-1581655353564-df123a1eb820'],
      ['Black Crew Neck Tee', 'T-Shirts', '👕', 449, 699, '', 'photo-1583743814966-8936f5b7be1a'],
      ['Graphic Print Tee', 'T-Shirts', '👕', 499, 799, '', 'photo-1778426140719-26f148a046ce'],
      ['Classic Polo Shirt', 'Polo Shirts', '👔', 699, 999, '', 'photo-1779907448384-bcd21af9bbbf'],
      ['Casual Blue Shirt', 'Shirts', '🥼', 890, 1290, '', 'photo-1740711152088-88a009e877bb'],
      ['White Hoodie', 'Hoodies', '🧥', 1290, 1890, '', 'photo-1620799140188-3b2a02fd9a77'],
      ['Black Slogan Hoodie', 'Hoodies', '🧥', 1390, 1990, '', 'photo-1680292783974-a9a336c10366'],
      ['Slim Fit Blue Jeans', 'Jeans', '👖', 1190, 1590, '', 'photo-1602293589930-45aad59ba3ab'],
      ['Classic Denim Jeans', 'Jeans', '👖', 1290, 1690, '', 'photo-1631112230741-446762ee05ac'],
    ],
    options: { label: 'Size', values: ['S', 'M', 'L', 'XL', 'XXL'] },
    note: 'Size chart: M = chest 38", L = 40", XL = 42". Exchange within 7 days.',
  },
  sotadari: {
    name: 'Bazarjhuri', nameBn: 'বাজারঝুড়ি', tagline: 'চাল, ডাল, মাছ, সবজি', logo: '🛒', type: 'Grocery',
    color: '#15803d', accent: '#facc15', city: 'Dhaka',
    banners: [
      { title: 'Fresh & Healthy Products', badge: 'Up to 50% OFF', icon: '🥬', bg: 'linear-gradient(120deg,#dcfce7,#86efac)', img: 'photo-1488459716781-31db52582fe9' },
      { title: 'Daily Needs, Better Life', badge: 'Flash Deal', icon: '🧺', bg: 'linear-gradient(120deg,#fef9c3,#fde047)', img: 'photo-1604719312566-8912e9227c6a' },
    ],
    trust: ['🚚 Fast delivery', '✅ Secure payment', '🎧 24/7 Support', '🔁 Easy return'],
    categories: [['Vegetables', '🥦'], ['Fruits', '🍎'], ['Groceries', '🧂']],
    sectionTitle: 'Flash Deal',
    products: [
      ['Potatoes 1kg', 'Vegetables', '🥔', 35, 45, '', 'photo-1518977676601-b53f82aba655'],
      ['Mixed Vegetables Pack', 'Vegetables', '🥦', 180, 220, '', 'photo-1542838132-92c53300491e'],
      ['Fresh Veg Box (family)', 'Vegetables', '🥕', 450, 550, '', 'photo-1597362925123-77861d3fbac7'],
      ['Broccoli & Peppers Mix', 'Vegetables', '🥦', 240, 280, '', 'photo-1590779033100-9f60a05a013d'],
      ['Strawberries 250g', 'Fruits', '🍓', 220, 280, '', 'photo-1601004890684-d8cbf643f5f2'],
      ['Orange 1kg', 'Fruits', '🍊', 260, 300, '', 'photo-1557800636-894a64c1696f'],
      ['Pineapple (1 pc)', 'Fruits', '🍍', 90, 120, '', 'photo-1550258987-190a2d41a8ba'],
      ['Cherries 250g', 'Fruits', '🍒', 450, 520, '', 'photo-1559181567-c3190ca9959b'],
      ['Apples & Bananas Box', 'Fruits', '🍎', 650, 750, '', 'photo-1588964895597-cfccd6e2dbf9'],
      ['Fruit Basket Gift', 'Fruits', '🧺', 1500, 1800, '', 'photo-1619566636858-adf3ef46400b'],
      ['Spices Combo Pack', 'Groceries', '🧂', 350, 420, '', 'photo-1757801752791-8bcd63cec878'],
    ],
    options: { label: 'Weight', values: ['500g', '1kg', '2kg', '5kg'] },
    note: 'Minimum order 300 Tk. Free delivery over 1,000 Tk.',
  },
  shopshotoi: {
    name: 'Shobponno', nameBn: 'সবপণ্য', tagline: 'এক দোকানে সব কিছু', logo: '🛍️', type: 'Marketplace',
    color: '#ea580c', accent: '#fde047', city: 'Dhaka',
    banners: [
      { title: 'Big Savings This Season!', badge: 'Up to 70% OFF', icon: '🛍️', bg: 'linear-gradient(120deg,#fb923c,#f97316)', img: 'photo-1788458131906-d0878ba5fa4d' },
      { title: 'Music On, World Off', badge: 'Headphones from 899 Tk', icon: '🎧', bg: 'linear-gradient(120deg,#f9a8d4,#ec4899)', img: 'photo-1515940175183-6798529cb860' },
    ],
    trust: ['🚚 Free delivery 499+', '🔁 Easy return', '🎧 24/7 Support', '💳 Secure payment'],
    categories: [['Audio', '🎧'], ['Watches', '⌚'], ['Computers', '💻'], ['Home & Living', '🏠'], ['Beauty', '💄']],
    sectionTitle: 'Flash Sale',
    products: [
      ['Wireless Earbuds Pro', 'Audio', '🎧', 1290, 2599, '', 'photo-1770292170233-5d9e235ec739'],
      ['Earbuds with Charging Case', 'Audio', '🎧', 899, 1999, '', 'photo-1606841837239-c5a1a4a07af7'],
      ['Wireless Headphones', 'Audio', '🎧', 2490, 3990, '', 'photo-1609081219090-a6d81d3085bf'],
      ['Pink Wireless Headphones', 'Audio', '🎧', 2190, 3490, '', 'photo-1613040809024-b4ef7ba99bc3'],
      ['Smart Watch Silver', 'Watches', '⌚', 2990, 4990, '', 'photo-1596236100223-f3c656de3038'],
      ['Smart Watch Red Band', 'Watches', '⌚', 2790, 4590, '', 'photo-1619037961390-f2047d89bc55'],
      ['Slim Laptop 14"', 'Computers', '💻', 54990, 62990, '', 'photo-1595303526913-c7037797ebe7'],
      ['Tablet Travel Kit', 'Computers', '📱', 24990, 29990, '', 'photo-1468495244123-6c6c332eeece'],
      ['Pendant Lamp Set', 'Home & Living', '💡', 2990, 3990, '', 'photo-1540932239986-30128078f3c5'],
      ['Indoor Plant with Pot', 'Home & Living', '🪴', 850, 1200, '', 'photo-1618220179428-22790b461013'],
      ['Skincare Essentials', 'Beauty', '🧴', 1450, 1990, '', 'photo-1757800945999-ed0fa905d0f5'],
    ],
    options: { label: 'Colour', values: ['Black', 'White', 'Blue'] },
    note: 'Cash on delivery all over Bangladesh. 7-day return.',
  },
  homenest: {
    name: 'Furniturebari', nameBn: 'ফার্নিচারবাড়ি', tagline: 'সোফা, খাট, আলমারি', logo: '🛋️', type: 'Furniture',
    color: '#92400e', accent: '#fbbf24', city: 'Dhaka',
    banners: [
      { title: 'Solid Wood Furniture, Made to Last', badge: 'EMI 0% for 6 months', icon: '🛋️', bg: 'linear-gradient(120deg,#fef3c7,#d6a46a)', img: 'photo-1583847268964-b28dc8f51f92' },
      { title: 'New Living Room Collection', badge: 'Free fitting', icon: '🛋️', bg: 'linear-gradient(120deg,#fde68a,#b45309)', img: 'photo-1631679706909-1844bbd07221' },
    ],
    trust: ['🚚 Home delivery', '🔧 Free fitting', '💳 EMI available', '🏬 Visit showroom'],
    categories: [['Sofas', '🛋️'], ['Dining', '🍽️'], ['Chairs', '🪑'], ['Office', '💼'], ['Decor', '🪴']],
    sectionTitle: 'Best Sellers',
    products: [
      ['Green Fabric Sofa 3 Seater', 'Sofas', '🛋️', 38500, 44000, '', 'photo-1555041469-a586c61ea9bc'],
      ['Red Fabric Sofa', 'Sofas', '🛋️', 34500, 39000, '', 'photo-1567016432779-094069958ea5'],
      ['Brown & White Couch', 'Sofas', '🛋️', 42000, 48500, '', 'photo-1599696848652-f0ff23bc911f'],
      ['Round Dining Set 4 Seat', 'Dining', '🍽️', 29500, 34000, '', 'photo-1616486338812-3dadae4b4ace'],
      ['Yellow Accent Chair', 'Chairs', '🪑', 8900, 10500, '', 'photo-1586023492125-27b2c045efd7'],
      ['Grey Padded Chair', 'Chairs', '🪑', 7500, 8900, '', 'photo-1580480055273-228ff5388ef8'],
      ['Round Armchair', 'Chairs', '🪑', 12500, 14800, '', 'photo-1759722667456-71e7bfd118b2'],
      ['Office Rolling Chair', 'Office', '💼', 9800, 11500, '', 'photo-1612372606404-0ab33e7187ee'],
      ['Wooden Bar Stool', 'Chairs', '🪑', 3200, 3900, '', 'photo-1503602642458-232111445657'],
      ['Pendant Lamp Set', 'Decor', '💡', 2990, 3990, '', 'photo-1540932239986-30128078f3c5'],
      ['Indoor Plant & Pot', 'Decor', '🪴', 850, 1200, '', 'photo-1618220179428-22790b461013'],
    ],
    options: { label: 'Material', values: ['Segun (teak)', 'Mahogany', 'Walnut', 'White'] },
    note: 'Size and wood type can be changed. EMI with selected bank cards. Showroom: Gulshan-1, Dhaka (demo).',
  },
  medicare: {
    name: 'Oshudhghor', nameBn: 'ওষুধঘর', tagline: 'ওষুধ ও স্বাস্থ্যপণ্য', logo: '💊', type: 'Pharmacy',
    color: '#0e7490', accent: '#5eead4', city: 'Dhaka',
    pharmacy: true, licence: 'DL-0000-DEMO',
    banners: [
      { title: 'Medicine at Your Door', badge: 'Upload prescription', icon: '💊', bg: 'linear-gradient(120deg,#cffafe,#67e8f9)', img: 'photo-1607874963930-2edecc67a25a' },
      { title: 'Vitamins & Health Care', badge: 'Up to 15% OFF', icon: '🍊', bg: 'linear-gradient(120deg,#ccfbf1,#2dd4bf)', img: 'photo-1628771065518-0d82f1938462' },
    ],
    trust: ['📄 Prescription check', '👩‍⚕️ Licensed pharmacist', '🚚 Same day in Dhaka', '✅ Genuine medicine'],
    categories: [['Medicine', '💊'], ['OTC', '🩹'], ['Vitamins', '🍊'], ['Personal Care', '🧴'], ['Devices', '⌚']],
    sectionTitle: 'Popular Items',
    products: [
      ['Paracetamol 500mg (strip)', 'OTC', '💊', 12, 15, '', 'photo-1584308666744-24d5c474f2ae'],
      ['Antacid Tablet (strip)', 'OTC', '💊', 30, 35, '', 'photo-1631549916768-4119b2e5f926'],
      ['Vitamin C 500mg (30)', 'Vitamins', '🍊', 250, 300, '', 'photo-1607619056574-7b8d3ee536b2'],
      ['Omega-3 Capsules (30)', 'Vitamins', '💊', 650, 750, '', 'photo-1761767380566-7a86c3e653a3'],
      ['Multivitamin (60)', 'Vitamins', '💊', 890, 990, '', 'photo-1628771065518-0d82f1938462'],
      ['Antibiotic Capsule (Rx)', 'Medicine', '💊', 180, 200, 'rx', 'photo-1587854692152-cbe660dbde88'],
      ['Blood Pressure Tablet (Rx)', 'Medicine', '💊', 120, 140, 'rx', 'photo-1783935795030-fea312b9d08c'],
      ['Skin Care Lotion', 'Personal Care', '🧴', 450, 520, '', 'photo-1757800945999-ed0fa905d0f5'],
      ['Fitness Tracker Watch', 'Devices', '⌚', 2990, 3990, '', 'photo-1434494878577-86c23bcb06b9'],
    ],
    note: 'Medicines marked Rx need a doctor’s prescription. A licensed pharmacist checks every prescription. Ask your doctor or pharmacist about dose.',
  },
  printpack: {
    name: 'Printghor', nameBn: 'প্রিন্টঘর', tagline: 'স্টিকার, লেবেল, প্যাকেট', logo: '🏷️', type: 'Printing & packaging',
    color: '#be185d', accent: '#fde047', city: 'Dhaka',
    banners: [
      { title: 'Custom Stickers & Labels with Your Logo', badge: 'From 1.5 Tk per piece', icon: '🏷️', bg: 'linear-gradient(120deg,#fce7f3,#f472b6)', img: 'photo-1621252756235-7f37e5e5125e' },
      { title: 'Printed Paper Bags & Boxes for Shops', badge: 'Free design help', icon: '🛍️', bg: 'linear-gradient(120deg,#fef9c3,#f59e0b)', img: 'photo-1573855619003-97b4799dcd8b' },
    ],
    trust: ['🎨 Free design proof', '🖨️ Print in 3-5 days', '📦 Bulk price', '🚚 All Bangladesh delivery'],
    categories: [['Stickers', '⭐'], ['Labels', '🏷️'], ['Paper Bags', '🛍️'], ['Boxes', '📦'], ['Cards', '💳'], ['Tape & Wrap', '🎀']],
    sectionTitle: 'Best Sellers',
    products: [
      ['Die-Cut Logo Stickers (100 pcs)', 'Stickers', '⭐', 450, 600, '', 'photo-1621252756235-7f37e5e5125e'],
      ['Round Product Labels 2 inch (500 pcs)', 'Labels', '🏷️', 950, 1200, '', 'photo-1602599497039-3e98f30adab4'],
      ['Thank You Stickers (200 pcs)', 'Stickers', '⭐', 380, 500, '', 'photo-1612314578108-cdd41a612f2a'],
      ['Kraft Paper Bag with Handle (100 pcs)', 'Paper Bags', '🛍️', 2200, 2600, '', 'photo-1513884923967-4b182ef167ab'],
      ['Printed Shopping Bag Medium (100 pcs)', 'Paper Bags', '🛍️', 2850, 3300, '', 'photo-1573855619003-97b4799dcd8b'],
      ['Brown Paper Bag Small (100 pcs)', 'Paper Bags', '🛍️', 900, 1100, '', 'photo-1633414654227-2b5ea828b3ef'],
      ['Cotton Tote Bag with Print (25 pcs)', 'Paper Bags', '👜', 3750, 4500, '', 'photo-1561715276-a2d087060f1d'],
      ['Kraft Mailer Box 8×6×3 in (50 pcs)', 'Boxes', '📦', 2400, 2900, '', 'photo-1626253934161-08cfea22e968'],
      ['Shipping Carton Box (50 pcs)', 'Boxes', '📦', 1950, 2300, '', 'photo-1618381297523-e6c0ab13a5b2'],
      ['White Product Box with Logo (100 pcs)', 'Boxes', '📦', 3200, 3800, '', 'photo-1573376670774-4427757f7963'],
      ['Business Cards Matte (500 pcs)', 'Cards', '💳', 650, 850, '', 'photo-1513710281312-7a43f9cdbfcc'],
      ['Thank You Cards A6 (100 pcs)', 'Cards', '💌', 550, 700, '', 'photo-1624567881801-a5a85867d990'],
      ['Brand Packing Tape 2 inch (6 rolls)', 'Tape & Wrap', '🎀', 720, 900, '', 'photo-1595246135406-803418233494'],
      ['Eco Kraft Wrapping Paper (50 sheets)', 'Tape & Wrap', '🎀', 480, 600, '', 'photo-1695131020621-f10f73442c42'],
    ],
    options: { label: 'Quantity', values: ['100 pcs', '500 pcs', '1000 pcs'] },
    note: 'Send your logo after you order (WhatsApp or e-mail). We send a design proof first and print only after you say OK. Bulk price for 1000+ pieces.',
  },
  // ---- 5 more designs (owner, Nov 28 2026). Each shop keeps only its own kind of products. ----
  glowbeauty: {
    name: 'Beautymela', nameBn: 'বিউটিমেলা', tagline: 'মেকআপ ও স্কিন কেয়ার', logo: '💄', type: 'Beauty & cosmetics',
    color: '#db2777', accent: '#fde047', city: 'Dhaka',
    banners: [
      { title: 'Makeup & Skincare, 100% Original', badge: 'Up to 40% OFF', icon: '💄', bg: 'linear-gradient(120deg,#fce7f3,#f9a8d4)', img: 'photo-1596462502278-27bfdc403348' },
      { title: 'Your Daily Skincare Routine', badge: 'Combo save 25%', icon: '🧴', bg: 'linear-gradient(120deg,#fdf2f8,#f472b6)', img: 'photo-1598440947619-2c35fc9aa908' },
    ],
    trust: ['✅ 100% original', '🚚 1-2 days in Dhaka', '🔁 Easy return (sealed)', '💬 Skin care advice'],
    categories: [['Makeup', '💄'], ['Skincare', '🧴'], ['Hair Care', '💇'], ['Fragrance', '🌸'], ['Body Care', '🛁'], ['Combo Offers', '🎁']],
    sectionTitle: 'Best Sellers',
    products: [
      ['Matte Lipstick (Red)', 'Makeup', '💄', 550, 750, '', 'photo-1586495777744-4413f21062fa'],
      ['Liquid Lipstick 4 Shades', 'Makeup', '💄', 1250, 1600, '', 'photo-1631214499500-2e34edcaccfe'],
      ['Makeup Brush Set (12 pcs)', 'Makeup', '🖌️', 990, 1450, '', 'photo-1620464003286-a5b0d79f32c2'],
      ['Everyday Makeup Kit', 'Makeup', '💄', 2450, 3200, '', 'photo-1512496015851-a90fb38ba796'],
      ['Vitamin C Face Serum 30 ml', 'Skincare', '🧴', 890, 1200, '', 'photo-1608571423902-eed4a5ad8108'],
      ['Moisturizing Face Cream 50 g', 'Skincare', '🧴', 690, 950, '', 'photo-1585945037805-5fd82c2e60b1'],
      ['Shampoo & Conditioner Set', 'Hair Care', '💇', 1150, 1500, '', 'photo-1786737554096-4b22c03ad991'],
      ['Hair Serum 100 ml', 'Hair Care', '💇', 650, 850, '', 'photo-1760895535234-2c39c57cf187'],
      ['Floral Eau de Parfum 50 ml', 'Fragrance', '🌸', 1890, 2500, '', 'photo-1458538977777-0549b2370168'],
      ['Oud Perfume 50 ml', 'Fragrance', '🌸', 2290, 2900, '', 'photo-1594035910387-fea47794261f'],
      ['Body Lotion 200 ml', 'Body Care', '🛁', 450, 600, '', 'photo-1620916566398-39f1143ab7be'],
      ['Hand & Body Lotion (pump)', 'Body Care', '🛁', 520, 690, '', 'photo-1619451427882-6aaaded0cc61'],
      ['Skincare Combo (serum + cream + roller)', 'Combo Offers', '🎁', 1990, 2650, '', 'photo-1598440947619-2c35fc9aa908'],
      ['Makeup Combo Box', 'Combo Offers', '🎁', 2890, 3800, '', 'photo-1631730486572-226d1f595b68'],
    ],
    options: { label: 'Shade', values: ['Red', 'Nude', 'Pink', 'Coral'] },
    note: 'Only original products with batch number and expiry date. Sealed products can be returned within 3 days.',
  },
  gadgetzone: {
    name: 'Mobilebari', nameBn: 'মোবাইলবাড়ি', tagline: 'মোবাইল ও গ্যাজেট', logo: '📱', type: 'Electronics & gadgets',
    color: '#1d4ed8', accent: '#facc15', city: 'Dhaka',
    banners: [
      { title: 'Wireless Earbuds Big Sale', badge: 'Up to 45% OFF', icon: '🎧', bg: 'linear-gradient(120deg,#dbeafe,#60a5fa)', img: 'photo-1783890848515-c0dc28b25ef2' },
      { title: 'New Smartphones in Stock', badge: 'EMI from 3 months', icon: '📱', bg: 'linear-gradient(120deg,#e0e7ff,#818cf8)', img: 'photo-1772182137994-4158ac33bddd' },
    ],
    trust: ['🛡️ Official warranty', '🚚 1-2 days in Dhaka', '💳 EMI available', '🔁 7-day replacement'],
    categories: [['Mobile Phones', '📱'], ['Earbuds & Headphones', '🎧'], ['Smart Watches', '⌚'], ['Power Banks', '🔋'], ['Speakers', '🔊'], ['Chargers & Cables', '🔌']],
    sectionTitle: 'Hot Deals',
    products: [
      ['Android Smartphone 6.7" 8/128GB', 'Mobile Phones', '📱', 21990, 24990, '', 'photo-1592890288564-76628a30a657'],
      ['Budget Smartphone 6.5" 4/64GB', 'Mobile Phones', '📱', 11490, 12990, '', 'photo-1512428559087-560fa5ceab42'],
      ['5G Smartphone 12/256GB', 'Mobile Phones', '📱', 38990, 42990, '', 'photo-1772182137994-4158ac33bddd'],
      ['Wireless Earbuds with ANC', 'Earbuds & Headphones', '🎧', 2490, 3990, '', 'photo-1783890848515-c0dc28b25ef2'],
      ['Bluetooth Sports Earbuds', 'Earbuds & Headphones', '🎧', 1290, 2190, '', 'photo-1606220588913-b3aacb4d2f46'],
      ['Over-Ear Wireless Headphones', 'Earbuds & Headphones', '🎧', 3290, 4490, '', 'photo-1590658268037-6bf12165a8df'],
      ['Smart Watch with Calling', 'Smart Watches', '⌚', 3490, 4990, '', 'photo-1580477371194-4593e3c7c6cf'],
      ['Fitness Band', 'Smart Watches', '⌚', 1890, 2590, '', 'photo-1434494878577-86c23bcb06b9'],
      ['20000mAh Power Bank', 'Power Banks', '🔋', 2190, 2890, '', 'photo-1760708825913-65a50b3dc39b'],
      ['10000mAh Slim Power Bank', 'Power Banks', '🔋', 1390, 1790, '', 'photo-1566554738544-d962991c3fee'],
      ['Portable Bluetooth Speaker', 'Speakers', '🔊', 1990, 2790, '', 'photo-1547052178-7f2c5a20c332'],
      ['Mini Speaker with Bass', 'Speakers', '🔊', 1490, 1990, '', 'photo-1582978571763-2d039e56f0c3'],
      ['USB-C Fast Charging Cable 1 m', 'Chargers & Cables', '🔌', 290, 450, '', 'photo-1585995603413-eb35b5f4a50b'],
    ],
    options: { label: 'Colour', values: ['Black', 'White', 'Blue'] },
    note: 'Every gadget comes with the invoice and warranty card. EMI with selected bank cards. Check the parcel before you pay.',
  },
  noorislamic: {
    name: 'Islamic Shombhar', nameBn: 'ইসলামিক সম্ভার', tagline: 'আতর, জায়নামাজ, হিজাব', logo: '🕌', type: 'Islamic store',
    color: '#047857', accent: '#fbbf24', city: 'Dhaka',
    banners: [
      { title: 'Quran, Tasbih & Attar Gift Sets', badge: 'Ramadan offer', icon: '🕌', bg: 'linear-gradient(120deg,#d1fae5,#34d399)', img: 'photo-1587617425953-9075d28b8c46' },
      { title: 'Soft Prayer Mats for Every Home', badge: 'Up to 30% OFF', icon: '🧎', bg: 'linear-gradient(120deg,#fef3c7,#fbbf24)', img: 'photo-1600814832809-579119f47045' },
    ],
    trust: ['🌸 Alcohol-free attar', '📖 Authentic books', '🚚 All Bangladesh delivery', '🎁 Gift wrapping'],
    categories: [['Attar', '🌸'], ['Prayer Mats', '🕌'], ['Tasbih', '📿'], ['Islamic Books', '📖'], ['Hijab & Abaya', '🧕'], ['Gift Sets', '🎁']],
    sectionTitle: 'Popular Items',
    products: [
      ['Premium Oud Attar 6 ml', 'Attar', '🌸', 650, 850, '', 'photo-1612784642053-15614e602ed7'],
      ['Rose Attar 3 ml', 'Attar', '🌸', 250, 350, '', 'photo-1646149757906-e6e9e9a7c77f'],
      ['Musk Attar Collection (3 bottles)', 'Attar', '🌸', 990, 1350, '', 'photo-1669444699729-f55f7cf9f82b'],
      ['Velvet Prayer Mat (Jaynamaz)', 'Prayer Mats', '🕌', 1250, 1650, '', 'photo-1600814832809-579119f47045'],
      ['Soft Floral Prayer Mat', 'Prayer Mats', '🕌', 890, 1200, '', 'photo-1591624298055-3cfb0aa676c5'],
      ['Wooden Tasbih 99 Beads', 'Tasbih', '📿', 350, 500, '', 'photo-1792042992163-edc4952d7283'],
      ['Agate Stone Tasbih 33 Beads', 'Tasbih', '📿', 690, 950, '', 'photo-1762328490563-9b9c300fba3e'],
      ['Al-Quran with Bangla Translation', 'Islamic Books', '📖', 1200, 1500, '', 'photo-1542816417-0983c9c9ad53'],
      ['Wooden Quran Stand (Rehal)', 'Islamic Books', '📖', 750, 990, '', 'photo-1596125160970-6f02eeba00d3'],
      ['Hadith Book Set (2 volumes)', 'Islamic Books', '📖', 1450, 1800, '', 'photo-1711986924305-db0fd9807e69'],
      ['Chiffon Hijab', 'Hijab & Abaya', '🧕', 450, 650, '', 'photo-1626497361649-81cc097e9bfd'],
      ['Embroidered Abaya', 'Hijab & Abaya', '🧕', 3490, 4290, '', 'photo-1760083545495-b297b1690672'],
      ['Ramadan Gift Box (Quran + Tasbih + Attar)', 'Gift Sets', '🎁', 2490, 3100, '', 'photo-1587617425953-9075d28b8c46'],
    ],
    options: { label: 'Size', values: ['3 ml', '6 ml', '12 ml'] },
    note: 'All attar is alcohol-free. Books are printed by authentic publishers. Gift wrapping is free on request.',
  },
  boighor: {
    name: 'Boibari', nameBn: 'বইবাড়ি', tagline: 'গল্প, উপন্যাস, পড়ার বই', logo: '📚', type: 'Books & stationery',
    color: '#b45309', accent: '#fde68a', city: 'Dhaka',
    banners: [
      { title: 'New Books Every Week', badge: 'Up to 30% OFF', icon: '📚', bg: 'linear-gradient(120deg,#fef3c7,#fbbf24)', img: 'photo-1495446815901-a7297e633e8d' },
      { title: 'Back to School Stationery', badge: 'From 20 Tk', icon: '✏️', bg: 'linear-gradient(120deg,#ffedd5,#fb923c)', img: 'photo-1456735190827-d1262f71b8a3' },
    ],
    trust: ['📦 Safe packing', '🚚 All Bangladesh delivery', '🔁 Damaged copy? Free change', '💵 Cash on delivery'],
    categories: [['Novels', '📕'], ['Academic', '🎓'], ['Self-help', '💡'], ['Children', '🧸'], ['English Books', '📘'], ['Stationery', '✏️']],
    sectionTitle: 'Best Sellers',
    products: [
      ['Bangla Novel Collection (3 books)', 'Novels', '📕', 890, 1200, '', 'photo-1550399105-c4db5fb85c18'],
      ['Classic Story Book (Hardcover)', 'Novels', '📕', 420, 550, '', 'photo-1513185041617-8ab03f83d6c5'],
      ['HSC Physics Guide', 'Academic', '🎓', 520, 650, '', 'photo-1610116306796-6fea9f4fae38'],
      ['SSC Math Practice Book', 'Academic', '🎓', 380, 480, '', 'photo-1457369804613-52c61a468e7d'],
      ['Self-help: Better Habits', 'Self-help', '💡', 350, 450, '', 'photo-1497633762265-9d179a990aa6'],
      ['Life Skills Book', 'Self-help', '💡', 320, 400, '', 'photo-1604866830893-c13cafa515d5'],
      ['Children\'s Picture Book Set (5 books)', 'Children', '🧸', 750, 990, '', 'photo-1781629784120-3c0cc98b233f'],
      ['English Reading Book (Paperback)', 'English Books', '📘', 450, 590, '', 'photo-1524995997946-a1c2e315a42f'],
      ['English Grammar & Vocabulary', 'English Books', '📘', 390, 490, '', 'photo-1541963463532-d68292c34b19'],
      ['Colour Pencil Set (24)', 'Stationery', '✏️', 320, 420, '', 'photo-1568205612837-017257d2310a'],
      ['Pen & Marker Organizer Set', 'Stationery', '✏️', 450, 590, '', 'photo-1456735190827-d1262f71b8a3'],
      ['Grid Notebooks (pack of 3)', 'Stationery', '📒', 260, 350, '', 'photo-1787640619073-3dcb10c316c4'],
    ],
    options: { label: 'Cover', values: ['Paperback', 'Hardcover'] },
    note: 'Books are packed in safe boxes. If a copy comes damaged or with missing pages, we change it free.',
  },
  cakehouse: {
    name: 'Cakebari', nameBn: 'কেকবাড়ি', tagline: 'জন্মদিনের কেক ও মিষ্টি উপহার', logo: '🎂', type: 'Cake & gifts',
    color: '#e11d48', accent: '#fde047', city: 'Dhaka',
    banners: [
      { title: 'Birthday Cakes with Your Name', badge: 'Same day in Dhaka', icon: '🎂', bg: 'linear-gradient(120deg,#ffe4e6,#fb7185)', img: 'photo-1606983340126-99ab4feaa64a' },
      { title: 'Flowers & Gift Boxes', badge: 'Free card', icon: '💐', bg: 'linear-gradient(120deg,#fce7f3,#f472b6)', img: 'photo-1759420303135-0224b8d9b798' },
    ],
    trust: ['🎂 Baked fresh daily', '✍️ Name on the cake free', '🚚 Same day in Dhaka', '💳 bKash / COD'],
    categories: [['Birthday Cakes', '🎂'], ['Cupcakes', '🧁'], ['Cookies', '🍪'], ['Chocolates', '🍫'], ['Flowers', '💐'], ['Gift Boxes', '🎁']],
    sectionTitle: 'Popular Cakes',
    products: [
      ['Chocolate Birthday Cake (2 lb)', 'Birthday Cakes', '🎂', 1350, 1600, '', 'photo-1606983340126-99ab4feaa64a'],
      ['Black Forest Cake (2 lb)', 'Birthday Cakes', '🎂', 1450, 1700, '', 'photo-1606890737304-57a1ca8a5b62'],
      ['Vanilla Berry Cake (2 lb)', 'Birthday Cakes', '🎂', 1290, 1500, '', 'photo-1545696563-af8f6ec2295a'],
      ['Pink Fondant Cake (3 lb)', 'Birthday Cakes', '🎂', 2490, 2900, '', 'photo-1558301211-0d8c8ddee6ec'],
      ['Cupcakes Box (6 pcs)', 'Cupcakes', '🧁', 690, 850, '', 'photo-1486427944299-d1955d23e34d'],
      ['Chocolate Cupcakes (6 pcs)', 'Cupcakes', '🧁', 750, 900, '', 'photo-1640806354740-d47c98c190ea'],
      ['Chocolate Chip Cookies (12 pcs)', 'Cookies', '🍪', 450, 550, '', 'photo-1499636136210-6f4ee915583e'],
      ['Butter Cookies Jar (500 g)', 'Cookies', '🍪', 520, 650, '', 'photo-1558961363-fa8fdf82db35'],
      ['Assorted Chocolate Box', 'Chocolates', '🍫', 1190, 1450, '', 'photo-1767510533183-425731f088a7'],
      ['Chocolate Bars Gift Pack', 'Chocolates', '🍫', 890, 1100, '', 'photo-1621939514649-280e2ee25f60'],
      ['Flower Bouquet in a Box', 'Flowers', '💐', 1590, 1900, '', 'photo-1759420303135-0224b8d9b798'],
      ['Flowers & Gift Box Combo', 'Gift Boxes', '🎁', 2290, 2800, '', 'photo-1759420319818-1a2c8684a584'],
      ['Wrapped Surprise Gift Box', 'Gift Boxes', '🎁', 1290, 1590, '', 'photo-1549465220-1a8b9238cd48'],
    ],
    options: { label: 'Weight', values: ['1 lb', '2 lb', '3 lb'] },
    note: 'Write the name for the cake and the delivery date and time in the order note. Order before 2 PM for same day delivery in Dhaka.',
  },
  // Dec 5 2026 (owner): 13th design — tours & travel, same shop system and admin (packages = products, bookings = orders)
  tour: {
    name: 'Tourbondhu', nameBn: 'ট্যুরবন্ধু', tagline: 'দেশ-বিদেশে ভ্রমণ প্যাকেজ', logo: '✈️', type: 'Tours & travel',
    color: '#0b7a6b', accent: '#ff8a3d', city: 'Dhaka',
    banners: [
      { title: 'Holiday Packages with Hotel, Transport & Guide', badge: 'Book with advance', icon: '🏖️', bg: 'linear-gradient(120deg,#99f6e4,#0b7a6b)', img: 'https://ukgwipazzjstjkdfaozg.supabase.co/storage/v1/object/public/public-assets/demos/tour/hero.jpg' },
      { title: 'Thailand, Nepal & More — Visa Help Included', badge: 'International', icon: '✈️', bg: 'linear-gradient(120deg,#fed7aa,#ff8a3d)', img: 'https://ukgwipazzjstjkdfaozg.supabase.co/storage/v1/object/public/public-assets/demos/tour/bangkok.jpg' },
    ],
    trust: ['🛡️ Safe journeys', '🧭 Expert guide', '💬 24/7 WhatsApp help', '🏷️ Clear prices'],
    categories: [['Beach', '🏖️'], ['Hills', '⛰️'], ['Nature', '🌿'], ['International', '✈️'], ['Honeymoon', '💑']],
    sectionTitle: 'Popular Tour Packages',
    products: [
      ["Cox's Bazar 3 Days 2 Nights", 'Beach', '🏖️', 8500, 9500, '', 'photo-1590603740183-980e7f6920eb'], /* Dec 17 2026 (owner OK): beach + boat photo, the old one looked like gravel */
      ["Saint Martin's Island 3 Days", 'Beach', '🏝️', 9800, 11000, '', 'https://ukgwipazzjstjkdfaozg.supabase.co/storage/v1/object/public/public-assets/demos/tour/saintmartin.jpg'],
      ['Sajek Valley 2 Days', 'Hills', '⛰️', 6200, 7000, '', 'https://ukgwipazzjstjkdfaozg.supabase.co/storage/v1/object/public/public-assets/demos/tour/sajek.jpg'],
      ['Bandarban Nilgiri 3 Days', 'Hills', '⛰️', 7900, 8800, '', 'https://ukgwipazzjstjkdfaozg.supabase.co/storage/v1/object/public/public-assets/demos/tour/bandarban.jpg'],
      ['Sylhet Tea Garden & Ratargul 3 Days', 'Nature', '🌿', 7400, 8200, '', 'https://ukgwipazzjstjkdfaozg.supabase.co/storage/v1/object/public/public-assets/demos/tour/sylhet.jpg'],
      ['Sundarbans Boat Safari 3 Days', 'Nature', '🌿', 11500, 12500, '', 'https://ukgwipazzjstjkdfaozg.supabase.co/storage/v1/object/public/public-assets/demos/tour/sundarbans.jpg'],
      ['Bangkok & Pattaya 5 Days', 'International', '✈️', 42000, 46000, '', 'https://ukgwipazzjstjkdfaozg.supabase.co/storage/v1/object/public/public-assets/demos/tour/bangkok.jpg'],
      ['Kathmandu & Pokhara 5 Days', 'International', '✈️', 38500, 42000, '', 'https://ukgwipazzjstjkdfaozg.supabase.co/storage/v1/object/public/public-assets/demos/tour/kathmandu.jpg'],
      ["Honeymoon in Cox's Bazar 3 Days", 'Honeymoon', '💑', 18500, 21000, '', 'https://ukgwipazzjstjkdfaozg.supabase.co/storage/v1/object/public/public-assets/demos/tour/honeymoon.jpg'],
    ],
    options: { label: 'Travellers', values: ['1 person', '2 persons', '3 persons', '4 persons', 'Group (5+)'] },
    note: 'Price is per person. After booking we call you to confirm the date; pay the advance by bKash. International tours: we help with passport and visa papers.',
  },
};

// Each kind of shop shows its own product tabs and info fields (food ≠ medicine ≠ furniture).
// tabs: [id, English, বাংলা] (short, so 3 fit on a phone). specs: [key, English label, বাংলা label, demo value]
window.ROSE_KINDS = {
  food: { tabs: [['desc', 'Details', 'বিবরণ'], ['specs', 'Ingredients', 'উপকরণ'], ['ship', 'Delivery', 'ডেলিভারি']],
    specs: [['ingredients', 'Ingredients', 'উপকরণ', 'Fresh meat, vegetables, house sauce'], ['serves', 'Serves', 'কতজনের', '1 person'], ['spice', 'Spice level', 'ঝাল', 'Medium'], ['ready', 'Ready in', 'তৈরি হতে', '20-30 min'], ['allergy', 'Contains', 'যা আছে', 'Wheat, milk, egg']],
    ship: ['🛵 Hot delivery in 30-45 min inside Dhaka', '🕒 Choose a time slot at checkout', '💵 Cash on delivery', '📞 Call us if anything is wrong, we fix it at once'] },
  fashion: { tabs: [['desc', 'Details', 'বিবরণ'], ['size', 'Size', 'সাইজ'], ['ship', 'Return', 'রিটার্ন']],
    specs: [['fabric', 'Fabric', 'কাপড়', '100% cotton, 180 GSM'], ['fit', 'Fit', 'ফিট', 'Regular fit'], ['care', 'Care', 'যত্ন', 'Machine wash cold, do not bleach'], ['origin', 'Made in', 'তৈরি', 'Bangladesh']],
    ship: ['🚚 1-2 days in Dhaka, 2-4 days outside', '🔁 7-day easy exchange for size', '💵 Cash on delivery', '👀 Check the parcel before you pay'] },
  grocery: { tabs: [['desc', 'Details', 'বিবরণ'], ['specs', 'Info', 'তথ্য'], ['ship', 'Delivery', 'ডেলিভারি']],
    specs: [['weight', 'Weight', 'ওজন', 'As shown in the name'], ['origin', 'Origin', 'উৎস', 'Bangladesh'], ['storage', 'Storage', 'রাখার নিয়ম', 'Keep in a cool, dry place'], ['expiry', 'Best before', 'মেয়াদ', 'Printed on the pack']],
    ship: ['🚚 Same day in Dhaka (order before 2 PM)', '🧊 Fresh items packed cold', '💵 Cash on delivery', '🔁 Bad item? We replace it free'] },
  market: { tabs: [['desc', 'Details', 'বিবরণ'], ['specs', 'Specs', 'স্পেক'], ['ship', 'Warranty', 'ওয়ারেন্টি']],
    specs: [['brand', 'Brand', 'ব্র্যান্ড', 'Original brand'], ['model', 'Model', 'মডেল', 'Latest model'], ['warranty', 'Warranty', 'ওয়ারেন্টি', '6 months service warranty'], ['box', 'In the box', 'বক্সে যা আছে', 'Product, cable, manual']],
    ship: ['🛡️ Warranty with the invoice', '🚚 1-2 days in Dhaka, 2-4 days outside', '💵 Cash on delivery', '🔁 7-day replacement if it does not work'] },
  furniture: { tabs: [['desc', 'Details', 'বিবরণ'], ['specs', 'Size', 'মাপ'], ['ship', 'Delivery', 'ডেলিভারি']],
    specs: [['material', 'Material', 'কাঠ / উপকরণ', 'Seasoned segun (teak) wood'], ['size', 'Size (W×D×H)', 'মাপ (চওড়া×গভীর×উঁচু)', '72 × 30 × 34 in'], ['colour', 'Colour', 'রং', 'Natural polish'], ['warranty', 'Warranty', 'ওয়ারেন্টি', '5 years on wood'], ['assembly', 'Fitting', 'ফিটিং', 'Free fitting at home']],
    ship: ['🚛 Home delivery with fitting', '📅 3-7 days, we call before delivery', '💳 EMI and cash on delivery', '🏬 See it in our showroom first'] },
  pharmacy: { tabs: [['desc', 'Details', 'বিবরণ'], ['specs', 'Medicine', 'ওষুধ'], ['ship', 'Safety', 'সতর্কতা']],
    specs: [['generic', 'Generic name', 'জেনেরিক নাম', 'See the pack'], ['strength', 'Strength', 'মাত্রা', 'As on the pack'], ['company', 'Company', 'কোম্পানি', 'Licensed manufacturer'], ['form', 'Form', 'ধরন', 'Tablet'], ['pack', 'Pack', 'প্যাক', '1 strip']],
    ship: ['👩‍⚕️ Take it only as your doctor or pharmacist says', '📄 Rx medicine needs a prescription', '🌡️ Keep below 30°C, away from children', '✅ Genuine medicine from licensed sources'] },
  packaging: { tabs: [['desc', 'Details', 'বিবরণ'], ['specs', 'Print', 'প্রিন্ট'], ['ship', 'Delivery', 'ডেলিভারি']],
    specs: [['size', 'Size', 'মাপ', 'As in the name'], ['material', 'Paper / material', 'কাগজ / উপকরণ', 'Art paper / kraft, 120-300 GSM'], ['print', 'Print', 'প্রিন্ট', 'Full colour, one side'], ['finish', 'Finish', 'ফিনিশ', 'Matte or glossy'], ['moq', 'Minimum order', 'সর্বনিম্ন অর্ডার', '100 pieces'], ['time', 'Ready in', 'তৈরি হতে', '3-5 working days']],
    ship: ['🎨 Free design proof before printing', '🖨️ Printed in 3-5 working days', '🚚 Delivery all over Bangladesh', '🔁 Wrong print from our side? We print again free'] },
  beauty: { tabs: [['desc', 'Details', 'বিবরণ'], ['specs', 'How to use', 'ব্যবহার'], ['ship', 'Delivery', 'ডেলিভারি']],
    specs: [['brand', 'Brand', 'ব্র্যান্ড', 'Original brand'], ['skin', 'Skin / hair type', 'ত্বক / চুলের ধরন', 'All types'], ['size', 'Size', 'পরিমাণ', 'As in the name'], ['use', 'How to use', 'যেভাবে ব্যবহার', 'Apply on clean skin'], ['expiry', 'Expiry', 'মেয়াদ', 'Printed on the pack'], ['origin', 'Made in', 'তৈরি', 'See the pack']],
    ship: ['✅ 100% original, batch number on the pack', '🚚 1-2 days in Dhaka, 2-4 days outside', '💵 Cash on delivery', '🔁 Sealed product return within 3 days'] },
  electronics: { tabs: [['desc', 'Details', 'বিবরণ'], ['specs', 'Specs', 'স্পেক'], ['ship', 'Warranty', 'ওয়ারেন্টি']],
    specs: [['brand', 'Brand', 'ব্র্যান্ড', 'Original brand'], ['model', 'Model', 'মডেল', 'Latest model'], ['battery', 'Battery', 'ব্যাটারি', 'See the box'], ['connect', 'Connection', 'সংযোগ', 'Bluetooth 5.3 / USB-C'], ['warranty', 'Warranty', 'ওয়ারেন্টি', '1 year official warranty'], ['box', 'In the box', 'বক্সে যা আছে', 'Product, cable, manual']],
    ship: ['🛡️ Official warranty with the invoice', '🚚 1-2 days in Dhaka, 2-4 days outside', '💳 EMI with bank cards, cash on delivery', '🔁 7-day replacement if it does not work'] },
  islamic: { tabs: [['desc', 'Details', 'বিবরণ'], ['specs', 'Info', 'তথ্য'], ['ship', 'Delivery', 'ডেলিভারি']],
    specs: [['material', 'Material', 'উপকরণ', 'As in the name'], ['size', 'Size', 'মাপ', 'Standard'], ['origin', 'Made in', 'তৈরি', 'Bangladesh / Saudi Arabia'], ['note', 'Note', 'নোট', 'Attar is alcohol-free']],
    ship: ['🎁 Free gift wrapping on request', '🚚 1-2 days in Dhaka, 2-4 days outside', '💵 Cash on delivery', '🔁 Wrong item? We change it free'] },
  books: { tabs: [['desc', 'Details', 'বিবরণ'], ['specs', 'Book info', 'বইয়ের তথ্য'], ['ship', 'Delivery', 'ডেলিভারি']],
    specs: [['author', 'Author', 'লেখক', 'See the cover'], ['publisher', 'Publisher', 'প্রকাশনী', 'Bangladesh'], ['pages', 'Pages', 'পৃষ্ঠা', '200-300'], ['language', 'Language', 'ভাষা', 'Bangla'], ['cover', 'Cover', 'কভার', 'Paperback']],
    ship: ['📦 Packed safe in a box', '🚚 1-2 days in Dhaka, 2-5 days outside', '💵 Cash on delivery', '🔁 Damaged copy or missing pages? Free change'] },
  cake: { tabs: [['desc', 'Details', 'বিবরণ'], ['specs', 'Cake info', 'কেকের তথ্য'], ['ship', 'Delivery', 'ডেলিভারি']],
    specs: [['weight', 'Weight', 'ওজন', 'As in the name'], ['flavour', 'Flavour', 'ফ্লেভার', 'Chocolate / Vanilla'], ['serves', 'Serves', 'কতজনের', '6-8 people (2 lb)'], ['message', 'Name on cake', 'কেকে নাম', 'Free, write it in the order note'], ['ready', 'Ready in', 'তৈরি হতে', '3-4 hours']],
    ship: ['🎂 Baked fresh after you order', '🕒 Write the date and time in the order note', '🚚 Same day in Dhaka (order before 2 PM)', '💵 bKash advance or cash on delivery'] },
};
// Product options that fit each kind of shop (food has portions, medicine has packs, not clothing sizes)
(function () {
  var O = {
    fashion: { labels: ['Size', 'Colour'], sets: [['Shirt / T-shirt', ['S', 'M', 'L', 'XL', 'XXL']], ['Pant / Waist', ['28', '30', '32', '34', '36', '38']], ['Shoe', ['39', '40', '41', '42', '43', '44']], ['Kids', ['1-2Y', '3-4Y', '5-6Y', '7-8Y']], ['Free size', ['Free size']]],
      quick: { Size: ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '28', '30', '32', '34', '36', 'Free size'], Colour: ['Black', 'White', 'Red', 'Blue', 'Green', 'Navy', 'Grey', 'Maroon'] } },
    food: { labels: ['Portion', 'Add-on', 'Flavour'], sets: [['Half / Full', ['Half', 'Full']], ['Regular / Large', ['Regular', 'Large']], ['Pieces', ['1 pc', '2 pcs', '4 pcs']], ['Single / Family', ['Single', 'Family pack']]],
      quick: { Portion: ['Half', 'Full', 'Regular', 'Large', '1 pc', '2 pcs', '4 pcs', '6 pcs', 'Family pack'], 'Add-on': ['Extra cheese', 'Extra sauce', 'Fries', 'Cold drink'], Flavour: ['Mild', 'Medium', 'Spicy', 'Chocolate', 'Vanilla', 'Strawberry'] } },
    pharmacy: { labels: ['Pack', 'Strength'], sets: [['Strip / Box', ['1 strip (10)', '1 box']], ['Tablets', ['10 tablets', '30 tablets', '100 tablets']], ['Syrup bottle', ['60 ml', '100 ml', '200 ml']]],
      quick: { Pack: ['1 strip (10)', '2 strips', '1 box', '10 tablets', '30 tablets', '60 ml', '100 ml', '200 ml', '1 tube', '1 piece'], Strength: ['10 mg', '20 mg', '250 mg', '500 mg', '650 mg', '1 g'] } },
    grocery: { labels: ['Weight', 'Pack'], sets: [['Weight', ['500g', '1kg', '2kg', '5kg']], ['Liquid', ['500 ml', '1 L', '2 L', '5 L']], ['Pieces', ['1 pc', '6 pcs', '12 pcs (1 dozen)']]],
      quick: { Weight: ['250g', '500g', '1kg', '2kg', '5kg', '10kg', '25kg'], Pack: ['500 ml', '1 L', '2 L', '5 L', '1 pc', '6 pcs', '1 dozen'] } },
    furniture: { labels: ['Colour', 'Size', 'Material'], sets: [['Bed size', ['Single', 'Semi-double', 'Double', 'King']], ['Sofa seats', ['2 seater', '3 seater', '5 seater']], ['Colour', ['Natural', 'Brown', 'Black', 'White']]],
      quick: { Colour: ['Natural', 'Brown', 'Walnut', 'Black', 'White', 'Grey'], Size: ['Single', 'Semi-double', 'Double', 'King', '2 seater', '3 seater', '5 seater'], Material: ['Segun (teak)', 'Mahogany', 'Oak', 'Board', 'Metal'] } },
    packaging: { labels: ['Quantity', 'Size', 'Finish'], sets: [['Pieces', ['100 pcs', '500 pcs', '1000 pcs']], ['Sticker size', ['1 inch', '2 inch', '3 inch']], ['Bag size', ['Small', 'Medium', 'Large']], ['Finish', ['Matte', 'Glossy']]],
      quick: { Quantity: ['50 pcs', '100 pcs', '200 pcs', '500 pcs', '1000 pcs', '5000 pcs'], Size: ['1 inch', '2 inch', '3 inch', 'A6', 'A5', 'A4', 'Small', 'Medium', 'Large'], Finish: ['Matte', 'Glossy', 'Kraft', 'Lamination'] } },
    beauty: { labels: ['Shade', 'Size'], sets: [['Lipstick shade', ['Red', 'Nude', 'Pink', 'Coral']], ['Size', ['30 ml', '50 ml', '100 ml']], ['Weight', ['50 g', '100 g', '200 g']]],
      quick: { Shade: ['Red', 'Nude', 'Pink', 'Coral', 'Brown', 'Light', 'Medium', 'Dark'], Size: ['15 ml', '30 ml', '50 ml', '100 ml', '200 ml', '50 g', '100 g'] } },
    electronics: { labels: ['Colour', 'Storage', 'Model'], sets: [['Phone storage', ['4/64GB', '8/128GB', '12/256GB']], ['Colour', ['Black', 'White', 'Blue']], ['Power bank', ['10000mAh', '20000mAh']]],
      quick: { Colour: ['Black', 'White', 'Blue', 'Silver', 'Gold', 'Green'], Storage: ['4/64GB', '6/128GB', '8/128GB', '8/256GB', '12/256GB'], Model: [] } },
    islamic: { labels: ['Size', 'Colour'], sets: [['Attar', ['3 ml', '6 ml', '12 ml']], ['Hijab / Abaya', ['S', 'M', 'L', 'XL']], ['Colour', ['Green', 'Maroon', 'Navy', 'Black']]],
      quick: { Size: ['3 ml', '6 ml', '12 ml', '24 ml', 'S', 'M', 'L', 'XL', 'Free size'], Colour: ['Green', 'Maroon', 'Navy', 'Black', 'Beige', 'White'] } },
    books: { labels: ['Cover', 'Pack'], sets: [['Cover', ['Paperback', 'Hardcover']], ['Pack', ['Single', 'Set of 3', 'Set of 5']]],
      quick: { Cover: ['Paperback', 'Hardcover'], Pack: ['Single', 'Set of 3', 'Set of 5', '12 pcs', '24 pcs'] } },
    cake: { labels: ['Weight', 'Flavour'], sets: [['Cake weight', ['1 lb', '2 lb', '3 lb', '4 lb']], ['Pieces', ['6 pcs', '12 pcs', '24 pcs']]],
      quick: { Weight: ['1 lb', '2 lb', '3 lb', '4 lb', '500 g', '1 kg'], Flavour: ['Chocolate', 'Vanilla', 'Black Forest', 'Red Velvet', 'Strawberry', 'Mango'] } },
    market: { labels: ['Model', 'Colour', 'Storage', 'Size'], sets: [['Phone storage', ['64GB', '128GB', '256GB']], ['Colour', ['Black', 'White', 'Blue']], ['Size', ['S', 'M', 'L', 'XL']]],
      quick: { Model: [], Colour: ['Black', 'White', 'Blue', 'Red', 'Silver', 'Gold'], Storage: ['32GB', '64GB', '128GB', '256GB', '512GB'], Size: ['S', 'M', 'L', 'XL', 'Free size'] } },
  };
  Object.keys(O).forEach(function (k) { if (window.ROSE_KINDS[k]) window.ROSE_KINDS[k].opt = O[k]; });
})();
// Weight for the courier charge. ROSE_KG('500g') = 0.5, ROSE_KG('2 L') = 2, ROSE_KG('500 mg') = null (strength, not weight).
window.ROSE_KG = function (t) {
  var m = String(t || '').toLowerCase().match(/(\d+(?:\.\d+)?)\s*(kg|gm|g|ltr|l|ml)(?![a-z])/);
  if (!m) return null;
  return /^(kg|ltr|l)$/.test(m[2]) ? +m[1] : +m[1] / 1000;
};
window.ROSE_KG_TEXT = function (kg) { kg = +kg || 0; return kg <= 0 ? '' : kg < 1 ? Math.round(kg * 1000) + ' g' : Math.round(kg * 100) / 100 + ' kg'; };
// Courier charge: base price up to 1 kg, then a charge for each started extra kg (1.2 kg = 1 extra kg).
window.ROSE_DEL = function (base, perKg, kg) { kg = +kg || 0; return (+base || 0) + (kg > 1 ? Math.ceil(kg - 1 - 1e-9) * (+perKg || 0) : 0); };
// Demo weights when a demo product has none (kg)
window.ROSE_DEMO_KG = { food: 0.6, fashion: 0.4, grocery: 1, pharmacy: 0.05, furniture: 15, market: 0.5, packaging: 1.5, beauty: 0.2, electronics: 0.4, islamic: 0.5, books: 0.5, cake: 1.2 };
window.ROSE_KIND_OF = { foodbazaar: 'food', fashionhub: 'fashion', sotadari: 'grocery', shopshotoi: 'market', homenest: 'furniture', medicare: 'pharmacy', printpack: 'packaging', glowbeauty: 'beauty', gadgetzone: 'electronics', noorislamic: 'islamic', boighor: 'books', cakehouse: 'cake' };

// Brand logos for payment methods and couriers. Put the official logo files in /public/brand/ with these names
// (PNG or SVG renamed to .png is fine). Until a file is there, a neat text badge in the brand colour shows instead.
window.ROSE_BRAND = {
  bkash: ['bKash', '#e2136e'], nagad: ['Nagad', '#f6921e'], rocket: ['Rocket', '#8c3494'], upay: ['Upay', '#0a3d91'],
  visa: ['VISA', '#1a1f71'], mastercard: ['Mastercard', '#eb001b'], amex: ['AMEX', '#2e77bc'], cod: ['Cash on Delivery', '#16a34a'], bank: ['Bank', '#334155'],
  steadfast: ['Steadfast', '#0f766e'], pathao: ['Pathao', '#e11d48'], redx: ['RedX', '#dc2626'], paperfly: ['Paperfly', '#2563eb'],
  ecourier: ['eCourier', '#7c3aed'], sundarban: ['Sundarban', '#16a34a'], sa_paribahan: ['SA Paribahan', '#ea580c'],
};
window.ROSE_LOGO = function (key, h, bare) {
  var b = window.ROSE_BRAND[key] || [key, '#334155'];
  h = h || 28;
  // icon-only logos get their name beside them so people recognise them at once
  var label = { bkash: 'bKash', nagad: 'Nagad', rocket: 'Rocket', mastercard: 'Mastercard', cod: 'COD', upay: 'Upay' }[key];
  var fs = Math.max(10, Math.round(h * 0.42));
  var txt = '<b style=&quot;color:' + b[1] + ';font:800 ' + fs + 'px system-ui,sans-serif;white-space:nowrap&quot;>' + b[0] + '</b>';
  return '<span class="rlogo" style="height:' + h + 'px;display:inline-flex;align-items:center;justify-content:center;gap:4px">' +
    '<img src="/brand/' + key + '.png" alt="' + b[0] + '" loading="lazy" decoding="async" style="height:' + h + 'px;max-width:' + Math.round(h * 3.4) + 'px;object-fit:contain" onerror="this.outerHTML=\'' + txt.replace(/'/g, '') + '\';">' +
    (label && !bare ? '<b style="color:' + b[1] + ';font:800 ' + fs + 'px system-ui,sans-serif;white-space:nowrap">' + label + '</b>' : '') + '</span>';
};

// ROSE / myrosebd.com contact (shown in every store and on the demos page)
window.ROSE_CONTACT = { phones: ['01719188777'], emails: ['info@myrosebd.com', 'md.yousuf.khan060@gmail.com'], admin: 'MD YOUSUF KHAN', site: 'myrosebd.com' };

/* Dec 7 2026 23:20 (owner): every demo category shows 6 products, so people see how a full shop looks. Extra demo
   products only (8th field 'x'); a new real shop made from a design does NOT get them (StartStorePage skips 'x').
   Photos: each its own Unsplash photo of that category (PICS); only if none is left, the category's demo photo. */
(function () {
  var M = {
    foodbazaar: {
      'Burger': ['Chicken Zinger Burger|250|300', 'Mushroom Swiss Burger|340|', 'BBQ Bacon Burger|360|420'],
      'Pizza': ['Pepperoni Pizza 10"|650|720', 'Veggie Supreme Pizza 10"|520|', 'BBQ Chicken Pizza 12"|850|950', 'Margherita Pizza 8"|390|'],
      'Fried Chicken': ['Crispy Chicken Bucket 8 pcs|690|790', 'Hot & Spicy Drumsticks 4 pcs|320|', 'Chicken Strips with Dip|280|', 'Family Chicken Box|1190|1350'],
      'Biryani': ['Beef Tehari|240|', 'Mutton Kacchi (Full)|520|580', 'Morog Polao|300|', 'Biryani Family Pack (4)|1450|1600'],
      'Drinks': ['Mango Lassi|120|', 'Fresh Lemon Mint|90|', 'Chocolate Milkshake|190|220', 'Borhani 500 ml|80|'],
      'Desserts': ['Brownie with Ice Cream|220|', 'Firni Bowl|90|', 'Rasmalai (4 pcs)|180|', 'Red Velvet Slice|160|190', 'Caramel Pudding|120|'],
    },
    fashionhub: {
      'T-Shirts': ['Striped Cotton Tee|459|650', 'Oversized Drop Shoulder Tee|549|799', 'V-Neck Basic Tee|379|'],
      'Polo Shirts': ['Navy Polo Shirt|749|990', 'White Pique Polo|690|', 'Striped Polo Shirt|799|1050', 'Slim Fit Polo Maroon|720|', 'Sports Polo Dry-Fit|650|850'],
      'Shirts': ['White Formal Shirt|990|1290', 'Check Casual Shirt|920|', 'Denim Shirt|1190|1490', 'Linen Summer Shirt|1090|', 'Black Party Shirt|1150|1390'],
      'Hoodies': ['Grey Zip Hoodie|1450|1790', 'Navy Pullover Hoodie|1350|', 'Oversized Hoodie Beige|1490|1890', 'Kids Hoodie|890|'],
      'Jeans': ['Black Skinny Jeans|1250|1590', 'Light Wash Straight Jeans|1190|', 'Ripped Denim Jeans|1390|1690', 'Relaxed Fit Jeans|1290|'],
    },
    sotadari: {
      'Vegetables': ['Tomatoes 1kg|80|', 'Carrots 1kg|70|90'],
      'Groceries': ['Miniket Rice 5kg|420|460', 'Soybean Oil 2L|360|', 'Red Lentils 1kg|120|135', 'Brown Sugar 1kg|150|', 'Tea Leaves 400g|210|240'],
    },
    shopshotoi: {
      'Audio': ['Neckband Earphones|690|890', 'Bluetooth Speaker Mini|990|'],
      'Watches': ['Classic Leather Watch|1890|2390', 'Kids Smart Watch|1490|', 'Steel Chain Watch|2290|', 'Sports Digital Watch|990|1290'],
      'Computers': ['Wireless Mouse|450|590', 'Mechanical Keyboard|2490|', 'Laptop Stand Aluminium|1290|1590', 'USB Hub 4 Port|590|'],
      'Home & Living': ['Ceramic Vase Set|990|', 'Wall Clock Modern|1190|1490', 'Scented Candle Set|690|', 'Table Lamp Wooden|1590|'],
      'Beauty': ['Face Wash 100 ml|350|', 'Hair Dryer Compact|1490|1790', 'Lip Care Set|450|', 'Electric Trimmer|1690|1990', 'Sunscreen SPF 50|590|'],
    },
    homenest: {
      'Sofas': ['L-Shape Sofa Grey|56500|62000', 'Two Seater Loveseat|24500|', 'Sofa Bed Blue|31500|35500'],
      'Dining': ['6 Seat Dining Set Oak|48500|54000', 'Glass Top Dining Table|26500|', 'Dining Chair (2 pcs)|9800|11500', 'Breakfast Table Set|15500|', 'Bench for Dining|7200|'],
      'Chairs': ['Rocking Chair|11500|13500', 'Folding Chair (2 pcs)|4200|'],
      'Office': ['Office Desk 4 ft|14500|16500', 'Executive Chair|18900|', 'File Cabinet 3 Drawer|9500|', 'Bookshelf 5 Tier|8900|10500', 'Computer Table|7800|'],
      'Decor': ['Wall Mirror Round|3900|4500', 'Floor Rug 5×7 ft|5500|', 'Photo Frame Set|1290|', 'Artificial Plant Tall|1890|2290'],
    },
    medicare: {
      'Medicine': ['Diabetes Tablet (Rx)|150|rx', 'Cholesterol Tablet (Rx)|210|rx', 'Asthma Inhaler (Rx)|480|rx', 'Thyroid Tablet (Rx)|160|rx'],
      'OTC': ['ORS Saline (10 packs)|60|', 'Cough Syrup 100 ml|95|', 'Antiseptic Liquid 100 ml|110|', 'Allergy Tablet (strip)|40|'],
      'Vitamins': ['Calcium + D3 (30)|320|380', 'Zinc Tablets (30)|210|', 'Iron Folic Acid (30)|180|'],
      'Personal Care': ['Sanitary Pads (pack)|160|', 'Hand Sanitizer 250 ml|180|220', 'Baby Diaper M (40)|1150|', 'Toothpaste Sensitive|160|', 'Face Mask (50 pcs)|250|'],
      'Devices': ['Digital Thermometer|350|', 'BP Monitor|2490|2990', 'Pulse Oximeter|1290|', 'Glucometer Kit|1690|1990', 'Nebulizer Machine|3290|'],
    },
    printpack: {
      'Stickers': ['Holographic Stickers (100 pcs)|690|', 'Product Seal Stickers (500 pcs)|850|990', 'Transparent Logo Stickers (100 pcs)|590|', 'QR Code Stickers (200 pcs)|520|'],
      'Labels': ['Barcode Labels (1000 pcs)|1250|', 'Jar Labels (200 pcs)|690|820', 'Shipping Labels A6 (500)|1450|', 'Clothing Tags (500 pcs)|990|', 'Price Tags (1000 pcs)|450|'],
      'Paper Bags': ['White Paper Bag Medium (100 pcs)|2100|', 'Food Paper Bag (500 pcs)|1600|1850'],
      'Boxes': ['Pizza Box 10" (100 pcs)|2900|', 'Cake Box 1 lb (50 pcs)|1350|1550', 'Gift Box with Ribbon (25 pcs)|1990|'],
      'Cards': ['Gift Vouchers (100 pcs)|990|', 'Loyalty Cards (500 pcs)|1150|1350', 'Flyers A5 (1000 pcs)|1900|', 'Envelopes with Logo (100 pcs)|850|'],
      'Tape & Wrap': ['Bubble Wrap Roll 50 m|990|1150', 'Fragile Tape (6 rolls)|650|', 'Stretch Film Roll|890|', 'Tissue Paper (100 sheets)|420|'],
    },
    glowbeauty: {
      'Makeup': ['Compact Powder|650|790', 'Mascara Waterproof|590|'],
      'Skincare': ['Gentle Face Wash 150 ml|420|', 'Niacinamide Serum 30 ml|790|950', 'Sunscreen Gel SPF 50|650|', 'Night Repair Cream|890|1090'],
      'Hair Care': ['Hair Oil 200 ml|350|', 'Hair Mask 250 g|690|850', 'Anti-Dandruff Shampoo|480|', 'Wooden Hair Comb|250|'],
      'Fragrance': ['Body Mist Vanilla 200 ml|690|', 'Men Perfume Aqua 100 ml|2490|2890', 'Perfume Gift Set (3)|2190|', 'Rollerball Perfume 10 ml|450|'],
      'Body Care': ['Body Wash 250 ml|480|', 'Body Scrub Coffee|590|720', 'Foot Cream 100 g|350|', 'Body Butter 200 g|650|'],
      'Combo Offers': ['Hair Care Combo|1690|1990', 'Bridal Makeup Combo|4990|5990', 'Daily Skincare Trio|1490|', 'Gift Combo for Her|2490|2890'],
    },
    gadgetzone: {
      'Mobile Phones': ['Mid Range Phone 6.6" 6/128GB|16990|18990', 'Camera Phone 8/256GB|29990|', 'Foldable Smartphone|98990|105000'],
      'Earbuds & Headphones': ['Gaming Headset with Mic|2290|2690', 'Kids Headphones|990|', 'Wired Earphones with Mic|290|'],
      'Smart Watches': ['AMOLED Smart Watch|4990|5990', 'Kids GPS Watch|2690|', 'Rugged Outdoor Watch|5490|', 'Smart Ring|6990|7990'],
      'Power Banks': ['Magnetic Wireless Power Bank|2690|', '30000mAh Power Bank|2990|3490', 'Mini Power Bank 5000mAh|990|', 'Laptop Power Bank 65W|5490|'],
      'Speakers': ['Party Speaker with Lights|5990|6990', 'Soundbar for TV|7490|', 'Waterproof Speaker|2290|', 'Smart Speaker|3990|4590'],
      'Chargers & Cables': ['65W GaN Fast Charger|1890|2290', 'Car Charger Dual USB|490|', 'Wireless Charging Pad|990|', 'Lightning Cable 1 m|350|', '3-in-1 Charging Cable|450|'],
    },
    noorislamic: {
      'Attar': ['White Musk Attar 6 ml|450|', 'Amber Attar 6 ml|550|650', 'Attar Gift Box (6 bottles)|1890|'],
      'Prayer Mats': ['Travel Prayer Mat with Compass|690|', 'Kids Prayer Mat|490|', 'Thick Foam Prayer Mat|1490|1790', 'Turkish Prayer Mat|1690|'],
      'Tasbih': ['Digital Tasbih Counter|290|', 'Crystal Tasbih 99|550|690', 'Olive Wood Tasbih|450|', 'Ring Tasbih Counter|390|'],
      'Islamic Books': ['Seerah (Life of the Prophet ﷺ)|650|', 'Dua Book Pocket Size|180|', 'Kids Islamic Stories|350|420'],
      'Hijab & Abaya': ['Jersey Hijab|390|', 'Niqab with Band|350|', 'Black Simple Abaya|2490|2890', 'Kids Hijab Set|450|'],
      'Gift Sets': ['Eid Gift Box|1890|2190', 'Attar & Tasbih Set|990|', 'Prayer Mat & Quran Set|2890|', 'Hajj Gift Pack|3490|3990', 'Islamic Calligraphy Frame|1290|'],
    },
    boighor: {
      'Novels': ['Detective Thriller Novel|380|', 'Romantic Novel (Hardcover)|450|520', 'Historical Novel|420|', 'Bestseller Box Set (5)|1650|1890'],
      'Academic': ['HSC Chemistry Guide|540|', 'SSC English Grammar|320|', 'Admission Test Question Bank|650|750', 'Class 8 All Subjects Guide|590|'],
      'Self-help': ['Time Management Book|330|', 'Public Speaking Made Easy|360|420', 'Money Basics for Beginners|380|', 'Mindfulness Daily|300|'],
      'Children': ['Bangla Alphabet Book|180|', 'Rhymes Picture Book|220|', 'Colouring Book (big)|160|', 'Fairy Tales Collection|450|520', 'Science for Kids|350|'],
      'English Books': ['Spoken English Guide|420|', 'Short Stories in English|350|', 'IELTS Practice Book|890|990', 'English Idioms Book|280|'],
      'Stationery': ['Gel Pen Set (10)|180|', 'Sketchbook A4|220|', 'Geometry Box|250|300'],
    },
    cakehouse: {
      'Birthday Cakes': ['Red Velvet Cake (2 lb)|1490|1650', 'Kids Cartoon Cake (3 lb)|2690|'],
      'Cupcakes': ['Red Velvet Cupcakes (6)|790|', 'Vanilla Sprinkle Cupcakes (6)|690|', 'Oreo Cupcakes (6)|820|950', 'Mini Cupcakes Box (12)|990|'],
      'Cookies': ['Oatmeal Raisin Cookies (12)|480|', 'Double Chocolate Cookies (12)|520|590', 'Almond Biscotti (250 g)|450|', 'Sugar-free Cookies|490|'],
      'Chocolates': ['Dark Chocolate Truffles (12)|990|', 'Chocolate Covered Almonds|690|790', 'Heart Chocolate Box|1290|', 'Hazelnut Pralines|1190|'],
      'Flowers': ['Red Roses Bouquet (12)|1290|1490', 'Mixed Flower Basket|1890|', 'Single Rose with Card|290|', 'Sunflower Bouquet|1490|', 'Flowers & Chocolate Combo|2190|2490'],
      'Gift Boxes': ['Birthday Surprise Box|1890|', 'Anniversary Gift Hamper|3490|3990', 'Mini Treat Box|790|', 'Corporate Gift Box|2490|'],
    },
    tour: {
      'Beach': ['Kuakata Sunrise 2 Days|6900|7900', 'Inani & Himchari Day Trip|3500|', 'Cox’s Bazar Family 4 Days|21500|', 'Sonadia Island Camping|5900|'],
      'Hills': ['Rangamati Lake 2 Days|5800|', 'Khagrachari Alutila 2 Days|5600|6500', 'Bandarban Boga Lake 4 Days|9900|', 'Sajek & Khagrachari 3 Days|8900|'],
      'Nature': ['Srimangal Tea Trail 2 Days|5400|', 'Tanguar Haor Boat 2 Days|6900|7900', 'Bichanakandi Day Trip|2900|', 'Lalakhal & Jaflong 2 Days|5200|'],
      'International': ['Darjeeling & Gangtok 6 Days|36500|', 'Malaysia 5 Days|56000|62000', 'Maldives 4 Days|89000|', 'Dubai 5 Days|98000|110000'],
      'Honeymoon': ['Saint Martin Honeymoon 3 Days|22500|', 'Sajek Honeymoon 2 Days|16500|18500', 'Bali Honeymoon 6 Days|145000|', 'Maldives Honeymoon 4 Days|175000|', 'Sylhet Resort Honeymoon 3 Days|24500|'],
    },
  };
  var PICS = {"foodbazaar|Burger": ["photo-1568901346375-23c9450c58cd", "photo-1773394985083-48ebbd05de99", "photo-1586190848861-99aa4a171e90", "photo-1766589220989-7fa0e4d9fa77", "photo-1572802419224-296b0aeee0d9", "photo-1610440042657-612c34d95e9f", "photo-1773664573345-2cd4b1ee2e2e"], "foodbazaar|Pizza": ["photo-1513104890138-7c749659a591", "photo-1779832291336-bdd93c5d0bcd", "photo-1565299624946-b28f40a0ae38", "photo-1777891257674-36c5532e6654", "photo-1604382354936-07c5d9983bd3", "photo-1593504049359-74330189a345", "photo-1769458313988-2cd932ab2777"], "foodbazaar|Fried Chicken": ["photo-1569058242253-92a9c755a0ec", "photo-1764018292116-003fd7d1a0ba", "photo-1638439430466-b2bb7fdc1d67", "photo-1766589221606-08bc21fa1acd", "photo-1562967916-eb82221dfb92", "photo-1586793783658-261cddf883ef", "photo-1766589221324-656419e4c844"], "foodbazaar|Biryani": ["photo-1589302168068-964664d93dc0", "photo-1771796992969-05bb88a0516a", "photo-1631515243349-e0cb75fb8d3a", "photo-1782541370275-6761522e39d1", "photo-1697155406055-2db32d47ca07", "photo-1705174299330-939dd03cc864", "photo-1779231127187-fe90c5d669c9"], "foodbazaar|Drinks": ["photo-1572490122747-3968b75cc699", "photo-1773372836501-13bce0eac383", "photo-1553787499-6f9133860278", "photo-1763649157120-0235d2209fb6", "photo-1577805947697-89e18249d767", "photo-1579954115545-a95591f28bfc", "photo-1775708838877-a3b8d7383c31"], "foodbazaar|Desserts": ["photo-1551024601-bec78aea704b", "photo-1783171375542-444b30048e52", "photo-1563805042-7684c019e1cb", "photo-1783171375537-af3cca3ba347", "photo-1563729784474-d77dbb933a9e", "photo-1606890737304-57a1ca8a5b62", "photo-1761637604927-e3656dc81383"], "fashionhub|T-Shirts": ["photo-1581655353564-df123a1eb820", "photo-1778671394516-8270eac13c42", "photo-1583743814966-8936f5b7be1a", "photo-1778426140719-26f148a046ce", "photo-1618354691373-d851c5c3a990", "photo-1521572163474-6864f9cf17ab", "photo-1780565336527-34922b59aa57"], "fashionhub|Polo Shirts": ["photo-1581655353564-df123a1eb820", "photo-1779907448384-bcd21af9bbbf", "photo-1489987707025-afc232f7ea0f", "photo-1771919331453-9a52362d8909", "photo-1625910513413-c23b8bb81cba", "photo-1671438118097-479e63198629", "photo-1761956255550-e1d6d12e94be"], "fashionhub|Shirts": ["photo-1521572163474-6864f9cf17ab", "photo-1778671394516-8270eac13c42", "photo-1602810318383-e386cc2a3ccf", "photo-1776843370483-4f793bc14739", "photo-1607345366928-199ea26cfe3e", "photo-1621072156002-e2fccdc0b176", "photo-1760124128502-66d9ceaa418b"], "fashionhub|Hoodies": ["photo-1620799140188-3b2a02fd9a77", "photo-1757495404191-e94ed7e70046", "photo-1680292783974-a9a336c10366", "photo-1759521204368-689ee7651db8", "photo-1556821840-3a63f95609a7", "photo-1579572331145-5e53b299c64e", "photo-1775836214307-1a2b1194a769"], "fashionhub|Jeans": ["photo-1631112230741-446762ee05ac", "photo-1773556663208-a03e86597258", "photo-1602293589930-45aad59ba3ab", "photo-1770795945883-96c07ae379dc", "photo-1714729382668-7bc3bb261662", "photo-1598554747436-c9293d6a588f", "photo-1777572551322-fc28510c25c9"], "sotadari|Vegetables": ["photo-1579113800032-c38bd7635818", "photo-1760329894129-1d398f3b6866", "photo-1597362925123-77861d3fbac7", "photo-1785670719039-97d931c57436", "photo-1512621776951-a57141f2eefd", "photo-1555939594-58d7cb561ad1", "photo-1769515370665-b6776f12b190"], "sotadari|Groceries": ["photo-1556741533-f6acd6474059", "photo-1757801752791-8bcd63cec878", "photo-1542838132-92c53300491e", "photo-1761839257664-ecba169506c1", "photo-1604719312566-8912e9227c6a", "photo-1556742212-5b321f3c261b", "photo-1760445530338-d5cb6c5b2e74"], "shopshotoi|Audio": ["photo-1505740420928-5e560c06d30e", "photo-1766338055584-5ffe426a7e57", "photo-1618366712010-f4ae9c647dcb", "photo-1772441936520-9db6ae519262", "photo-1545127398-14699f92334b", "photo-1590658268037-6bf12165a8df", "photo-1761857352384-aaae23a714a4"], "shopshotoi|Watches": ["photo-1523170335258-f5ed11844a49", "photo-1760135480339-6563e23a9248", "photo-1620625515032-6ed0c1790c75", "photo-1772638904164-eed7c6b1e57e", "photo-1524805444758-089113d48a6d", "photo-1542496658-e33a6d0d50f6", "photo-1766595898967-22c61e0be796"], "shopshotoi|Computers": ["photo-1587831990711-23ca6441447b", "photo-1593640408182-31c70c8268f5", "photo-1551739440-5dd934d3a94a", "photo-1510519138101-570d1dca3d66", "photo-1494173853739-c21f58b16055", "photo-1596207891316-23851be3cc20", "photo-1547658718-1cdaa0852790"], "shopshotoi|Home & Living": ["photo-1616046229478-9901c5536a45", "photo-1774200981075-a728eaaa3824", "photo-1618220179428-22790b461013", "photo-1774199496664-a9690967be5a", "photo-1583847268964-b28dc8f51f92", "photo-1618221195710-dd6b41faaea6", "photo-1773578978637-c9771e7a9913"], "shopshotoi|Beauty": ["photo-1596462502278-27bfdc403348", "photo-1761864293811-d6e937225df4", "photo-1580870069867-74c57ee1bb07", "photo-1787569499510-ef18cc7ba7a5", "photo-1512496015851-a90fb38ba796", "photo-1555820585-c5ae44394b79", "photo-1761864293840-cf73a186bff8"], "homenest|Sofas": ["photo-1555041469-a586c61ea9bc", "photo-1762803841292-4bd571730968", "photo-1691480152351-4b3f2c89ccff", "photo-1775029676739-86443af4010d", "photo-1634712282287-14ed57b9cc89", "photo-1698936061086-2bf99c7b9fc5", "photo-1776186243368-50a3ed7cd200"], "homenest|Dining": ["photo-1604578762246-41134e37f9cc", "photo-1758977404039-6e834be8eca8", "photo-1657524398377-567034729507", "photo-1788104317221-e85195344eb2", "photo-1600623050499-84929aad17c9", "photo-1616486886892-ff366aa67ba4", "photo-1778088442645-ea930ccb7914"], "homenest|Chairs": ["photo-1580480055273-228ff5388ef8", "photo-1758486561455-ebd0d3ba7423", "photo-1598300042247-d088f8ab3a91", "photo-1763279934323-edb3735f6a6e", "photo-1503602642458-232111445657", "photo-1506439773649-6e0eb8cfb237", "photo-1780563935890-768f7c59cb36"], "homenest|Office": ["photo-1524758631624-e2822e304c36", "photo-1770316320132-e082373dd3f6", "photo-1497366811353-6870744d04b2", "photo-1765371514743-45bd8e6c0a28", "photo-1571624436279-b272aff752b5", "photo-1579487785973-74d2ca7abdd5", "photo-1768836180167-6d4a25c421b2"], "homenest|Decor": ["photo-1554995207-c18c203602cb", "photo-1615876063860-d971f6dca5dc", "photo-1672860044506-e3ec09653e82", "photo-1622763846204-5d0bf5031e06", "photo-1763647972062-5e9cd48fb282", "photo-1609103131880-c541ea179cd2", "photo-1609103111162-a4f3f09d5031"], "medicare|Medicine": ["photo-1631549916768-4119b2e5f926", "photo-1607619056574-7b8d3ee536b2", "photo-1628771065518-0d82f1938462", "photo-1587854692152-cbe660dbde88", "photo-1584308666744-24d5c474f2ae", "photo-1512069772995-ec65ed45afd6", "photo-1471864190281-a93a3070b6de"], "medicare|OTC": ["photo-1631549916768-4119b2e5f926", "photo-1773946836315-bd8269b62b93", "photo-1607619056574-7b8d3ee536b2", "photo-1760614034530-a0d34463e03d", "photo-1576602976047-174e57a47881", "photo-1642055514517-7b52288890ec", "photo-1757800945999-ed0fa905d0f5"], "medicare|Vitamins": ["photo-1707129785947-ddc627a8bab9", "photo-1778036086681-17b229d095a4", "photo-1565071783280-719b01b29912", "photo-1777726832876-f65ff08b1305", "photo-1662695086526-112d7959fab4", "photo-1624362772755-4d5843e67047", "photo-1783935795030-fea312b9d08c"], "medicare|Personal Care": ["photo-1619451427882-6aaaded0cc61", "photo-1765896387387-0538bc9f997e", "photo-1554167838-07aa5723df3a", "photo-1762955911431-4c44c7c3f408", "photo-1596755389378-c31d21fd1273", "photo-1515377905703-c4788e51af15", "photo-1767750666728-e21c57513343"], "medicare|Devices": ["photo-1576091160550-2173dba999ef", "photo-1775947933085-30050ddad6b3", "photo-1532187863486-abf9dbad1b69", "photo-1784864535284-fc27093e5863", "photo-1603398938378-e54eab446dde", "photo-1504439468489-c8920d796a29", "photo-1766299892693-2370a8d47e23"], "printpack|Stickers": ["photo-1625768376503-68d2495d78c5", "photo-1758799012068-9235d4181456", "photo-1633533452206-8ab246b00e30", "photo-1766474677050-545c1a8340f5", "photo-1589384267710-7a170981ca78", "photo-1540651810471-5699df74834f", "photo-1778278553405-09b847a2af3e"], "printpack|Labels": ["photo-1627384113743-6bd5a479fffd", "photo-1627384113710-424c9181ebbb", "photo-1605718317361-f9326fd262ca", "photo-1691480208637-6ed63aac6694", "photo-1627384113944-4822313913c6", "photo-1627384113858-ce93ff568d1f", "photo-1617912760717-06f3976cf18c"], "printpack|Paper Bags": ["photo-1603484477859-abe6a73f9366", "photo-1760565030346-4b947220fe3a", "photo-1519972064555-542444e71b54", "photo-1777566131325-78f6e12c50b7", "photo-1544816155-12df9643f363", "photo-1616429368325-d5d7542b0ec3", "photo-1760565030243-c92ed557e8da"], "printpack|Boxes": ["photo-1656543802898-41c8c46683a7", "photo-1782405183431-893f08e24b1a", "photo-1577705998148-6da4f3963bc8", "photo-1782405183299-f177ddb3f437", "photo-1700165644892-3dd6b67b25bc", "photo-1573376670774-4427757f7963", "photo-1772546553716-223166b787d2"], "printpack|Cards": ["photo-1628891439478-c613e85af7d6", "photo-1777652918682-dec5c79d1301", "photo-1718670013921-2f144aba173a", "photo-1778567148288-233997494476", "photo-1624567881801-a5a85867d990", "photo-1599590984817-0c15f31b1fa5", "photo-1770468588099-66528e67b1b7"], "printpack|Tape & Wrap": ["photo-1656543802898-41c8c46683a7", "photo-1767191519538-ca236bc9b583", "photo-1700165644892-3dd6b67b25bc", "photo-1757837593538-b4a8654132f1", "photo-1617825295690-28ae56c56135", "photo-1633533452148-a9657d2c9a5f", "photo-1769355104335-acef3aa4c9b6"], "glowbeauty|Makeup": ["photo-1596462502278-27bfdc403348", "photo-1758605456769-7f3d0939f623", "photo-1512496015851-a90fb38ba796", "photo-1764333746348-1df13b3a4aae", "photo-1594465919760-441fe5908ab0", "photo-1631214499500-2e34edcaccfe", "photo-1761718209835-c8586b7dcac0"], "glowbeauty|Skincare": ["photo-1581182800629-7d90925ad072", "photo-1761718210089-ba3bb5ccb54f", "photo-1573461160327-b450ce3d8e7f", "photo-1791292183261-158a21a5e713", "photo-1585945037805-5fd82c2e60b1", "photo-1555820585-c5ae44394b79", "photo-1790547787960-a5c4ee242d61"], "glowbeauty|Hair Care": ["photo-1581182800629-7d90925ad072", "photo-1769029257460-7052dc5c1731", "photo-1564141696939-9eb6e957ccfc", "photo-1786359410255-f0144e1a38e0", "photo-1634449571010-02389ed0f9b0", "photo-1573461160327-b450ce3d8e7f", "photo-1786737554096-4b22c03ad991"], "glowbeauty|Fragrance": ["photo-1523293182086-7651a899d37f", "photo-1784183972601-17a1b00ea05e", "photo-1541643600914-78b084683601", "photo-1761329842950-f3551938e4da", "photo-1594035910387-fea47794261f", "photo-1587017539504-67cfbddac569", "photo-1763986665850-6e66549aa8e0"], "glowbeauty|Body Care": ["photo-1580870069867-74c57ee1bb07", "photo-1763503839418-2b45c3d7a3c3", "photo-1619451427882-6aaaded0cc61", "photo-1763503836825-97f5450d155a", "photo-1609357912334-e96886c0212b", "photo-1748543668687-624e058c367c", "photo-1788014085353-23ecfcc1b670"], "glowbeauty|Combo Offers": ["photo-1596462502278-27bfdc403348", "photo-1583209814683-c023dd293cc6", "photo-1631730486572-226d1f595b68", "photo-1567721913486-6585f069b332", "photo-1583784561105-a674080f391e", "photo-1676570092589-a6c09ecbb373", "photo-1659517175423-9e94aa553374"], "gadgetzone|Mobile Phones": ["photo-1592890288564-76628a30a657", "photo-1772831902679-3f41c106d7a2", "photo-1511707171634-5f897ff02aa9", "photo-1773332598501-f8612761781a", "photo-1598327105666-5b89351aff97", "photo-1634403665481-74948d815f03", "photo-1773332611514-238856b76198"], "gadgetzone|Earbuds & Headphones": ["photo-1505740420928-5e560c06d30e", "photo-1766338055584-5ffe426a7e57", "photo-1618366712010-f4ae9c647dcb", "photo-1786226462494-365670d5af37", "photo-1545127398-14699f92334b", "photo-1546435770-a3e426bf472b", "photo-1758640920659-0bb864175983"], "gadgetzone|Smart Watches": ["photo-1579586337278-3befd40fd17a", "photo-1762768752302-8b7a2a04b68e", "photo-1660844817855-3ecc7ef21f12", "photo-1764169604706-d19a7cfdf823", "photo-1546868871-7041f2a55e12", "photo-1508685096489-7aacd43bd3b1", "photo-1759489036027-44eac680741a"], "gadgetzone|Power Banks": ["photo-1585995603413-eb35b5f4a50b", "photo-1779896412305-638de9b07d8a", "photo-1566554738544-d962991c3fee", "photo-1760708825913-65a50b3dc39b", "photo-1644571669401-9ab344866592", "photo-1706275399494-fb26bbc5da63", "photo-1781524308397-e098670330d9"], "gadgetzone|Speakers": ["photo-1608043152269-423dbba4e7e1", "photo-1772442363740-5e746c05b43d", "photo-1589256469067-ea99122bbdc4", "photo-1767796427185-ada2bf414860", "photo-1529359744902-86b2ab9edaea", "photo-1589003077984-894e133dabab", "photo-1780549784954-91cd568ed267"], "gadgetzone|Chargers & Cables": ["photo-1731616103600-3fe7ccdc5a59", "photo-1583863788434-e58a36330cf0", "photo-1557767382-97b28f5488e7", "photo-1572721546624-05bf65ad7679", "photo-1586254116951-5263e2cdb44c", "photo-1725304382197-663ae3864750", "photo-1603539444875-76e7684265f6"], "noorislamic|Attar": ["photo-1515377905703-c4788e51af15", "photo-1718466044521-d38654f3ba0a", "photo-1594125311687-3b1b3eafa9f4", "photo-1638295916768-459f6cf440bc", "photo-1571206508927-2ef3026ada5d", "photo-1709662217788-6a8a1b31562a", "photo-1615634260830-85d92cd1b769"], "noorislamic|Prayer Mats": ["photo-1600814832809-579119f47045", "photo-1761958150507-7bcc80840cf9", "photo-1664988519733-8019fd1fd22a", "photo-1778784548328-5d01dc77ba10", "photo-1591624298055-3cfb0aa676c5", "photo-1618383406944-0df8186c3aff", "photo-1768411471062-022bc8d7fa6d"], "noorislamic|Tasbih": ["photo-1742219335029-951834824ed2", "photo-1784653547196-fb809ed27f2b", "photo-1648577773985-aaf649a0d43f", "photo-1763154046014-1900aaf3a3a2", "photo-1622993361118-b6365d859ab6", "photo-1613274146063-8930e164c743", "photo-1778488028469-d91bdc1319d5"], "noorislamic|Islamic Books": ["photo-1609599006353-e629aaabfeae", "photo-1785064750162-153702b26e70", "photo-1542816417-0983c9c9ad53", "photo-1785064743140-c82c603d4c6b", "photo-1576764402988-7143f9cca90a", "photo-1587617425953-9075d28b8c46", "photo-1785064750181-dbaf792dc416"], "noorislamic|Hijab & Abaya": ["photo-1693985007521-e08e64770947", "photo-1760462800673-683821966fbf", "photo-1657092358800-5fb01872c3f0", "photo-1772306105241-fc51849ab40d", "photo-1523203658085-27859efeaa41", "photo-1590213363762-49b45897b5a7", "photo-1768401658127-bdea66736ed6"], "noorislamic|Gift Sets": ["photo-1549465220-1a8b9238cd48", "photo-1759420319818-1a2c8684a584", "photo-1513201099705-a9746e1e201f", "photo-1774451853657-a45138796465", "photo-1707944145479-12755f0434d8", "photo-1592903297149-37fb25202dfa", "photo-1764764138818-0b22ab4d4023"], "boighor|Novels": ["photo-1541963463532-d68292c34b19", "photo-1591951425328-48c1fe7179cd", "photo-1593340010859-83edd3d6d13f", "photo-1508169351866-777fc0047ac5", "photo-1588300851124-fb11a87d0503", "photo-1614544048536-0d28caf77f41", "photo-1514593214839-ce1849100055"], "boighor|Academic": ["photo-1591951425600-d09958978584", "photo-1759357001109-7c4f09b78b33", "photo-1517770413964-df8ca61194a6", "photo-1769794371007-9bf419217727", "photo-1516979187457-637abb4f9353", "photo-1591951425328-48c1fe7179cd", "photo-1761682708053-f3fa46cf5c92"], "boighor|Self-help": ["photo-1610116306796-6fea9f4fae38", "photo-1780535196998-ffca01a77055", "photo-1541963463532-d68292c34b19", "photo-1759357001109-7c4f09b78b33", "photo-1457369804613-52c61a468e7d", "photo-1506880018603-83d5b814b5a6", "photo-1773431456779-3150e339a7e1"], "boighor|Children": ["photo-1497633762265-9d179a990aa6", "photo-1775884078883-c5b63cd6e963", "photo-1644416598043-11c2816eec28", "photo-1782150924537-7a4fe94d837f", "photo-1549737221-bef65e2604a6", "photo-1565843248736-8c41e6db117b", "photo-1771555875967-51f7b9348c71"], "boighor|English Books": ["photo-1610116306796-6fea9f4fae38", "photo-1793804192055-00b79f7f7527", "photo-1604866830893-c13cafa515d5", "photo-1781629784120-3c0cc98b233f", "photo-1457369804613-52c61a468e7d", "photo-1541963463532-d68292c34b19", "photo-1772976801356-f2e21f4b2bf2"], "boighor|Stationery": ["photo-1654931800100-2ecf6eee7c64", "photo-1774878520736-6cacbcce1b7b", "photo-1631173716529-fd1696a807b0", "photo-1774878488110-a1da46f5dc5b", "photo-1470790376778-a9fbc86d70e2", "photo-1456735190827-d1262f71b8a3", "photo-1787640619073-3dcb10c316c4"], "cakehouse|Birthday Cakes": ["photo-1606983340126-99ab4feaa64a", "photo-1774290686682-ac824d987a9e", "photo-1588195538326-c5b1e9f80a1b", "photo-1761296152332-88ada22be48a", "photo-1558301211-0d8c8ddee6ec", "photo-1621303837174-89787a7d4729", "photo-1779103281115-517d7e572855"], "cakehouse|Cupcakes": ["photo-1614707267537-b85aaf00c4b7", "photo-1778904912387-f9d856a8526a", "photo-1563729784474-d77dbb933a9e", "photo-1766186930316-6914c74617df", "photo-1621303837174-89787a7d4729", "photo-1603532648955-039310d9ed75", "photo-1771016833998-358dc4cab681"], "cakehouse|Cookies": ["photo-1558961363-fa8fdf82db35", "photo-1760625142154-0d899eacedb7", "photo-1499636136210-6f4ee915583e", "photo-1767339300211-00be83435c63", "photo-1597733153203-a54d0fbc47de", "photo-1598839950984-034f6dc7b495", "photo-1782852230919-3471990d385d"], "cakehouse|Chocolates": ["photo-1623660053975-cf75a8be0908", "photo-1758883019110-04c79dc56a71", "photo-1610450949065-1f2841536c88", "photo-1772985427174-e140b55944a5", "photo-1676817167465-38a0fe938c53", "photo-1627647227768-705244233b56", "photo-1758568938040-fb8b7275ca5f"], "cakehouse|Flowers": ["photo-1582794543139-8ac9cb0f7b11", "photo-1762969217496-32d784e7e557", "photo-1523693916903-027d144a2b7d", "photo-1763073064881-9bf81eadd3e2", "photo-1572454591674-2739f30d8c40", "photo-1457089328109-e5d9bd499191", "photo-1782647862359-9feecdd97933"], "cakehouse|Gift Boxes": ["photo-1668127039852-0e7c8b3a1601", "photo-1508899203029-1c9eb493c9bd", "photo-1649789093457-3a973148fa27", "photo-1664849173063-8d8244ac3933", "photo-1668127573929-b66cc85a7356", "photo-1668127494486-f27a1d2b88f9", "photo-1773450970959-cef81e9b1053"], "tour|Beach": ["photo-1608958435020-e8a7109ba809", "photo-1611175522050-9e702da5b464", "photo-1587222318667-31212ce2828d", "photo-1700555994714-66545f37071f", "photo-1590603740183-980e7f6920eb", "photo-1645383595754-4f829c74ef77", "photo-1741197722276-a23f699fc7a9"], "tour|Hills": ["photo-1593266314085-c349a6e877b6", "photo-1513010072333-792fcc02ee7d", "photo-1598007829291-7f533c554316", "photo-1612676239016-41e2c92b8e06", "photo-1598007828697-d7105a38eb67", "photo-1531496080470-6e895c9af2ad", "photo-1620841321437-1fdf89e1371e"], "tour|Nature": ["photo-1491497895121-1334fc14d8c9", "photo-1785804681198-21c3336cf60b", "photo-1593335663758-4da70281a917", "photo-1766025065806-0ed92891692d", "photo-1674498260932-6f7d8eed6d9f", "photo-1582650859079-ee63913ecb84", "photo-1773486529602-62be6e363101"], "tour|International": ["photo-1516483638261-f4dbaf036963", "photo-1774166487979-8a920ccd12ee", "photo-1519501025264-65ba15a82390", "photo-1773414001281-7e1cadd04a79", "photo-1527956041665-d7a1b380c460", "photo-1520466809213-7b9a56adcd45", "photo-1768663319855-d0fda9b91d1e"], "tour|Honeymoon": ["photo-1520250497591-112f2f40a3f4", "photo-1782397132095-668ba93778b4", "photo-1584132967334-10e028bd69f7", "photo-1775152928511-a18ed5197827", "photo-1566073771259-6a8506099945", "photo-1549294413-26f195200c16", "photo-1783101514857-7e50266c60b8"]};
  var S = window.ROSE_STORES || {};
  // Dec 17 2026 (owner OK): a photo that shows the real thing, where the picked one did not (BP Monitor showed an operation room)
  var FIXPIC = { 'medicare|BP Monitor': 'https://images.pexels.com/photos/8670204/pexels-photo-8670204.jpeg?auto=compress&cs=tinysrgb&w=900' };
  Object.keys(M).forEach(function (k) {
    var st = S[k]; if (!st || !st.products) return;
    var all = st.products.map(function (p) { return p[6]; }).filter(Boolean);
    var used = {}; all.forEach(function (x) { used[x] = 1; });
    Object.keys(M[k]).forEach(function (cat) {
      var own = st.products.filter(function (p) { return p[1] === cat && p[6]; }).map(function (p) { return p[6]; });
      var pics = own.concat(all.filter(function (x) { return own.indexOf(x) < 0; }));
      var emo = (st.products.find(function (p) { return p[1] === cat; }) || [])[2] || ((st.categories.find(function (c) { return c[0] === cat; }) || [])[1]) || '🛍️';
      M[k][cat].forEach(function (line, i) {
        var f = line.split('|'); var price = Number(f[1]) || 0; var rx = f[2] === 'rx'; var old = rx ? 0 : Number(f[2]) || 0;
        // Dec 7 2026 23:24 (owner): its own photo — a fresh Unsplash photo of this category not used in this shop yet
        var fresh = (PICS[k + '|' + cat] || []).filter(function (x) { return !used[x]; })[0];
        if (fresh) used[fresh] = 1;
        st.products.push([f[0], cat, emo, price, old > price ? old : 0, rx ? 'rx' : '', FIXPIC[k + '|' + f[0]] || fresh || (pics.length ? pics[(i + 1) % pics.length] : ''), 'x']);
      });
    });
  });
})();

/* Dec 16 2026 13:15 (owner OK: "এগুলো ঠিক আছে"): the 3 new demo shops (Dapper Club, ByteBuild, PowerTech Industrial) joined the main list — copied from stores-new.js so every page that reads ROSE_STORES gets them. */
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

/* 🔒 Dec 20 2026 13:39 (owner MD YOUSUF KHAN: "ফ্যাশনে থ্রি পিস, শাড়ি, মহিলাদের আইটেম… প্রত্যেকটা ওয়েবসাইট এরকম ভাবে দেখো,
   মানুষ চাইলে একটার ভিতরে ওই ক্যাটাগরির বিভিন্ন ধরনের প্রোডাক্ট যেন আপলোড দিতে পারে"): more categories + products for the
   DEMO shops, so each demo shows the whole range of its kind (a clothes shop has women's, men's and kids' wear, a grocery has
   fish, meat, eggs…). Kept at the END of stores.js (Dec 20 14:00, owner: "দোকান যেই যেই জায়গায় দেখা যায় সব জায়গায়") so every place that loads stores.js — mall, shop pages, the site's phone rail, the admin's design picker — gets the same items.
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
    s.__oldN = (s.products || []).length;
    s.products = (s.products || []).concat(products);
  };
  // 🔒 Dec 20 2026 13:49 (owner: "যেভাবে টি-শার্ট পলো শার্ট বড় করে দেখাচ্ছ, এগুলোও যেন মিক্স হয়ে দেখায়"): old and new products
  // take turns in the list, so the shop home's first cards and big rows show both; __oldIdx tells humanlook.js where each
  // old product moved, __hlMore adds new ones to the big "সবচেয়ে বেশি বিক্রি" rows
  var mix = function (key, more) {
    var s = S[key];
    if (!s || !s.__oldN) return;
    var oldP = s.products.slice(0, s.__oldN), out = [], oldIdx = {};
    // new products one from each new category in turn (three piece, saree, kurti, abaya…), not all of one kind first
    var groups = {}, order = [], newP = [];
    s.products.slice(s.__oldN).forEach(function (p) { if (!groups[p[1]]) { groups[p[1]] = []; order.push(p[1]); } groups[p[1]].push(p); });
    for (var r = 0, left = true; left; r++) { left = false; order.forEach(function (k) { if (groups[k][r]) { newP.push(groups[k][r]); left = true; } }); }
    for (var i = 0; i < Math.max(oldP.length, newP.length); i++) {
      if (i < oldP.length) { oldIdx[i] = out.length; out.push(oldP[i]); }
      if (i < newP.length) out.push(newP[i]);
    }
    s.products = out;
    s.__oldIdx = oldIdx;
    var at = function (name) { for (var j = 0; j < out.length; j++) if (out[j][0] === name) return j; return -1; };
    s.__hlMore = (more || []).map(function (m) { return [at(m[0]), m[1], m[2], m[3]]; }).filter(function (m) { return m[0] >= 0; });
  };
  // Bangla names for the new categories (humanlook.js shows them on the demo home)
  window.ROSE_CAT_BN = Object.assign(window.ROSE_CAT_BN || {}, {
    'Three Piece': 'থ্রি পিস', 'Saree': 'শাড়ি', 'Kurti & Tops': 'কুর্তি ও টপস', 'Borka & Abaya': 'বোরকা ও আবায়া',
    'Panjabi': 'পাঞ্জাবি', 'Kids Wear': 'বাচ্চাদের পোশাক', 'Shoes': 'জুতা', 'Accessories': 'চশমা ও মানিব্যাগ',
    'Fish & Meat': 'মাছ ও মাংস', 'Eggs & Dairy': 'ডিম ও দুধ', 'Kitchen': 'রান্নাঘর', 'Beds': 'খাট', 'Lighting': 'লাইট',
    'Baby Care': 'শিশুর যত্ন', 'Fashion': 'ফ্যাশন', 'Wall Decor': 'দেয়াল সাজ', 'Rugs & Mats': 'পাটি ও ম্যাট', 'Baskets & Trays': 'ঝুড়ি ও ট্রে',
  });

  add('fashionhub',
    [['Three Piece', '👗'], ['Saree', '🥻'], ['Kurti & Tops', '👚'], ['Borka & Abaya', '🧕'], ['Panjabi', '🕌'], ['Kids Wear', '🧒'], ['Shoes', '👠'], ['Accessories', '🕶️']],
    [
      ['Red & Gold Embroidered Three Piece', 'Three Piece', '👗', 2450, 3200, 'New', 'photo-1713621181744-44c07e82f088'],
      ['Yellow Cotton Three Piece', 'Three Piece', '👗', 1850, 2400, '', 'photo-1739773375441-e8ded0ce3605'],
      ['Pink Summer Three Piece', 'Three Piece', '👗', 1650, 2100, '', 'photo-1782364742397-227d71bc0738'],
      ['Beige Party Wear Three Piece', 'Three Piece', '👗', 2950, 3800, 'Hot', 'photo-1623609163859-ca93c959b98a'],
      ['Bandhni Silk Saree', 'Saree', '🥻', 4500, 5800, 'Best Seller', 'photo-1581793000997-b74e1d6ba85f'],
      ['Printed Jamdani Saree', 'Saree', '🥻', 3800, 4600, '', 'photo-1756752945253-d82a638c2d51'],
      ['Tant Saree (Many Colours)', 'Saree', '🥻', 1650, 2100, 'New', 'photo-1640767760729-7bfb6ce43ad4'],
      ['Cotton Saree (Pack)', 'Saree', '🥻', 1450, 1900, '', 'photo-1630920501459-f3e99320c4a5'],
      ['Red Paisley Kurti', 'Kurti & Tops', '👚', 950, 1250, '', 'photo-1760287364328-e30221615f2e'],
      ['Printed Tops Collection', 'Kurti & Tops', '👚', 1350, 1700, 'New', 'photo-1612423284934-2850a4ea6b0f'],
      ['Casual Ladies Top', 'Kurti & Tops', '👚', 1150, 1500, '', 'photo-1558769132-cb1aea458c5e'],
      ['Ladies Everyday Set', 'Kurti & Tops', '👚', 1550, 1950, '', 'photo-1525507119028-ed4c629a60a3'],
      ['Embroidered Velvet Abaya', 'Borka & Abaya', '🧕', 2200, 2800, 'New', 'photo-1778616365044-6af12308328d'],
      ['Long Gown Borka', 'Borka & Abaya', '🧕', 2600, 3200, 'Best Seller', 'photo-1673936993367-b7cd74f26da5'],
      ['Tan Cotton Panjabi', 'Panjabi', '🕌', 1650, 2100, 'Eid', 'photo-1776838103951-993ff1ffc916'],
      ['Panjabi Collection', 'Panjabi', '🕌', 1450, 1800, '', 'photo-1490481651871-ab68de25d43d'],
      ['Baby Clothes Set', 'Kids Wear', '🧒', 850, 1100, '', 'photo-1760856269352-d0d5ca6ad3c7'],
      ['Kids Clothes Basket', 'Kids Wear', '🧒', 1250, 1600, '', 'photo-1768693602418-260d828b878d'],
      ['Baby Onesie (2 pcs)', 'Kids Wear', '🧒', 350, 450, '', 'photo-1622290291720-ac961c43ee30'],
      ['Floral Ladies Pumps', 'Shoes', '👠', 1450, 1850, '', 'photo-1543163521-1bf539c55dd2'],
      ['White Party Heels', 'Shoes', '👠', 1650, 2200, 'New', 'photo-1670938258821-2956d4ce9c9b'],
      ['Running Sneakers', 'Shoes', '👟', 1950, 2600, '', 'photo-1560769629-975ec94e6a86'],
      ['Wayfarer Sunglasses', 'Accessories', '🕶️', 850, 1200, '', 'photo-1572635196237-14b3f281503f'],
      ['Round Gold Sunglasses', 'Accessories', '🕶️', 950, 1300, 'New', 'photo-1511499767150-a48a237f0083'],
      ['Leather Bifold Wallet', 'Accessories', '👛', 750, 990, '', 'photo-1624538000860-24716b9050f2'],
      ['Slim Card Holder', 'Accessories', '👛', 450, 600, '', 'photo-1614330316567-11d8e572db16'],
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
      ['Ladies Three Piece', 'Fashion', '👗', 1850, 2400, '', 'photo-1739773375441-e8ded0ce3605'],
      ['Cotton Saree', 'Fashion', '🥻', 1450, 1900, '', 'photo-1581793000997-b74e1d6ba85f'],
      ['Men Panjabi', 'Fashion', '🕌', 1650, 2100, '', 'photo-1776838103951-993ff1ffc916'],
      ['Kitchen Cookware Shelf Set', 'Kitchen', '🍳', 2400, 2900, '', 'photo-1556910096-6f5e72db6803'],
      ['Drawer Cutlery Organizer', 'Kitchen', '🍴', 650, 850, '', 'photo-1783099780120-9519bd6f7251'],
      ['Baking Pan & Board Set', 'Kitchen', '🍳', 1250, 1600, '', 'photo-1786413847287-b746f56cd1af'],
      ['Baby Diaper Pack', 'Baby Care', '🍼', 1150, 1300, '', 'photo-1584839404042-8bc21d240e91'],
      ['Baby Cotton Onesie Set', 'Baby Care', '👶', 550, 700, '', 'photo-1622290291720-ac961c43ee30'],
      ['Soft Toy Basket', 'Baby Care', '🧸', 850, 1100, '', 'photo-1780399382196-5713cf936f3f'],
    ]);

  add('homenest',
    [['Beds', '🛏️'], ['Lighting', '💡'], ['Wall Decor', '🌿', '', '', 'x'], ['Rugs & Mats', '🟤', '', '', 'x'], ['Baskets & Trays', '🧺', '', '', 'x']], // handmade things: owner, Dec 25 2026 14:22
    [
      ['Wooden Double Bed', 'Beds', '🛏️', 32000, 38000, 'Best Seller', 'photo-1617325247661-675ab4b64ae2'],
      ['White Bed Frame (Queen)', 'Beds', '🛏️', 28500, 33000, '', 'photo-1610307522657-8c0304960189'],
      ['Modern Bed with Side Table', 'Beds', '🛏️', 45000, 52000, 'New', 'photo-1779903726446-6f796d533d47'],
      ['White Pendant Lamp', 'Lighting', '💡', 2200, 2800, '', 'photo-1565814329452-e1efa11c5b89'],
      ['Black Pendant Lamp', 'Lighting', '💡', 2600, 3200, '', 'photo-1592622515232-6e3e2a0d3d9a'],
      ['Wicker Ceiling Light', 'Lighting', '💡', 1950, 2500, 'New', 'photo-1643509877015-c90830bb8519'],
      ['Woven Wall Plate Set (5 pcs)', 'Wall Decor', '🌿', 2490, 2990, 'New', 'photo-1616399964396-b0eb8e2981af', 'x'],
      ['Round Jute Rug', 'Rugs & Mats', '🟤', 4500, 5400, 'New', 'photo-1762758889413-64d717f81b0d', 'x'],
      ['Handmade Wicker Baskets', 'Baskets & Trays', '🧺', 890, 1150, 'New', 'photo-1601330862030-1e08c703ac04', 'x'],
      ['Rattan Hanging Lamp', 'Lighting', '💡', 1490, 1850, '', 'photo-1794185704264-1c156b7a0c49', 'x'],
      ['Braided Cotton & Jute Mat', 'Rugs & Mats', '🟤', 1950, 2400, '', 'photo-1766405831946-2b7f1653ed8f', 'x'],
      ['Round Woven Basket', 'Baskets & Trays', '🧺', 650, 850, '', 'photo-1626037235530-fe56de7d6459', 'x'],
      ['Brown Cane Basket', 'Baskets & Trays', '🧺', 750, 950, '', 'photo-1578678809626-a3741782f0b8', 'x'],
    ]);

  add('medicare',
    [['Baby Care', '🍼']],
    [
      ['Baby Diapers (Medium, 40)', 'Baby Care', '🍼', 1150, 1300, '', 'photo-1584839404042-8bc21d240e91'],
      ['Baby Diaper Pack (Large)', 'Baby Care', '🍼', 1290, 1450, '', 'photo-1695998575483-b215c8b2f619'],
      ['Baby Cotton Onesie', 'Baby Care', '👶', 450, 550, '', 'photo-1552511762-898bfd9fb837'],
    ]);
  mix('fashionhub', [
    ['Red & Gold Embroidered Three Piece', 'লাল-সোনালি এমব্রয়ডারি থ্রি পিস', 'সোনালি সুতার কাজ, দাওয়াতের জন্য', 'নতুন'],
    ['Bandhni Silk Saree', 'বাঁধনি সিল্ক শাড়ি', 'রঙিন বাঁধনি কাজ, ব্লাউজ পিস সহ', 'বেস্টসেলার'],
    ['Yellow Cotton Three Piece', 'হলুদ সুতি থ্রি পিস', 'নরম সুতি কাপড়, প্রতিদিন পরার জন্য'],
    ['Printed Jamdani Saree', 'প্রিন্টেড জামদানি শাড়ি', 'হালকা কাপড়, সুন্দর নকশা'],
    ['Pink Summer Three Piece', 'গোলাপি সামার থ্রি পিস', 'গরমে আরাম, হালকা রং'],
    ['Beige Party Wear Three Piece', 'বেইজ পার্টি থ্রি পিস', 'দাওয়াত আর অনুষ্ঠানের জন্য'],
    ['Red Paisley Kurti', 'লাল পেইজলি কুর্তি', 'হালকা কাপড়, অফিস আর ঘোরাঘুরির জন্য'],
    ['Embroidered Velvet Abaya', 'এমব্রয়ডারি ভেলভেট আবায়া', 'ফ্রি সাইজ, ঢিলেঢালা আর আরামদায়ক'],
    ['Tan Cotton Panjabi', 'ট্যান সুতি পাঞ্জাবি', 'ঈদ আর জুমার জন্য'],
    ['Wayfarer Sunglasses', 'ওয়েফেয়ারার সানগ্লাস', 'UV400 লেন্স, রোদে চোখ ঠান্ডা'],
  ]);
  ['sotadari', 'shopshotoi', 'homenest', 'medicare'].forEach(function (k) { mix(k); });

  // 🔒 Dec 25 2026 (owner: "থ্রি পিসগুলো শুরুতে রাখো, বেশিরভাগ তো মেয়েরা দেখে"): FashionHub opens with three piece and saree
  // everywhere (categories, product list, big rows, the top picture); the other clothes follow in the order they had
  (function () {
    var s = S.fashionhub; if (!s || !s.__oldIdx) return;
    var top = ['Three Piece', 'Saree', 'Kurti & Tops', 'Borka & Abaya'], rank = function (k) { var i = top.indexOf(k); return i < 0 ? 9 : i; };
    var was = s.products, sorted = function (list, cat) { return list.map(function (x, i) { return [x, i]; }).sort(function (a, b) { return rank(cat(a[0])) - rank(cat(b[0])) || a[1] - b[1]; }).map(function (x) { return x[0]; }); };
    s.categories = sorted(s.categories, function (c) { return c[0]; });
    // three piece and saree take turns, so the first row of the shop shows both
    var kind = function (k) { return was.filter(function (p) { return p[1] === k; }); }, tp = kind('Three Piece'), sa = kind('Saree'), first = [];
    for (var i = 0; i < Math.max(tp.length, sa.length); i++) { if (tp[i]) first.push(tp[i]); if (sa[i]) first.push(sa[i]); }
    s.products = first.concat(sorted(was.filter(function (p) { return first.indexOf(p) < 0; }), function (p) { return p[1]; }));
    var to = function (j) { return s.products.indexOf(was[j]); };
    Object.keys(s.__oldIdx).forEach(function (k) { s.__oldIdx[k] = to(s.__oldIdx[k]); });
    s.__hlMore.forEach(function (m) { m[0] = to(m[0]); });
    s.__hlFirst = 8; // so many of the new big rows stand before the old ones (humanlook.js)
    s.__special = { p: s.products.indexOf(tp[0]), tag: 'মেয়েদের নতুন কালেকশন', title: 'থ্রি পিস ও শাড়ি', sticker: 'নতুন দাম' };
  })();
})();

/* 🔒 Dec 25 2026 12:43 (owner MD YOUSUF KHAN OK on Demo-shops-1…4): every kind of shop asks for ITS OWN details in Add Product
   (medicine: generic, strength, expiry — no size or colour). Read by the admin form (ProductForm.tsx) and by the product page.
   specs / more = text boxes [key, English, Bangla, example, '*' = important]; sw = yes / no switches; hide = boxes this shop does not need.
   Old keys are kept, so everything saved before still shows. A product of the all-products shop keeps its own kind in specs._kind. */
(function () {
  var K = window.ROSE_KINDS; if (!K) return;
  K.tour = { tabs: [['desc', 'Details', 'বিবরণ'], ['specs', 'Tour info', 'ট্যুরের তথ্য'], ['ship', 'Booking', 'বুকিং']], specs: [],
    ship: ['📅 Book before the seats are full', '💳 A part in advance keeps your seat', '📞 We call to confirm the place and time'],
    opt: { labels: ['Room sharing', 'Travel by', 'Persons'], sets: [['Room', ['4 persons', '3 persons', 'Couple']], ['Travel', ['Non-AC bus', 'AC bus', 'Train', 'Air']]],
      quick: { 'Room sharing': ['4 persons', '3 persons', 'Couple', 'Single'], 'Travel by': ['Non-AC bus', 'AC bus', 'Train', 'Air', 'Launch'], Persons: ['1 person', '2 persons', '5 persons', '10 persons'] } } };
  window.ROSE_KIND_OF.tour = 'tour';
  var B = 'Bangladesh', F = {
    food: ['Food Details', 'Available (pcs)', 'Delivery', [['type', 'Food type', 'খাবারের ধরন', 'Halal']], [['area', 'Delivery area', 'ডেলিভারি এলাকা', ''], ['hours', 'Order time', 'অর্ডারের সময়', '']], [['home', 'Home delivery', 'হোম ডেলিভারি'], ['pickup', 'Pickup from shop', 'দোকান থেকে নেওয়া যাবে']], ['weight', 'kg'], ['ingredients', 'ready']],
    fashion: ['Clothing Details', 'Stock quantity', 'Shipping & Return', [['work', 'Work / Design', 'কাজ / ডিজাইন', ''], ['pieces', 'What is in the set', 'সেটে যা আছে', '']], [], [['stitched', 'Stitched', 'সেলাই করা']], [], ['fabric']],
    grocery: ['Grocery Details', 'Stock quantity', 'Delivery & Return', [['brand', 'Brand', 'ব্র্যান্ড', ''], ['quality', 'Quality', 'মান', '']], [['deliver', 'Delivery time', 'ডেলিভারির সময়', '']], [['fresh', 'Fresh / cold item', 'তাজা / ঠান্ডা পণ্য'], ['organic', 'Organic', 'অর্গানিক']], ['kg'], ['weight', 'expiry']],
    market: ['Product Details', 'Stock quantity', 'Shipping & Return', [['material', 'Material', 'উপকরণ', ''], ['origin', 'Made in', 'তৈরি', '']], [], [['emi', 'EMI available', 'কিস্তি সুবিধা']], ['kg'], []],
    furniture: ['Furniture Details', 'Stock quantity', 'Delivery & Fitting', [['load', 'Max load', 'কত ওজন নেয়', ''], ['origin', 'Made in', 'তৈরি', B]], [['deliver', 'Delivery time', 'ডেলিভারির সময়', '3-7 days'], ['by', 'Delivery by', 'যেভাবে পৌঁছাবে', '']], [['order', 'Made to order', 'অর্ডারে তৈরি'], ['emi', 'EMI available', 'কিস্তি সুবিধা']], ['kg'], ['material', 'size']],
    pharmacy: ['Medicine Details', 'Stock (strips / pcs)', 'Safety & Delivery', [['use', 'Used for', 'যে কাজে লাগে', ''], ['expiry', 'Expiry date', 'মেয়াদ', 'On the pack'], ['batch', 'DAR / Batch no.', 'DAR / ব্যাচ নং', ''], ['storage', 'Storage', 'রাখার নিয়ম', 'Below 30°C, dry place']], [['warning', 'Warning', 'সতর্কতা', '']], [['fridge', 'Keep in fridge', 'ফ্রিজে রাখতে হবে']], ['kg'], ['generic', 'strength', 'form', 'company', 'expiry']],
    packaging: ['Print Details', 'Orders you can take', 'Design & Delivery', [], [['reprint', 'Reprint', 'আবার প্রিন্ট', '']], [['upload', 'Customer sends the design', 'কাস্টমার ডিজাইন দেবে'], ['proof', 'Free design proof', 'আগে ডিজাইন দেখানো হয়']], ['kg'], ['size', 'material', 'moq', 'time']],
    beauty: ['Beauty Details', 'Stock quantity', 'Shipping & Return', [['ingredients', 'Main ingredients', 'মূল উপাদান', ''], ['batch', 'Batch no.', 'ব্যাচ নং', '']], [], [['original', '100% original', '১০০% আসল'], ['patch', 'Test on skin first', 'আগে ত্বকে পরীক্ষা করুন']], ['kg'], ['brand', 'expiry']],
    electronics: ['Phone / Gadget Details', 'Stock quantity', 'Shipping & Return', [['display', 'Display', 'ডিসপ্লে', ''], ['camera', 'Camera', 'ক্যামেরা', '']], [], [['emi', 'EMI available', 'কিস্তি সুবিধা'], ['official', 'Official', 'অফিশিয়াল']], ['kg'], ['brand', 'model', 'warranty']],
    islamic: ['Item Details', 'Stock quantity', 'Shipping & Return', [['itemtype', 'Item type', 'পণ্যের ধরন', ''], ['scent', 'Scent (attar)', 'সুগন্ধ (আতর)', ''], ['lasts', 'Lasts', 'কতক্ষণ থাকে', '']], [], [['noalcohol', 'Alcohol-free', 'অ্যালকোহলমুক্ত'], ['gift', 'Gift wrapping', 'গিফট প্যাক']], ['kg'], ['itemtype']],
    books: ['Book Details', 'Stock quantity', 'Shipping & Return', [['edition', 'Edition', 'সংস্করণ', ''], ['isbn', 'ISBN', 'আইএসবিএন', ''], ['class', 'Class / Age', 'শ্রেণি / বয়স', ''], ['set', 'Books in the set', 'সেটে কয়টা বই', '']], [], [['preorder', 'Pre-order', 'প্রি-অর্ডার']], ['kg'], ['author', 'publisher', 'language']],
    cake: ['Cake Details', 'Available cakes', 'Delivery', [['contains', 'Contains (allergy)', 'যা আছে (অ্যালার্জি)', 'Milk, egg, wheat'], ['shape', 'Shape', 'আকার', ''], ['keep', 'How to keep', 'রাখার নিয়ম', 'In the fridge, 2 days']], [['area', 'Delivery area', 'ডেলিভারি এলাকা', ''], ['before', 'Order before', 'যত আগে অর্ডার', '']], [['eggless', 'Egg-free possible', 'ডিম ছাড়া সম্ভব']], ['weight', 'kg', 'return'], ['flavour', 'ready']],
    accessories: ['Watch / Accessory Details', 'Stock quantity', 'Shipping & Return', [['for', 'For', 'যার জন্য', ''], ['dial', 'Dial size', 'ডায়ালের মাপ', ''], ['movement', 'Movement', 'মুভমেন্ট', '']], [], [['giftbox', 'Gift box', 'গিফট বক্স']], ['kg'], ['brand', 'material']],
    computer: ['Computer Part Details', 'Stock quantity', 'Shipping & Return', [['cores', 'Cores / Capacity', 'কোর / ধারণক্ষমতা', ''], ['power', 'Power (watt)', 'পাওয়ার (ওয়াট)', '']], [], [['emi', 'EMI available', 'কিস্তি সুবিধা'], ['assembly', 'Free PC assembly', 'ফ্রি পিসি সেটআপ']], ['kg'], ['brand', 'model', 'socket', 'warranty']],
    industrial: ['Machine Part Details', 'Stock quantity', 'Setup & Delivery', [['part', 'Part / Model no.', 'পার্ট / মডেল নং', ''], ['output', 'Output', 'আউটপুট', '']], [['lead', 'Lead time', 'কত দিনে পাবেন', '']], [['setup', 'Engineer setup', 'ইঞ্জিনিয়ার সেটআপ'], ['manual', 'Manual (PDF)', 'ম্যানুয়াল (PDF)']], ['kg'], ['brand', 'part', 'rating', 'voltage']],
    tour: ['Tour Details', 'Seats left', 'Booking Rules', [['duration', 'Duration', 'কত দিন', 'As in the name'], ['start', 'Start date', 'শুরুর তারিখ', ''], ['from', 'Start from', 'যেখান থেকে শুরু', 'Dhaka'], ['hotel', 'Hotel', 'হোটেল', ''], ['meals', 'Meals', 'খাবার', ''], ['included', 'Included', 'যা যা থাকছে', 'Travel, hotel, guide'], ['notin', 'Not included', 'যা থাকছে না', 'Personal cost'], ['group', 'Group size', 'কত জনের গ্রুপ', '']], [['advance', 'Advance to book', 'বুকিংয়ে অগ্রিম', ''], ['cancel', 'Cancel rule', 'বাতিলের নিয়ম', '']], [['child', 'Child price', 'শিশুর আলাদা দাম']], ['weight', 'kg', 'return'], ['duration', 'start', 'from', 'included']],
  };
  Object.keys(F).forEach(function (k) {
    var x = K[k], f = F[k]; if (!x) return;
    var have = x.specs.map(function (s) { return s[0]; });
    x.specs = x.specs.concat(f[3].filter(function (s) { return have.indexOf(s[0]) < 0; })).map(function (s) { return [s[0], s[1], s[2], s[3], f[7].indexOf(s[0]) >= 0 ? '*' : '']; });
    x.form = { details: f[0], stock: f[1], ship: f[2], more: f[4], sw: f[5], hide: f[6] };
  });
  // the all-products shop: tap what you add, the boxes change by themselves
  window.ROSE_TYPES = [['🎧', 'Electronics', 'electronics'], ['👗', 'Clothing', 'fashion'], ['💄', 'Beauty', 'beauty'], ['🥔', 'Grocery', 'grocery'], ['💊', 'Medicine', 'pharmacy'], ['🛋️', 'Furniture', 'furniture'], ['⌚', 'Watch', 'accessories'], ['📕', 'Books', 'books'],
    ['🍔', 'Food', 'food'], ['🎂', 'Cake', 'cake'], ['🕌', 'Islamic', 'islamic'], ['🖥️', 'Computer', 'computer'], ['⚡', 'Machine', 'industrial'], ['🏷️', 'Printing', 'packaging'], ['✈️', 'Tour', 'tour'], ['📦', 'Other', 'market']];
  /** all boxes of a kind that show on the product page: [key, English, Bangla, example] */
  window.ROSE_ALL_SPECS = function (x) { return x.form ? x.specs.concat(x.form.more, x.form.sw.map(function (s) { return [s[0], s[1], s[2], '']; })) : x.specs; };
})();

/* 🔒 Dec 25 2026 14:22 + 14:29 (owner MD YOUSUF KHAN: "আমাদের ওয়েবসাইটগুলো যেন আর অতিরিক্ত না বাড়াইতে হয়"): every shop design takes more kinds of
   products, so no new design is needed for each business. Each new kind has its own boxes in Add Product and on the product page;
   ROSE_KIND_TYPES says which kinds a shop offers ("What are you adding?"). Saved as specs._kind; a product without it stays as before.
   The team's list of what fits where: supabase/functions/_shared/shopRange.ts and src/lib/agentBrains/shopRange.ts (keep the same). */
(function () {
  var K = window.ROSE_KINDS; if (!K) return;
  var S = { size: ['size', 'Size', 'মাপ', ''], col: ['colour', 'Colour', 'রং', ''], mat: ['material', 'Material', 'উপকরণ', ''], brand: ['brand', 'Brand', 'ব্র্যান্ড', ''], war: ['warranty', 'Warranty', 'ওয়ারেন্টি', ''], org: ['origin', 'Made in', 'তৈরি', 'Bangladesh'], care: ['care', 'Care', 'যত্ন', ''], model: ['model', 'Model', 'মডেল', ''] };
  var SHIP = ['🚚 1-3 days in Dhaka, 3-5 days outside', '💵 Cash on delivery', '👀 Check the parcel before you pay'];
  var ORDER = ['order', 'Made to order', 'অর্ডারে তৈরি'], WHOLE = ['wholesale', 'Wholesale available', 'পাইকারি দেওয়া হয়'], ORIG = ['original', '100% original', '১০০% আসল'];
  // key: [title, important boxes, other boxes, switches, options { label: [values] }, delivery boxes]
  var N = {
    craft: ['Handmade Details', [['material', 'Material', 'উপকরণ', 'Jute, bamboo, cane'], ['size', 'Size', 'মাপ', '24 inch round'], ['pieces', 'Pieces in the set', 'সেটে কয়টা', '3 pcs']], [S.col, ['use', 'Used for', 'যেখানে ব্যবহার', 'Wall, floor, table'], S.care, S.org], [['handmade', 'Handmade', 'হাতে তৈরি'], ['hook', 'Hanging hook included', 'ঝোলানোর হুক আছে'], ORDER, WHOLE], { Size: ['12 inch', '18 inch', '24 inch', '36 inch', '3 ft', '4 ft', '5 ft', '6 ft'], Set: ['Single', 'Set of 2', 'Set of 3', 'Set of 6'], Colour: ['Natural', 'Brown', 'White', 'Black'] }, [['make', 'Making time', 'বানাতে সময়', '']]],
    hometex: ['Home Textile Details', [['fabric', 'Fabric', 'কাপড়', 'Cotton'], ['size', 'Size', 'মাপ', '7.5 × 8.5 ft'], ['pieces', 'What is in the set', 'সেটে যা আছে', '1 sheet, 2 pillow covers']], [S.col, S.care, S.org], [ORDER, WHOLE], { Size: ['Single', 'Double', 'King', '5 ft', '7 ft'], Colour: ['White', 'Blue', 'Grey', 'Maroon', 'Green'] }],
    kitchen: ['Kitchen & Appliance Details', [S.brand, ['capacity', 'Capacity', 'ধারণক্ষমতা', '1.8 L'], S.mat], [S.model, ['power', 'Power (watt)', 'পাওয়ার (ওয়াট)', ''], S.size, S.war, ['box', 'In the box', 'বক্সে যা আছে', '']], [ORIG, ['emi', 'EMI available', 'কিস্তি সুবিধা']], { Size: ['Small', 'Medium', 'Large'], Capacity: ['1 L', '1.8 L', '3 L', '5 L'], Colour: ['Black', 'White', 'Silver', 'Red'] }],
    plants: ['Plant & Seed Details', [['plant', 'Plant / seed name', 'গাছ / বীজের নাম', ''], ['size', 'Height / pack', 'উচ্চতা / প্যাক', '2 ft'], ['light', 'Light', 'আলো', 'Half shade']], [['water', 'Water', 'পানি', 'Once in 3 days'], ['season', 'Season', 'মৌসুম', ''], ['pot', 'Pot', 'টব', '']], [['withpot', 'Pot included', 'টবসহ'], ['organic', 'Organic', 'অর্গানিক'], WHOLE], { Size: ['Small', 'Medium', 'Large'], Pack: ['10 g', '50 g', '100 g', '1 pc', '5 pcs'] }],
    shoes: ['Shoe Details', [['material', 'Upper material', 'উপরের উপকরণ', 'Leather'], ['sole', 'Sole', 'সোল', 'Rubber'], ['for', 'For', 'যার জন্য', 'Men']], [S.brand, S.care, S.org], [ORIG, WHOLE], { Size: ['36', '37', '38', '39', '40', '41', '42', '43', '44'], 'Kids size': ['18', '20', '22', '24', '26', '28', '30', '32', '34'], Colour: ['Black', 'Brown', 'White', 'Red'] }],
    jewel: ['Bag & Jewellery Details', [['material', 'Material', 'উপকরণ', 'Gold plated'], ['pieces', 'What is in the set', 'সেটে যা আছে', '']], [S.size, S.brand, S.care, ['for', 'For', 'যার জন্য', '']], [['giftbox', 'Gift box', 'গিফট বক্স'], ORDER, WHOLE], { Size: ['Small', 'Medium', 'Large', '2.4', '2.6', '2.8'], Colour: ['Gold', 'Silver', 'Rose gold', 'Black', 'Brown'] }],
    baby: ['Baby & Toy Details', [['age', 'Age', 'বয়স', '1-3 years'], S.mat, S.brand], [S.size, ['pack', 'Pack', 'প্যাক', ''], ['battery', 'Battery', 'ব্যাটারি', ''], S.org], [['safe', 'Safe for babies', 'শিশুর জন্য নিরাপদ'], ORIG], { Size: ['Newborn', 'S', 'M', 'L', 'XL', '0-3M', '3-6M', '6-12M', '1-2Y'], Colour: ['Pink', 'Blue', 'Yellow'] }],
    pet: ['Pet Item Details', [['pet', 'For which pet', 'কোন প্রাণীর জন্য', 'Cat'], S.brand, ['weight', 'Weight / pack', 'ওজন / প্যাক', '1 kg']], [['age', 'Age', 'বয়স', ''], ['flavour', 'Flavour', 'স্বাদ', ''], ['expiry', 'Best before', 'মেয়াদ', 'On the pack']], [ORIG, WHOLE], { Pack: ['400 g', '1 kg', '3 kg', '5 kg'], Size: ['S', 'M', 'L'] }],
    hardware: ['Hardware & Electrical Details', [S.brand, ['size', 'Size / rating', 'মাপ / রেটিং', ''], S.mat], [S.model, ['voltage', 'Voltage', 'ভোল্টেজ', ''], S.war, S.org, ['unit', 'Sold by', 'যেভাবে বিক্রি', 'Piece']], [ORIG, ['fitting', 'Fitting available', 'ফিটিং করে দেওয়া হয়'], WHOLE], { Size: ['1/2 inch', '3/4 inch', '1 inch', '2 inch'], Watt: ['9 W', '12 W', '15 W', '20 W'], Pack: ['1 pc', '10 pcs', '1 box'] }],
    auto: ['Car & Bike Item Details', [['fits', 'Fits which car / bike', 'কোন গাড়ি / বাইকে লাগে', ''], S.brand, ['part', 'Part no.', 'পার্ট নং', '']], [S.mat, S.size, S.war, S.org], [ORIG, ['fitting', 'Fitting available', 'ফিটিং করে দেওয়া হয়']], { Size: ['S', 'M', 'L', 'XL'], Colour: ['Black', 'Red', 'Blue'], Pack: ['1 pc', '1 pair', '1 L'] }],
    stationery: ['Stationery Details', [S.brand, ['pack', 'Pack', 'প্যাক', '12 pcs'], S.size], [['pages', 'Pages', 'পাতা', ''], S.col, ['class', 'Class / Age', 'শ্রেণি / বয়স', '']], [WHOLE], { Pack: ['1 pc', '6 pcs', '12 pcs', '1 box'], Colour: ['Blue', 'Black', 'Red'], Size: ['A5', 'A4', 'A3'] }],
    gift: ['Gift & Flower Details', [['inside', 'What is inside', 'ভেতরে যা আছে', ''], ['occasion', 'For which day', 'যে উপলক্ষে', 'Birthday'], S.size], [S.col, ['fresh', 'Stays fresh', 'কতদিন তাজা থাকে', '']], [['note', 'Card with your words', 'আপনার লেখা কার্ড'], ['name', 'Name can be printed', 'নাম লেখা যায়'], ORDER], { Size: ['Small', 'Medium', 'Large'], Colour: ['Red', 'White', 'Pink', 'Mixed'] }, [['before', 'Order before', 'যত আগে অর্ডার', '']]],
    sports: ['Sports & Fitness Details', [['sport', 'Sport', 'কোন খেলা', 'Cricket'], S.brand, S.size], [S.mat, ['weight', 'Weight', 'ওজন', ''], S.war], [ORIG, WHOLE], { Size: ['S', 'M', 'L', 'XL', '5', '6'], Weight: ['2 kg', '5 kg', '10 kg'], Colour: ['Black', 'Red', 'Blue'] }],
    service: ['Service Details', [['what', 'What you do', 'কী কাজ', ''], ['time', 'Time needed', 'সময় লাগে', ''], ['area', 'Area', 'এলাকা', 'Dhaka']], [['need', 'Customer gives', 'কাস্টমার যা দেবে', ''], ['included', 'Included', 'যা যা থাকছে', ''], ['advance', 'Advance', 'অগ্রিম', '']], [['home', 'Service at home', 'বাসায় গিয়ে সেবা'], ['urgent', 'Urgent service', 'জরুরি সেবা']], { Package: ['Basic', 'Standard', 'Premium'] }],
  };
  Object.keys(N).forEach(function (k) {
    var n = N[k], q = n[4], sv = k === 'service', star = function (x) { return x.slice(0, 4).concat('*'); }, plain = function (x) { return x.slice(0, 4).concat(''); };
    K[k] = { tabs: [['desc', 'Details', 'বিবরণ'], ['specs', 'Info', 'তথ্য'], ['ship', sv ? 'Booking' : 'Delivery', sv ? 'বুকিং' : 'ডেলিভারি']], specs: n[1].map(star).concat(n[2].map(plain)), ship: sv ? ['📞 We call to fix the time', '💳 Pay as the shop says'] : SHIP,
      form: { details: n[0], stock: sv ? 'Bookings you can take' : 'Stock quantity', ship: sv ? 'Booking' : 'Delivery & Return', more: n[5] || [], sw: n[3], hide: sv ? ['weight', 'kg', 'return'] : ['kg'] },
      opt: { labels: Object.keys(q), sets: Object.keys(q).slice(0, 3).map(function (l) { return [l, q[l].slice(0, 6)]; }), quick: q } };
  });
  var T = { furniture: ['🛋️', 'Furniture'], craft: ['🧺', 'Handmade'], hometex: ['🛏️', 'Bed & Curtain'], kitchen: ['🍳', 'Kitchen & Appliance'], plants: ['🪴', 'Plants & Seeds'], fashion: ['👗', 'Clothing'], shoes: ['👟', 'Shoes'], jewel: ['👜', 'Bags & Jewellery'], baby: ['🧸', 'Baby & Toys'], pet: ['🐱', 'Pet items'], hardware: ['🔧', 'Hardware & Electric'], auto: ['🏍️', 'Car & Bike'], stationery: ['✏️', 'Stationery'], gift: ['💐', 'Gift & Flowers'], sports: ['🏏', 'Sports'], service: ['🤝', 'Service'],
    food: ['🍔', 'Food'], cake: ['🎂', 'Cake & Sweets'], grocery: ['🥔', 'Grocery'], pharmacy: ['💊', 'Medicine'], beauty: ['💄', 'Beauty'], electronics: ['📱', 'Phone & Gadget'], computer: ['🖥️', 'Computer'], accessories: ['⌚', 'Watch & Glasses'], islamic: ['🕌', 'Islamic'], books: ['📕', 'Books'], packaging: ['🏷️', 'Printing'], industrial: ['⚡', 'Machine'], tour: ['✈️', 'Tour'] };
  var R = { // the shop's own kind first
    fashion: 'fashion shoes jewel baby hometex accessories', food: 'food cake grocery', grocery: 'grocery baby pet plants kitchen beauty', furniture: 'furniture craft hometex kitchen plants hardware', pharmacy: 'pharmacy baby beauty pet', packaging: 'packaging stationery craft gift service',
    beauty: 'beauty jewel baby', electronics: 'electronics kitchen computer accessories service', islamic: 'islamic fashion books craft', books: 'books stationery baby', cake: 'cake gift food craft', accessories: 'accessories jewel shoes beauty', computer: 'computer electronics service', industrial: 'industrial hardware auto service', tour: 'tour service' };
  window.ROSE_KIND_TYPES = {};
  Object.keys(R).forEach(function (k) { window.ROSE_KIND_TYPES[k] = R[k].split(' ').map(function (x) { return [T[x][0], T[x][1], x]; }); });
  if (window.ROSE_TYPES) { var l = window.ROSE_TYPES, last = l.pop(); Object.keys(N).forEach(function (x) { l.push([T[x][0], T[x][1], x]); }); l.push(last); }

  // the furniture demo's handmade pieces: their own details, sizes and weight (not wood types)
  var d = function (material, size, pieces, colour, use, label, opts, kg) { return { specs: { _kind: 'craft', material: material, size: size, pieces: pieces, colour: colour, use: use, care: 'Wipe with a dry cloth', origin: 'Bangladesh', handmade: 'Yes' }, label: label, opts: opts, kg: kg }; };
  window.ROSE_CRAFT_DEMO = {
    'Woven Wall Plate Set (5 pcs)': d('Palm leaf, jute', '10 to 16 inch', '5 pcs', 'Natural & brown', 'Wall', 'Set', ['Set of 5', 'Set of 3'], 1),
    'Round Jute Rug': d('Jute', '4 ft round', '1 pc', 'Natural & white', 'Living room floor', 'Size', ['3 ft', '4 ft', '5 ft'], 3),
    'Handmade Wicker Baskets': d('Cane, bamboo', '10 to 14 inch', '1 pc', 'Brown', 'Table, storage', 'Size', ['Small', 'Medium', 'Large'], 0.8),
    'Rattan Hanging Lamp': d('Rattan', '14 inch wide', '1 pc', 'Natural', 'Dining, balcony', 'Size', ['12 inch', '14 inch', '18 inch'], 1),
    'Braided Cotton & Jute Mat': d('Cotton, jute', '2 × 3 ft', '1 pc', 'Many colours', 'Door, kitchen', 'Size', ['2 × 3 ft', '3 × 5 ft'], 1.5),
    'Round Woven Basket': d('Seagrass', '12 inch round', '1 pc', 'Grey', 'Clothes, toys', 'Size', ['Small', 'Large'], 0.6),
    'Brown Cane Basket': d('Cane', '14 inch', '1 pc', 'Brown', 'Fruit, table', 'Size', ['Small', 'Large'], 0.7),
  };
})();

/* 🔒 Dec 25 2026 14:50 (owner: "বাকি কাজগুলো কমপ্লিট"): sample products for the new kinds, so each demo shows what else it can sell. DEMO shops only:
   'x' at the end of a row or category = never copied into a new real shop. New ones stand between the old ones (every 4th place, after the first
   8); humanlook.js follows through __oldIdx. Photos: Unsplash (free under the Unsplash License), products only, no people. */
(function () {
  var S = window.ROSE_STORES || {}, M = window.ROSE_CRAFT_DEMO = window.ROSE_CRAFT_DEMO || {};
  var U = { hoop: 'photo-1617038220319-276d3cfab638', blue: 'photo-1535632066927-ab7c9ab60908', ring: 'photo-1608508644127-ba99d7732fee', dia: 'photo-1777999745582-781ebbd8c7b9', brown: 'photo-1598532163257-ae3c6b2524b6', red: 'photo-1584917865442-de89df76afd3', grey: 'photo-1605733513597-a8f8341084e6', sling: 'photo-1600857062241-98e5dba7f214', white: 'photo-1564019472231-4586c552dc27', neat: 'photo-1762199904138-d163fe89540a',
    blend: 'photo-1570222094114-d054a817e56b', toast: 'photo-1618506408870-64d8bec48248', pans: 'photo-1556910096-6f5e72db6803', tools: 'photo-1540103711724-ebf833bde8d1', drill: 'photo-1606676539940-12768ce0e762', helm1: 'photo-1494030575520-dd03dd6aeb04', helm2: 'photo-1627530980937-b8721b91506a', blocks: 'photo-1575364289437-fb1479d52732', learn: 'photo-1545558014-8692077e9b5c', soft: 'photo-1717163232374-9e0ed3d4fb06',
    kb1: 'photo-1511467687858-23d96c32e4ae', kb2: 'photo-1635987391914-cb84b567e68f', kbw: 'photo-1768839719877-c280c9a3633f', mouse: 'photo-1615663245857-ac93bb7c39e7', plant: 'photo-1618220179428-22790b461013', note: 'photo-1787640619073-3dcb10c316c4', pens: 'photo-1654931800100-2ecf6eee7c64', panj: 'photo-1776838103951-993ff1ffc916', perf: 'photo-1784183972601-17a1b00ea05e', shoe: 'photo-1560769629-975ec94e6a86', loaf: 'photo-1616406432452-07bc5938759d', lace: 'photo-1625357165350-bdbcb6d7d524', slide: 'photo-1793993534085-5d1ecbf1647a', thong: 'photo-1585120824848-8a5cd41493d2', kslip: 'photo-1764155161021-bab07b550c01', kred: 'photo-1783524810691-06673a415621', kgreen: 'photo-1678192568478-9488ee55def6', skin: 'photo-1598440947619-2c35fc9aa908', cream: 'photo-1585945037805-5fd82c2e60b1', cake: 'photo-1606983340126-99ab4feaa64a', cup: 'photo-1486427944299-d1955d23e34d', rug: 'photo-1762758889413-64d717f81b0d', bask: 'photo-1601330862030-1e08c703ac04', diap: 'photo-1584839404042-8bc21d240e91' };
  // [name, category, emoji, price, old price, picture, kind, details, option label, options, kg]
  var bagO = ['Colour', ['Brown', 'Black']], setO = ['Size', ['Double', 'King']];
  var N = {
    fashionhub: [['Brown Woven Handbag', 'Bags', '👜', 1850, 2400, 'brown', 'jewel', { material: 'PU leather', pieces: '1 bag, long strap' }, bagO, 0.7], ['Gold Twisted Hoop Earrings', 'Jewellery', '💍', 450, 600, 'hoop', 'jewel', { material: 'Gold plated', pieces: '1 pair' }, null, 0.05], ['White Cotton Bed Sheet Set', 'Bed Sheets', '🛏️', 1450, 1850, 'white', 'hometex', { fabric: 'Cotton', size: '7.5 × 8.5 ft', pieces: '1 sheet, 2 pillow covers' }, setO, 1.5],
      ['Red Party Handbag', 'Bags', '👜', 2150, 2700, 'red', 'jewel', { material: 'PU leather', pieces: '1 bag' }, null, 0.7], ['Blue Stone Earrings', 'Jewellery', '💍', 550, 750, 'blue', 'jewel', { material: 'Silver plated, stone', pieces: '1 pair' }, null, 0.05],
      // men's and kids' shoes: owner, Dec 26 2026 17:26
      ['Men Brown Leather Loafers', 'Shoes', '👞', 2450, 3100, 'loaf', 'shoes', { material: 'Leather', sole: 'Rubber', for: 'Men' }, ['Size', ['39', '40', '41', '42', '43', '44']], 0.9],
      ['Kids Blue Slip-on Shoes', 'Shoes', '👟', 750, 950, 'kslip', 'shoes', { material: 'Knit cloth', sole: 'Rubber', for: 'Kids' }, ['Size', ['24', '26', '28', '30', '32']], 0.4],
      ['Men Black Slide Sandals', 'Shoes', '🩴', 950, 1250, 'slide', 'shoes', { material: 'PU leather', sole: 'Rubber', for: 'Men' }, ['Size', ['39', '40', '41', '42', '43', '44']], 0.6],
      ['Kids Red Canvas Sneakers', 'Shoes', '👟', 850, 1100, 'kred', 'shoes', { material: 'Canvas', sole: 'Rubber', for: 'Kids' }, ['Size', ['24', '26', '28', '30', '32']], 0.4],
      ['Men Brown Lace-up Shoes', 'Shoes', '👞', 2650, 3300, 'lace', 'shoes', { material: 'Leather', sole: 'Rubber', for: 'Men' }, ['Size', ['39', '40', '41', '42', '43', '44']], 1],
      ['Baby Green Strap Shoes', 'Shoes', '👟', 650, 850, 'kgreen', 'shoes', { material: 'Cloth', sole: 'Soft rubber', for: 'Baby' }, ['Size', ['18', '19', '20', '21', '22']], 0.3],
      ['Men Two-strap Leather Sandals', 'Shoes', '🩴', 1250, 1600, 'thong', 'shoes', { material: 'Leather', sole: 'Rubber', for: 'Men' }, ['Size', ['39', '40', '41', '42', '43', '44']], 0.6]],
    foodbazaar: [['Chocolate Cake (1 lb)', 'Cakes', '🎂', 650, 750, 'cake', 'cake', {}, ['Weight', ['1 lb', '2 lb']], 0.6], ['Cupcakes (6 pcs)', 'Cakes', '🧁', 480, 550, 'cup', 'cake', {}, null, 0.5]],
    sotadari: [['Indoor Plant with Pot', 'Plants', '🪴', 450, 600, 'plant', 'plants', { plant: 'Indoor plant', size: '1.5 ft', light: 'Half shade', withpot: 'Yes' }, null, 2], ['Baby Diaper (40 pcs)', 'Baby Care', '🍼', 1150, 1300, 'diap', 'baby', { age: '6-11 kg', pack: '40 pcs' }, ['Size', ['M', 'L', 'XL']], 1.5], ['Kitchen Cookware Set', 'Kitchen', '🍳', 3200, 3900, 'pans', 'kitchen', { material: 'Steel' }, null, 1.2]],
    shopshotoi: [['Red Ladies Handbag', 'Bags', '👜', 1950, 2500, 'red', 'jewel', { material: 'PU leather', pieces: '1 bag' }, null, 0.7], ['Wooden Building Blocks', 'Toys', '🧸', 850, 1100, 'blocks', 'baby', { age: '2-5 years', material: 'Wood' }, null, 1], ['Home Tools Set', 'Tools', '🔧', 3900, 4600, 'tools', 'hardware', { size: 'Mixed', material: 'Steel' }, null, 2.5], ['Pink Off-road Bike Helmet', 'Bike', '🏍️', 2800, 3400, 'helm1', 'auto', { fits: 'All bikes', material: 'ABS' }, ['Size', ['M', 'L', 'XL']], 1.6], ['Handmade Jute Rug', 'Handmade', '🧺', 4500, 5400, 'rug', 'craft', { material: 'Jute', size: '4 ft round', pieces: '1 pc', handmade: 'Yes' }, ['Size', ['3 ft', '4 ft', '5 ft']], 3], ['Cane Storage Basket', 'Handmade', '🧺', 890, 1150, 'bask', 'craft', { material: 'Cane', size: '12 inch', pieces: '1 pc', handmade: 'Yes' }, null, 0.8]],
    homenest: [['White Bed Sheet & Pillow Set', 'Bed Sheets', '🛏️', 1650, 2100, 'neat', 'hometex', { fabric: 'Cotton', size: '7.5 × 8.5 ft', pieces: '1 sheet, 2 pillow covers' }, setO, 1.5], ['Electric Coffee Grinder', 'Kitchen', '🍳', 2450, 2990, 'blend', 'kitchen', { capacity: '250 g', power: '150 W', warranty: '6 months' }, null, 3], ['Home Tools Set', 'Tools', '🔧', 3900, 4600, 'tools', 'hardware', { size: 'Mixed', material: 'Steel' }, null, 2.5], ['Cookware for Kitchen Shelf', 'Kitchen', '🍳', 3200, 3900, 'pans', 'kitchen', { material: 'Steel' }, null, 1.2]],
    medicare: [['Skincare Set', 'Beauty', '💄', 1650, 1990, 'skin', 'beauty', {}, null, 0.4], ['Moisturizing Cream 50 g', 'Beauty', '💄', 450, 550, 'cream', 'beauty', {}, null, 0.1]],
    printpack: [['Grid Notebooks (3 pcs)', 'Stationery', '✏️', 390, 480, 'note', 'stationery', { pack: '3 pcs', size: 'A5', pages: '96' }, null, 0.6], ['Gel Pen Set (10 pcs)', 'Stationery', '✏️', 250, 320, 'pens', 'stationery', { pack: '10 pcs' }, null, 0.15]],
    glowbeauty: [['Gold Hoop Earrings with Stones', 'Jewellery', '💍', 650, 850, 'dia', 'jewel', { material: 'Gold plated, stone', pieces: '1 pair' }, null, 0.05], ['Small Gold Hoop Earrings', 'Jewellery', '💍', 490, 650, 'ring', 'jewel', { material: 'Gold plated', pieces: '1 pair' }, null, 0.05]],
    gadgetzone: [['Coffee Grinder', 'Home Appliances', '🏠', 2450, 2990, 'blend', 'kitchen', { capacity: '250 g', power: '150 W', warranty: '6 months' }, null, 3], ['White Keyboard & Mouse', 'Computer Items', '🖥️', 1450, 1800, 'kbw', 'computer', {}, null, 0.8], ['Bread Toaster', 'Home Appliances', '🏠', 1950, 2400, 'toast', 'kitchen', { capacity: '2 slices', material: 'Steel', power: '750 W' }, null, 1.5], ['Wireless Mouse Black', 'Computer Items', '🖥️', 550, 750, 'mouse', 'computer', {}, null, 0.1]],
    noorislamic: [['Cotton Panjabi for Men', 'Panjabi', '👔', 1650, 2100, 'panj', 'fashion', {}, ['Size', ['40', '42', '44', '46']], 0.4]],
    boighor: [['Wooden Blocks for Kids', 'Toys', '🧸', 850, 1100, 'blocks', 'baby', { age: '2-5 years', material: 'Wood' }, null, 1], ['Learning Toys Set', 'Toys', '🧸', 950, 1250, 'learn', 'baby', { age: '3-6 years' }, null, 0.8], ['Brown Soft Toys', 'Toys', '🧸', 650, 850, 'soft', 'baby', { age: '1+ years', material: 'Soft cloth' }, null, 0.5]],
    cakehouse: [['Handmade Gift Basket', 'Handmade', '🧺', 890, 1150, 'bask', 'craft', { material: 'Cane', size: '12 inch', pieces: '1 pc', handmade: 'Yes' }, null, 0.8]],
    dapperclub: [['Grey Leather Satchel', 'Bags', '👜', 2650, 3300, 'grey', 'jewel', { material: 'Leather', pieces: '1 bag' }, null, 0.9], ['Men Perfume 100 ml', 'Perfume', '🧴', 1450, 1800, 'perf', 'beauty', {}, null, 0.3], ['Brown Sling Bag', 'Bags', '👜', 1550, 1950, 'sling', 'jewel', { material: 'Leather', pieces: '1 bag, strap' }, null, 0.5], ['Running Sneakers for Men', 'Shoes', '👟', 1950, 2600, 'shoe', 'shoes', { material: 'Mesh', sole: 'Rubber', for: 'Men' }, ['Size', ['40', '41', '42', '43', '44']], 0.8]],
    bytebuild: [['Slim White Keyboard', 'Keyboard & Mouse', '⌨️', 1250, 1600, 'kb1', 'computer', {}, null, 0.8], ['Black & White Mechanical Keyboard', 'Keyboard & Mouse', '⌨️', 2450, 2990, 'kb2', 'computer', {}, null, 0.9], ['Wireless Mouse', 'Keyboard & Mouse', '🖱️', 550, 750, 'mouse', 'computer', {}, null, 0.1]],
    powertech: [['Cordless Drill & Hammer', 'Tools', '🔧', 4900, 5800, 'drill', 'hardware', { size: '12 V', material: 'Steel' }, null, 2.5], ['Pink Off-road Helmet', 'Bike & Car', '🏍️', 2800, 3400, 'helm1', 'auto', { fits: 'All bikes', material: 'ABS' }, ['Size', ['M', 'L', 'XL']], 1.6], ['Home Tools Set', 'Tools', '🔧', 3900, 4600, 'tools', 'hardware', { size: 'Mixed', material: 'Steel' }, null, 2.5], ['White Full Face Helmet', 'Bike & Car', '🏍️', 2600, 3100, 'helm2', 'auto', { fits: 'All bikes', material: 'ABS' }, ['Size', ['M', 'L', 'XL']], 1.6]],
  };
  Object.keys(N).forEach(function (k) {
    var s = S[k]; if (!s || !s.products) return;
    var was = s.products, out = [], q = N[k].slice(), to = {};
    q.forEach(function (n) { if (!s.categories.some(function (c) { return c[0] === n[1]; })) s.categories.push([n[1], n[2], '', '', 'x']); M[n[0]] = { specs: Object.assign({ _kind: n[6] }, n[7]), label: n[8] ? n[8][0] : 'Pack', opts: n[8] ? n[8][1] : ['1 pc'], kg: n[9] }; });
    was.forEach(function (p, i) { to[i] = out.length; out.push(p); if (i >= 7 && (i - 7) % 3 === 0 && q.length) { var n = q.shift(); out.push([n[0], n[1], n[2], n[3], n[4], '', U[n[5]], 'x']); } });
    q.forEach(function (n) { out.push([n[0], n[1], n[2], n[3], n[4], '', U[n[5]], 'x']); });
    s.products = out;
    var o = s.__oldIdx, r = {}; if (o) Object.keys(o).forEach(function (j) { r[j] = to[o[j]]; }); else was.forEach(function (_, j) { r[j] = to[j]; });
    s.__oldIdx = r; (s.__hlMore || []).forEach(function (m) { m[0] = to[m[0]]; }); if (s.__special) s.__special.p = to[s.__special.p];
  });
  Object.assign(window.ROSE_CAT_BN = window.ROSE_CAT_BN || {}, { Bags: 'ব্যাগ', Jewellery: 'গহনা', 'Bed Sheets': 'বিছানার চাদর', Cakes: 'কেক', Plants: 'গাছ', Toys: 'খেলনা', Tools: 'টুলস', Bike: 'বাইক', Handmade: 'হাতে তৈরি', Stationery: 'স্টেশনারি', 'Home Appliances': 'ঘরের যন্ত্র', 'Computer Items': 'কম্পিউটার', Perfume: 'পারফিউম', 'Keyboard & Mouse': 'কিবোর্ড ও মাউস', 'Bike & Car': 'বাইক ও গাড়ি' });
})();

/* 🔒 Dec 26 2026 22:35 (owner MD YOUSUF KHAN: "আপাতত প্রয়োজন নেই … কাপ, পিরিচ, প্লেট, গ্লাস, জগ, কাচের জার, প্লাস্টিকের জার … নিত্যদিনে যে ব্যবহার করে, ঘর সাজানোর জন্য"):
   THALABATI — cups, plates, glasses, jars, plastic items, trays, clay items, showpieces, wall pictures and home decor (23:03) — takes Mobilebari's place in the list
   (owner, Dec 27 2026 00:14: Printghor stays).
   Photos: Unsplash (free under the Unsplash License), each looked at first. Own kind "homeware" with its own boxes in Add Product. */
(function () {
  var S = window.ROSE_STORES, K = window.ROSE_KINDS; if (!S || !K) return;
  var KEY = 'thalabati', D = window.ROSE_CRAFT_DEMO = window.ROSE_CRAFT_DEMO || {};
  // [name, category, emoji, price, old price, photo, 'x' = demo only, details, option label, options, kg]
  var R = [
    ['Floral Tea Cup & Saucer Set (6 pcs)', 'Cups & Mugs', '☕', 1250, 1550, '1560228022-f1a3298022e9', '', { material: 'Bone china', pieces: '6 cups, 6 saucers', capacity: '200 ml' }, 'Set', ['6 pcs', '12 pcs'], 2.2],
    ['White Dinner Plate 10 inch (6 pcs)', 'Plates & Bowls', '🍽️', 1450, 1800, '1571987530791-58e3e7744d99', '', { material: 'Ceramic', pieces: '6 plates', size: '10 inch' }, 'Set', ['6 pcs', '12 pcs'], 3.6],
    ['Ribbed Water Glass (6 pcs)', 'Glasses & Jugs', '🥛', 480, 620, '1784429611767-00e82ff939b0', '', { material: 'Glass', pieces: '6 glasses', capacity: '300 ml' }, 'Set', ['6 pcs', '12 pcs'], 1.8],
    ['Glass Jar with Wooden Lid (5 pcs)', 'Jars', '🫙', 1350, 1700, '1686820740642-5a1fcd0300a9', '', { material: 'Glass, wooden lid', pieces: '5 jars', capacity: '250 ml to 1.5 L' }, 'Set', ['3 pcs', '5 pcs'], 2.5],
    ['Colourful Plastic Storage Jar (3 pcs)', 'Plastic & Bottles', '🪣', 390, 500, '1576729388723-8699e1a2bb23', '', { material: 'Food-grade plastic', pieces: '3 jars with lids', capacity: '1.5 L' }, 'Size', ['1 L', '1.5 L', '3 L'], 0.7],
    ['Wooden Serving Tray', 'Trays & Spoons', '🍴', 750, 950, '1524084848619-1161d3c8501a', '', { material: 'Wood', pieces: '1 tray', size: '16 × 11 inch' }, 'Size', ['Medium', 'Large'], 1.1],
    ['Printed Bowl Set (4 pcs)', 'Plates & Bowls', '🥣', 690, 850, '1567763745030-bfe9c51bec27', '', { material: 'Ceramic', pieces: '4 bowls', size: '5 inch' }, 'Set', ['4 pcs', '6 pcs'], 1.4],
    ['Diamond Cut Glass Jug 1.5 L', 'Glasses & Jugs', '🫗', 650, 800, '1743187360373-513ac4a7266f', '', { material: 'Glass', pieces: '1 jug', capacity: '1.5 L' }, 'Size', ['1 L', '1.5 L'], 1.2],
    ['Black & White Wall Clock 12 inch', 'Home Decor', '🕰️', 850, 1100, '1563861826100-9cb868fdbe1c', '', { material: 'Plastic frame, glass front', pieces: '1 clock', size: '12 inch' }, 'Size', ['10 inch', '12 inch'], 0.9],
    ['Flower Print Tea Set with Teapot', 'Cups & Mugs', '🫖', 2450, 2950, '1551051828-9ef7b1303a05', '', { material: 'Bone china', pieces: '1 teapot, 6 cups, 6 saucers' }, 'Set', ['6 people', '4 people'], 3.2],
    ['Clay Water Pot (Kolosh)', 'Clay Items', '🏺', 650, 800, '1618722060945-b87f7326995b', '', { material: 'Burnt clay', pieces: '1 pot', size: '12 inch' }, 'Size', ['10 inch', '12 inch'], 2.8],
    ['Clay Plate 10 inch (2 pcs)', 'Clay Items', '🍽️', 480, 600, '1604491928425-86c35b1d1649', '', { material: 'Burnt clay', pieces: '2 plates', size: '10 inch' }, 'Set', ['2 pcs', '6 pcs'], 1.6],
    ['Flower Picture with Frame', 'Wall Pictures', '🖼️', 950, 1200, '1632258521940-b29d7d2ae9f5', '', { material: 'Paper print, wooden frame', pieces: '1 picture', size: '16 × 20 inch' }, 'Size', ['12 × 16 inch', '16 × 20 inch'], 1.3],
    ['Carved Wooden Elephant', 'Showpieces', '🐘', 1150, 1450, '1739281468485-dfb4231a004d', '', { material: 'Wood', pieces: '1 showpiece', size: '7 inch' }, 'Size', ['5 inch', '7 inch'], 0.7],
    ['Clay Jug with Handle', 'Clay Items', '🏺', 550, 690, '1719696260749-2e3e5a18ef6f', '', { material: 'Burnt clay', pieces: '1 jug', capacity: '1.5 L' }, 'Size', ['1 L', '1.5 L'], 1.5],
    ['Clay Dinner Set', 'Clay Items', '🍲', 2650, 3200, '1777613112814-0ffd5df34853', '', { material: 'Burnt clay', pieces: '6 plates, 4 bowls, 1 jug, 4 glasses' }, 'Set', ['4 people', '6 people'], 6],
    ['Wall Picture Set (4 pcs)', 'Wall Pictures', '🖼️', 1450, 1800, '1568842377941-63a9550044bf', '', { material: 'Paper print, black frame', pieces: '4 pictures', size: '10 × 12 inch' }, 'Set', ['2 pcs', '4 pcs'], 2],
    ['Decorated Blue Elephant', 'Showpieces', '🐘', 890, 1100, '1551754809-831e7bd2deed', '', { material: 'Resin, stone work', pieces: '1 showpiece', size: '5 inch' }, 'Size', ['4 inch', '5 inch'], 0.5],
    ['Cookie & Biscuit Glass Jar 2 L', 'Jars', '🫙', 520, 650, '1588856062859-561c223f0cdd', '', { material: 'Glass', pieces: '1 jar with lid', capacity: '2 L' }, 'Size', ['1 L', '2 L', '3 L'], 1.1],
    ['Water Bottle 500 ml', 'Plastic & Bottles', '🧴', 450, 590, '1625708458528-802ec79b1ed8', '', { material: 'Steel body, plastic cap', pieces: '1 bottle', capacity: '500 ml' }, 'Colour', ['Orange', 'Mint', 'Pink'], 0.35],
    ['Steel Spoon, Fork & Knife Set', 'Trays & Spoons', '🍴', 590, 750, '1607637508078-17fa89da51b6', '', { material: 'Stainless steel', pieces: '6 spoons, 6 forks, 6 knives' }, 'Set', ['18 pcs', '24 pcs'], 0.9],
    ['Wooden Bud Vase (2 pcs)', 'Home Decor', '🪴', 680, 850, '1584589167171-541ce45f1eea', '', { material: 'Wood', pieces: '2 vases (leaves not included)', size: '6 and 8 inch' }, 'Set', ['1 pc', '2 pcs'], 0.8],
    ['White Coffee Mug', 'Cups & Mugs', '☕', 220, 280, '1514228742587-6b1558fcca3d', '', { material: 'Ceramic', pieces: '1 mug', capacity: '330 ml' }, 'Set', ['1 pc', '6 pcs'], 0.4],
    ['Green Stoneware Plate (4 pcs)', 'Plates & Bowls', '🍽️', 1650, 1990, '1607449145639-59a3e16809ee', '', { material: 'Stoneware', pieces: '4 plates', size: '9 inch' }, 'Set', ['4 pcs', '6 pcs'], 2.6],
    ['Green Plastic Bucket 20 L', 'Plastic & Bottles', '🪣', 280, 350, '1571759025475-b96e5a998013', 'x', { material: 'Plastic', pieces: '1 bucket with handle', capacity: '20 L' }, 'Size', ['12 L', '16 L', '20 L'], 0.9],
    ['Clay Flower Vase Set (3 pcs)', 'Clay Items', '🏺', 780, 980, '1510828561531-05a3388f6d3d', 'x', { material: 'Clay', pieces: '3 vases', size: '6 to 10 inch' }, 'Set', ['1 pc', '3 pcs'], 2],
    ['Tall Clear Glass (6 pcs)', 'Glasses & Jugs', '🥛', 420, 540, '1643114451805-f14ea7bb0dfb', 'x', { material: 'Glass', pieces: '6 glasses', capacity: '350 ml' }, 'Set', ['6 pcs', '12 pcs'], 1.7],
    ['Yellow Wall Canvas', 'Wall Pictures', '🖼️', 1850, 2300, '1558882224-dda166733046', 'x', { material: 'Canvas', pieces: '1 picture', size: '30 × 30 inch' }, 'Size', ['24 inch', '30 inch'], 2],
    ['Clip-top Airtight Jar 1 L', 'Jars', '🫙', 320, 400, '1615174111664-cbe2de69ed9d', 'x', { material: 'Glass, steel clip', pieces: '1 jar', capacity: '1 L' }, 'Size', ['500 ml', '1 L', '2 L'], 0.8],
    ['Colourful Glass Rooster', 'Showpieces', '🐓', 690, 850, '1764774089008-e0f32cbe86d5', 'x', { material: 'Glass', pieces: '1 showpiece', size: '5 inch' }, 'Set', ['1 pc', '2 pcs'], 0.5],
    ['Blue & White Tea Set with Tray', 'Cups & Mugs', '🫖', 1890, 2300, '1721373489867-b95a7b3fe16c', 'x', { material: 'Porcelain', pieces: '1 teapot, 6 cups, 1 tray' }, 'Set', ['6 people'], 2.4],
    ['Clay Pot with Lid', 'Clay Items', '🍲', 520, 650, '1656414410160-c4ddd133dd0e', 'x', { material: 'Burnt clay', pieces: '1 pot, 1 lid', capacity: '2 L' }, 'Size', ['1 L', '2 L', '3 L'], 2],
    ['White Flower Vase', 'Home Decor', '💐', 590, 750, '1617111490936-07b47eafdcd4', 'x', { material: 'Ceramic', pieces: '1 vase with artificial flowers', size: '10 inch' }, 'Colour', ['White', 'Grey'], 1],
    ['Hand-painted Wall Plate Set (4 pcs)', 'Wall Pictures', '🖼️', 1650, 2050, '1694544067536-aed7a92b0354', 'x', { material: 'Ceramic', pieces: '4 plates for the wall', size: '8 inch' }, 'Set', ['1 pc', '4 pcs'], 1.8],
    ['Long Wooden Snack Tray (2 pcs)', 'Trays & Spoons', '🍴', 890, 1100, '1784901393087-988ae280ea4c', 'x', { material: 'Wood', pieces: '2 trays', size: '14 and 18 inch' }, 'Set', ['1 pc', '2 pcs'], 1.2],
    ['Copper Finish Elephant', 'Showpieces', '🐘', 990, 1250, '1774463932181-63ce7b524303', 'x', { material: 'Metal finish', pieces: '1 showpiece', size: '6 inch' }, 'Size', ['4 inch', '6 inch'], 0.8],
    ['Off-white Round Plate (6 pcs)', 'Plates & Bowls', '🍽️', 1250, 1500, '1591632288574-a387f820a1ca', 'x', { material: 'Ceramic', pieces: '6 plates', size: '8 inch' }, 'Set', ['6 pcs', '12 pcs'], 2.8],
    ['Clay Cup & Saucer', 'Clay Items', '☕', 220, 280, '1776975817012-c7a78c430e9e', 'x', { material: 'Burnt clay', pieces: '1 cup, 1 saucer', capacity: '180 ml' }, 'Set', ['1 pc', '6 pcs'], 0.5],
    ['Yellow Plastic Basket', 'Plastic & Bottles', '🧺', 340, 420, '1615206241300-a2b73604eee8', 'x', { material: 'Plastic', pieces: '1 basket', size: '18 × 12 inch' }, 'Size', ['Medium', 'Large'], 0.9],
    ['Clay Plant Pot Set (3 pcs)', 'Clay Items', '🪴', 590, 750, '1653340193326-a803d6d3e3d2', 'x', { material: 'Burnt clay', pieces: '3 pots (plants not included)', size: '4 to 8 inch' }, 'Set', ['3 pcs', '6 pcs'], 2.6],
    ['Spice Jar Set (4 pcs)', 'Jars', '🧂', 480, 600, '1612173515376-00e8f9a38e74', 'x', { material: 'Glass, steel lid', pieces: '4 jars', capacity: '120 ml' }, 'Set', ['4 pcs', '6 pcs'], 0.8],
    ['Gold Frame for Pictures', 'Wall Pictures', '🖼️', 1250, 1550, '1609811692040-35b06faddb8d', 'x', { material: 'Wood, gold colour', pieces: '1 frame', size: '12 × 16 inch' }, 'Size', ['12 × 16 inch', '16 × 20 inch'], 1.4],
    ['Green Glass Tumbler (6 pcs)', 'Glasses & Jugs', '🥛', 560, 700, '1780926207086-b9c9cc4af478', 'x', { material: 'Glass', pieces: '6 glasses', capacity: '280 ml' }, 'Set', ['6 pcs', '12 pcs'], 1.8],
    ['White Arch Showpiece', 'Showpieces', '🗿', 650, 820, '1633813122125-882b7cba1f7f', 'x', { material: 'Ceramic', pieces: '1 showpiece', size: '6 inch' }, 'Colour', ['White', 'Brown'], 0.6],
    ['Rose Cup & Saucer', 'Cups & Mugs', '☕', 350, 450, '1630543378528-10043e324452', 'x', { material: 'Bone china', pieces: '1 cup, 1 saucer', capacity: '200 ml' }, 'Set', ['1 pc', '6 pcs'], 0.5],
    ['Clay Cooking Pot', 'Clay Items', '🍲', 450, 560, '1697410154169-b2bbf83758e6', 'x', { material: 'Burnt clay', pieces: '1 pot', capacity: '3 L' }, 'Size', ['2 L', '3 L', '5 L'], 2.4],
    ['Glass Candle Holder', 'Home Decor', '🕯️', 420, 550, '1767692965523-094a310db890', 'x', { material: 'Glass', pieces: '1 holder', size: '4 inch' }, 'Set', ['1 pc', '2 pcs'], 0.4],
    ['Three Wise Animals Statue Set', 'Showpieces', '🐿️', 1350, 1690, '1774359629696-37ab82c96fc9', 'x', { material: 'Metal finish', pieces: '3 showpieces', size: '5 inch' }, 'Set', ['3 pcs'], 1.1],
    ['Black & Gold Cutlery Set', 'Trays & Spoons', '🍴', 990, 1250, '1658206805853-badb9282212a', 'x', { material: 'Stainless steel', pieces: '1 spoon, 1 fork, 1 knife' }, 'Set', ['1 person', '4 people'], 0.5],
    ['Clay Decor Pot Set (8 pcs)', 'Clay Items', '🏺', 1100, 1380, '1520408222757-6f9f95d87d5d', 'x', { material: 'Clay', pieces: '8 small pots', size: '3 to 8 inch' }, 'Set', ['4 pcs', '8 pcs'], 2],
    ['Glass Jar with Metal Lid 500 ml', 'Jars', '🫙', 190, 250, '1594813591867-02e797aa4581', 'x', { material: 'Glass, metal lid', pieces: '1 jar', capacity: '500 ml' }, 'Set', ['1 pc', '6 pcs'], 0.4],
    ['Hanging Glass Picture', 'Wall Pictures', '🖼️', 750, 950, '1656274904167-733006f526ea', 'x', { material: 'Glass, metal frame', pieces: '1 picture', size: '8 × 10 inch' }, 'Size', ['8 × 10 inch'], 0.6],
    ['Stackable Storage Crate', 'Plastic & Bottles', '🧺', 550, 690, '1679319024125-e0865dc37b28', 'x', { material: 'Plastic', pieces: '1 crate', size: '20 × 14 inch' }, 'Colour', ['Blue', 'Red', 'Yellow'], 1.3],
  ];
  var LOW = { '1618722060945-b87f7326995b': 0.57, '1719696260749-2e3e5a18ef6f': 0.54, '1656414410160-c4ddd133dd0e': 0.95, '1776975817012-c7a78c430e9e': 0.95 }; // tall photos with the thing at the bottom
  var shop = {
    name: 'Thalabati', nameBn: 'থালাবাটি', tagline: 'কাপ, প্লেট, মাটির জিনিস, শোপিস', logo: '🍽️', type: 'Kitchen & home items',
    color: '#0f766e', accent: '#fde68a', city: 'Dhaka',
    banners: [
      { title: 'Beautiful Cups & Plates for Your Home', badge: 'Up to 20% OFF', icon: '🍽️', bg: 'linear-gradient(120deg,#ecfdf5,#5eead4)', img: 'photo-1551051828-9ef7b1303a05' },
      { title: 'Clay Pots & Plates, the Village Way', badge: 'Made of clay', icon: '🏺', bg: 'linear-gradient(120deg,#ffedd5,#fb923c)', img: 'photo-1777613112814-0ffd5df34853' },
      { title: 'Jars That Keep Your Kitchen Tidy', badge: 'Set price', icon: '🫙', bg: 'linear-gradient(120deg,#fefce8,#fde68a)', img: 'photo-1686820740642-5a1fcd0300a9' },
    ],
    trust: ['📦 Safe packing for glass', '🔁 Broken on the way? We change it', '🚚 All Bangladesh delivery', '💵 Cash on delivery'],
    categories: [['Cups & Mugs', '☕'], ['Plates & Bowls', '🍽️'], ['Clay Items', '🏺'], ['Glasses & Jugs', '🥛'], ['Showpieces', '🐘'], ['Wall Pictures', '🖼️'], ['Jars', '🫙'], ['Plastic & Bottles', '🪣'], ['Trays & Spoons', '🍴'], ['Home Decor', '🕰️']],
    sectionTitle: 'For Every Day',
    products: R.map(function (r) { var p = [r[0], r[1], r[2], r[3], r[4], '', LOW[r[5]] ? 'https://images.unsplash.com/photo-' + r[5] + '?auto=format&fit=crop&crop=focalpoint&fp-y=' + LOW[r[5]] + '&q=70&w=800&h=800' : 'photo-' + r[5]]; if (r[6]) p.push('x'); return p; }),
    options: { label: 'Set', values: ['1 pc', '6 pcs', '12 pcs'] },
    note: 'Glass and ceramic items go in bubble wrap and a hard box. Please open the parcel in front of the delivery man; if anything is broken, tell us and we change it.',
  };
  R.forEach(function (r) { D[r[0]] = { specs: Object.assign({ _kind: 'homeware' }, r[7]), label: r[8], opts: r[9], kg: r[10] }; });

  S[KEY] = shop; // its place in the list: the block below (Dec 27 2026)

  // the kind of product: its boxes in Add Product and on the product page
  K.homeware = { tabs: [['desc', 'Details', 'বিবরণ'], ['specs', 'Info', 'তথ্য'], ['ship', 'Delivery', 'ডেলিভারি']],
    specs: [['material', 'Material', 'উপকরণ', 'Ceramic, glass, plastic', '*'], ['pieces', 'What is in the set', 'সেটে যা আছে', '6 cups, 6 saucers', '*'], ['size', 'Size', 'মাপ', '', '*'], ['capacity', 'Capacity', 'ধারণক্ষমতা', '', ''], ['colour', 'Colour', 'রং', '', ''], ['brand', 'Brand', 'ব্র্যান্ড', '', ''], ['origin', 'Made in', 'তৈরি', '', '']],
    ship: ['📦 Bubble wrap and a hard box', '🚚 1-3 days in Dhaka, 3-5 days outside', '💵 Cash on delivery', '👀 Check the parcel before you pay'],
    form: { details: 'Cup, Plate & Jar Details', stock: 'Stock quantity', ship: 'Delivery & Return', more: [], sw: [['microwave', 'Microwave safe', 'মাইক্রোওয়েভে দেওয়া যায়'], ['foodgrade', 'Food grade', 'খাবার রাখার উপযোগী'], ['wholesale', 'Wholesale available', 'পাইকারি দেওয়া হয়']], hide: ['kg'] },
    opt: { labels: ['Set', 'Size', 'Colour'], sets: [['Pieces', ['1 pc', '6 pcs', '12 pcs']], ['Size', ['Small', 'Medium', 'Large']], ['Capacity', ['500 ml', '1 L', '2 L']]], quick: { Set: ['1 pc', '2 pcs', '4 pcs', '6 pcs', '12 pcs', '24 pcs'], Size: ['Small', 'Medium', 'Large', '8 inch', '10 inch', '12 inch', '500 ml', '1 L', '2 L'], Colour: ['White', 'Blue', 'Green', 'Red', 'Clear'] } } };
  window.ROSE_KIND_OF[KEY] = 'homeware'; window.ROSE_DEMO_KG.homeware = 1;
  var T = window.ROSE_KIND_TYPES = window.ROSE_KIND_TYPES || {}, find = function (k) { var r = null; Object.keys(T).forEach(function (x) { T[x].forEach(function (t) { if (t[2] === k) r = t; }); }); return r; };
  var me = ['🍽️', 'Cups, Plates & Jars', 'homeware'];
  T.homeware = [me].concat(['kitchen', 'craft', 'hometex', 'plants', 'gift', 'furniture'].map(find).filter(Boolean));
  ['furniture', 'grocery', 'gift'].forEach(function (k) { if (T[k]) T[k].push(me); });
  if (window.ROSE_TYPES) window.ROSE_TYPES.splice(window.ROSE_TYPES.length - 1, 0, me);
  Object.assign(window.ROSE_CAT_BN = window.ROSE_CAT_BN || {}, { 'Cups & Mugs': 'কাপ ও মগ', 'Plates & Bowls': 'প্লেট ও বাটি', 'Glasses & Jugs': 'গ্লাস ও জগ', Jars: 'জার', 'Plastic & Bottles': 'প্লাস্টিক ও বোতল', 'Trays & Spoons': 'ট্রে ও চামচ', 'Home Decor': 'ঘর সাজানো', 'Clay Items': 'মাটির জিনিস', Showpieces: 'শোপিস', 'Wall Pictures': 'দেয়ালের ছবি' });
})();

/* 🔒 Dec 27 2026 00:14–00:20 (owner MD YOUSUF KHAN): the demo shops are arranged again, one by one. This block holds the new places in the list and the re-filled shops.
   PLACES: Shobponno's place = the gadget shop (Gadgetbari, key gadgetzone, once Mobilebari) · Mobilebari's place = Thalabati · Printghor stays ·
   Islamic Shombhar's place = Electrohaat (TV, fridge, AC). Shobponno and Islamic Shombhar are NOT deleted: only out of the lists (not enumerable),
   their links still open and MIRA can still give them to someone who sells many kinds / Islamic goods.
   'x' = demo only, never copied into a new real shop. Photos: Unsplash (free under the Unsplash License), each looked at first. No made-up reviews. */
(function () {
  var S = window.ROSE_STORES, D = window.ROSE_CRAFT_DEMO = window.ROSE_CRAFT_DEMO || {}, T = window.ROSE_KIND_TYPES || {}; if (!S) return;
  var fill = function (key, o, rows) { // rows: [name, category, emoji, price, old price, photo, 'x' = demo only, option label, options, kg, details]
    var s = S[key] = S[key] || {}; Object.assign(s, o); ['__oldIdx', '__hlMore', '__hlFirst', '__special'].forEach(function (k) { delete s[k]; });
    s.products = rows.map(function (r) { var f = r[5].split('@'), p = [r[0], r[1], r[2], r[3], r[4], '', f[1] ? 'https://images.unsplash.com/photo-' + f[0] + '?auto=format&fit=crop&crop=focalpoint&fp-y=' + f[1] + '&q=70&w=800&h=800' : 'photo-' + f[0]]; if (r[6]) p.push('x'); D[r[0]] = { specs: Object.assign({ _kind: s.__pk }, r[10]), label: r[7], opts: r[8], kg: r[9] }; return p; });
  };
  // 00:19 (owner: "একটা নিয়ে সব ধরনের প্রোডাক্ট আপলোড দিতে পারে"): in Add Product this shop offers every kind of product, its own kind first
  var every = function (kind) { var seen = {}, out = (T[kind] || []).slice(0, 1); if (out[0]) seen[out[0][2]] = 1; Object.keys(T).forEach(function (k) { T[k].forEach(function (t) { if (!seen[t[2]]) { seen[t[2]] = 1; out.push(t); } }); }); if (out.length) T[kind] = out; };

  // the kind for electric things (own boxes, no example text on the demo's pages): TV, fridge, AC, gadgets
  var K = window.ROSE_KINDS || {}, E = K.electronics || {};
  K.appliance = Object.assign({}, E, { specs: [['brand', 'Brand', 'ব্র্যান্ড', '', '*'], ['model', 'Model', 'মডেল', '', '*'], ['size', 'Size / capacity', 'মাপ / ধারণক্ষমতা', '', '*'], ['power', 'Power (watt)', 'পাওয়ার (ওয়াট)', '', ''], ['warranty', 'Warranty', 'ওয়ারেন্টি', '', ''], ['box', 'In the box', 'বক্সে যা আছে', '', '']],
    form: { details: 'TV, Fridge & Machine Details', stock: 'Stock quantity', ship: 'Delivery & Return', more: [['colour', 'Colour', 'রং', '', '']], sw: [['original', '100% original', '১০০% আসল'], ['emi', 'EMI available', 'কিস্তি সুবিধা'], ['fitting', 'Fitting available', 'ফিটিং করে দেওয়া হয়']], hide: ['kg'] },
    opt: { labels: ['Size', 'Colour', 'Memory'], sets: [['TV size', ['32 inch', '43 inch', '55 inch']], ['AC size', ['1 ton', '1.5 ton', '2 ton']], ['Colour', ['Black', 'White', 'Steel']]], quick: { Size: ['24 inch', '32 inch', '43 inch', '55 inch', '65 inch', '1 ton', '1.5 ton', '2 ton', '7 kg', '9 kg', '20 L'], Colour: ['Black', 'White', 'Steel', 'Red'], Memory: ['8GB', '16GB', '32GB'] } } });
  window.ROSE_KIND_OF.electrohaat = 'appliance'; window.ROSE_DEMO_KG.appliance = 10;
  T.appliance = [['📺', 'TV, Fridge & Machines', 'appliance']]; if (T.electronics) T.electronics.push(T.appliance[0]); if (window.ROSE_TYPES) window.ROSE_TYPES.splice(window.ROSE_TYPES.length - 1, 0, T.appliance[0]);

  // 🔒 Dec 27 2026 13:49 (owner: "গাছ লতাপাতা দিয়ে ওষুধ তৈরি করে ওগুলো যেন মানুষ চাইলে ওয়েবসাইটে দিয়ে বিক্রি করতে পারে"): the kind for herbal,
  // Ayurvedic, Unani and homeopathy things. Own boxes (licence / DAR no., expiry, how to use). No cure is promised anywhere.
  K.herbal = { tabs: [['desc', 'Details', 'বিবরণ'], ['specs', 'Ingredients', 'উপাদান'], ['ship', 'Safety', 'সতর্কতা']],
    specs: [['ingredient', 'Made from', 'যা দিয়ে তৈরি', '', '*'], ['form', 'Form', 'ধরন', '', '*'], ['howto', 'How to use', 'ব্যবহারের নিয়ম', '', '*'], ['expiry', 'Expiry date', 'মেয়াদ', '', '*'], ['maker', 'Made by', 'প্রস্তুতকারক', '', ''], ['licence', 'Licence / DAR no.', 'লাইসেন্স / DAR নং', '', ''], ['storage', 'Storage', 'রাখার নিয়ম', '', '']],
    ship: ['👩‍⚕️ Pregnant, ill or taking other medicine? Ask your doctor first', '📄 Licence number and expiry date are on the pack', '🌿 Keep dry and cool, away from children', '💵 Cash on delivery'],
    form: { details: 'Herbal & Ayurvedic Details', stock: 'Stock (packs / bottles)', ship: 'Safety & Delivery', more: [['warning', 'Warning', 'সতর্কতা', '', '']], sw: [['natural', 'No added chemicals', 'কেমিক্যাল মেশানো নেই'], ['handmade', 'Made by us', 'নিজেদের তৈরি']], hide: ['kg'] },
    opt: { labels: ['Weight', 'Size', 'Pack'], sets: [['Powder / leaves', ['100 g', '250 g', '500 g']], ['Oil / syrup', ['50 ml', '100 ml', '200 ml']], ['Tablets', ['30 pcs', '60 pcs']]], quick: { Weight: ['50 g', '100 g', '200 g', '250 g', '500 g', '1 kg'], Size: ['30 ml', '50 ml', '100 ml', '200 ml', '450 ml'], Pack: ['1 pack', '3 packs', '30 pcs', '60 pcs', '100 pcs'] } } };
  window.ROSE_DEMO_KG.herbal = 0.2;
  var HERB = ['🌿', 'Herbal & Ayurvedic', 'herbal']; T.herbal = [HERB]; ['grocery', 'beauty'].forEach(function (k) { if (T[k]) T[k].push(HERB); });
  if (window.ROSE_TYPES) window.ROSE_TYPES.splice(window.ROSE_TYPES.length - 1, 0, HERB);

  // 1 · GADGETS
  fill('gadgetzone', {
    __pk: 'appliance', name: 'Gadgetbari', nameBn: 'গ্যাজেটবাড়ি', tagline: 'মোবাইল, হেডফোন, মাইক, ভিডিও লাইট', logo: '🎧', type: 'Gadgets & mobile accessories',
    banners: [
      { title: 'Every Gadget in One Shop', badge: 'Up to 25% OFF', icon: '🎧', bg: 'linear-gradient(120deg,#dbeafe,#60a5fa)', img: 'photo-1678852524356-08188528aed9' },
      { title: 'Make Your Own Videos', badge: 'Light, mic, tripod', icon: '🎙️', bg: 'linear-gradient(120deg,#e0e7ff,#818cf8)', img: 'photo-1595406236320-a9aa2a54a00e' },
      { title: 'Covers & Accessories for Your Phone', badge: 'From 220 Tk', icon: '📲', bg: 'linear-gradient(120deg,#fef3c7,#fbbf24)', img: 'photo-1593055454503-531d165c2ed8' },
    ],
    trust: ['🛡️ Warranty card with it', '🚚 1-2 days in Dhaka', '💵 Cash on delivery', '🔁 7-day replacement'],
    categories: [['Mobile Phones', '📱'], ['Headphones & Earbuds', '🎧'], ['Selfie & Video Lights', '🤳'], ['Microphones', '🎙️'], ['Mobile Accessories', '📲'], ['Chargers & Cables', '🔌'], ['Power Banks', '🔋'], ['Smart Watches', '⌚'], ['Speakers', '🔊'], ['Gaming', '🎮'], ['Computer & Storage', '💾'], ['CCTV & WiFi', '📹']],
    sectionTitle: 'New Gadgets',
    note: 'Every gadget comes with its invoice and warranty card. Open the parcel in front of the delivery man and check it before you pay.',
  }, [
    ['Android Smartphone 8/128GB', 'Mobile Phones', '📱', 21990, 24990, '1772182137994-4158ac33bddd', '', 'Storage', ['8/128GB', '8/256GB'], 0.5],
    ['Wireless Earbuds with ANC', 'Headphones & Earbuds', '🎧', 2490, 3290, '1783890848515-c0dc28b25ef2', '', 'Colour', ['White', 'Black'], 0.2],
    ['Studio Microphone with Arm Stand', 'Microphones', '🎙️', 3490, 4200, '1660631228116-b3643559f611', '', 'Set', ['Mic + stand', 'Mic only'], 1.4],
    ['67W Fast Charger with Cable', 'Chargers & Cables', '🔌', 1290, 1600, '1731616103600-3fe7ccdc5a59', '', 'Watt', ['33W', '67W'], 0.3],
    ['Phone Cover, 4 Colours', 'Mobile Accessories', '📲', 250, 350, '1535157412991-2ef801c1748b', '', 'Colour', ['Pink', 'Navy', 'Mint', 'White'], 0.1],
    ['Selfie Stick with Remote', 'Selfie & Video Lights', '🤳', 450, 600, '1588728670720-40153449cc89', '', 'Size', ['70 cm', '100 cm'], 0.3],
    ['Video Light Set with Stand', 'Selfie & Video Lights', '💡', 3250, 3990, '1595406236320-a9aa2a54a00e', '', 'Set', ['1 light', '2 lights', '4 lights'], 3],
    ['Black Wireless Headphones', 'Headphones & Earbuds', '🎧', 3290, 4100, '1618366712010-f4ae9c647dcb@0.72', '', 'Colour', ['Black'], 0.5],
    ['Smart Watch with Call', 'Smart Watches', '⌚', 3490, 4490, '1579586337278-3befd40fd17a', '', 'Colour', ['Black', 'Silver'], 0.3],
    ['Wireless Game Controller', 'Gaming', '🎮', 2290, 2800, '1768166210760-9c9a4299c436', '', 'Colour', ['White', 'Black'], 0.4],
    ['Ring Light with Phone Holder', 'Selfie & Video Lights', '💡', 1450, 1850, '1780413747936-1df5c1255d9f', '', 'Size', ['10 inch', '12 inch'], 1.3],
    ['20000mAh Power Bank', 'Power Banks', '🔋', 2190, 2690, '1760708825913-65a50b3dc39b', '', 'Capacity', ['10000mAh', '20000mAh'], 0.5],
    ['Phone Tripod for Video', 'Selfie & Video Lights', '📲', 650, 850, '1576299090369-9067e4adca28', '', 'Size', ['Small', 'Tall'], 0.6],
    ['Handheld Microphone', 'Microphones', '🎤', 1190, 1500, '1521424159246-e4a66f267e4b', '', 'Colour', ['Silver', 'Black'], 0.5],
    ['Portable Bluetooth Speaker', 'Speakers', '🔊', 1990, 2490, '1547052178-7f2c5a20c332', '', 'Colour', ['Grey', 'Black'], 0.7],
    ['CCTV Dome Camera', 'CCTV & WiFi', '📹', 4200, 4990, '1528312635006-8ea0bc49ec63', '', 'Set', ['1 camera', '2 cameras'], 1.2],
    ['WiFi Router 4 Antenna', 'CCTV & WiFi', '📶', 2350, 2850, '1733810763720-4c83af0668ea', '', 'Speed', ['300 Mbps', '1200 Mbps'], 0.6],
    ['Wired Earphones with Mic', 'Headphones & Earbuds', '🎧', 290, 390, '1608156639585-b3a032ef9689', '', 'Colour', ['White'], 0.1],
    ['Keyboard & Mouse Set', 'Computer & Storage', '⌨️', 1450, 1800, '1768839719877-c280c9a3633f', '', 'Colour', ['White', 'Black'], 0.8],
    ['USB Pen Drive 64GB', 'Computer & Storage', '💾', 650, 800, '1551818014-7c8ace9c1b5c', '', 'Storage', ['32GB', '64GB', '128GB'], 0.05],
    ['Smartphone 6/128GB', 'Mobile Phones', '📱', 16990, 18990, '1511707171634-5f897ff02aa9', '', 'Storage', ['6/128GB', '8/128GB'], 0.5],
    ['Mini LED Video Light', 'Selfie & Video Lights', '💡', 890, 1150, '1608613607929-137593b93a9b', '', 'Colour', ['White light', 'Warm + white'], 0.3],
    ['Car Phone Holder', 'Mobile Accessories', '🚗', 450, 590, '1764347923709-fc48487f2486', 'x', 'Type', ['Dashboard', 'Air vent'], 0.2],
    ['3-in-1 Charging Cable', 'Chargers & Cables', '🔌', 350, 450, '1572721546624-05bf65ad7679', 'x', 'Length', ['1 m', '2 m'], 0.1],
    ['Designer Phone Cover', 'Mobile Accessories', '📲', 320, 420, '1593055454503-531d165c2ed8', 'x', 'Design', ['Geometric', 'Marble', 'Stripes'], 0.1],
    ['Phone Gimbal, No Shake', 'Selfie & Video Lights', '🎥', 7490, 8900, '1530712024539-ecd73dfb1c9d', 'x', 'Colour', ['Grey', 'Black'], 0.8],
    ['Cream Colour Headphones', 'Headphones & Earbuds', '🎧', 2790, 3400, '1766338055584-5ffe426a7e57', 'x', 'Colour', ['Cream', 'Black'], 0.5],
    ['Black Game Controller', 'Gaming', '🎮', 2490, 2990, '1774103249154-32adc0bf71a7', 'x', 'Colour', ['Black'], 0.4],
    ['Retro Style Microphone', 'Microphones', '🎙️', 2650, 3200, '1772030828446-9e8531d25e7b', 'x', 'Colour', ['Black', 'Silver'], 0.9],
    ['White Sports Smart Watch', 'Smart Watches', '⌚', 2290, 2890, '1660844817855-3ecc7ef21f12', 'x', 'Colour', ['White', 'Black'], 0.2],
    ['Softbox Light for Studio', 'Selfie & Video Lights', '💡', 2890, 3500, '1648740678671-c37d78567ea8', 'x', 'Set', ['1 light', '2 lights'], 3.5],
    ['LED Light Speaker', 'Speakers', '🔊', 1790, 2290, '1589256469067-ea99122bbdc4', 'x', 'Colour', ['Black'], 0.8],
    ['Red Power Bank 10000mAh', 'Power Banks', '🔋', 1290, 1650, '1594843665794-446ce915d840', 'x', 'Colour', ['Red', 'Black'], 0.3],
    ['Flexible Tripod', 'Selfie & Video Lights', '📲', 550, 700, '1587204760600-77d8d18d143e', 'x', 'Size', ['Small', 'Large'], 0.4],
    ['Outdoor CCTV Camera', 'CCTV & WiFi', '📹', 3650, 4300, '1773767797729-f3ae24353399', 'x', 'Set', ['1 camera', '2 cameras'], 1],
    ['Wireless Gaming Mouse', 'Computer & Storage', '🖱️', 990, 1290, '1615663245857-ac93bb7c39e7', 'x', 'Colour', ['Black'], 0.2],
    ['Sports Earbuds', 'Headphones & Earbuds', '🎧', 1290, 1690, '1606220588913-b3aacb4d2f46', 'x', 'Colour', ['Black'], 0.2],
    ['Mini Speaker with Strap', 'Speakers', '🔊', 1190, 1500, '1582978571763-2d039e56f0c3', 'x', 'Colour', ['White', 'Blue'], 0.4],
    ['Clear Phone Cover', 'Mobile Accessories', '📲', 220, 300, '1623393945964-8f5d573f9358', 'x', 'Type', ['Clear', 'Black'], 0.1],
    ['Silver Power Bank 10000mAh', 'Power Banks', '🔋', 1390, 1750, '1706275399494-fb26bbc5da63', 'x', 'Colour', ['Silver'], 0.3],
    ['USB WiFi Receiver', 'CCTV & WiFi', '📶', 590, 750, '1785175861969-b4518b2eaaa6', 'x', 'Speed', ['300 Mbps', '1300 Mbps'], 0.1],
    ['Purple Clear Controller', 'Gaming', '🎮', 1890, 2390, '1777971477431-af52e769612e', 'x', 'Colour', ['Purple'], 0.4],
    ['Mic with Floor Stand', 'Microphones', '🎤', 2150, 2600, '1585347110520-7a8a5c77af09', 'x', 'Set', ['Mic + stand'], 2.5],
    ['USB Wall Adapter', 'Chargers & Cables', '🔌', 390, 490, '1586254116648-d33e0fada133', 'x', 'Watt', ['10W', '20W'], 0.1],
    ['USB Hub, 7 Ports', 'Computer & Storage', '💾', 350, 450, '1760376789487-994070337c76', 'x', 'Type', ['Type-C', 'Micro USB'], 0.05],
    ['Smart Watch, Round Dial', 'Smart Watches', '⌚', 3990, 4890, '1782397814273-9de066bfe7bf', 'x', 'Colour', ['Black'], 0.3],
    ['Wireless Mini Earbuds', 'Headphones & Earbuds', '🎧', 990, 1350, '1580477371194-4593e3c7c6cf', 'x', 'Colour', ['White'], 0.2],
  ]);
  Object.assign(window.ROSE_CAT_BN = window.ROSE_CAT_BN || {}, { 'Headphones & Earbuds': 'হেডফোন', 'Selfie & Video Lights': 'সেলফি ও লাইট', Microphones: 'মাইক্রোফোন', 'Mobile Accessories': 'মোবাইল এক্সেসরিজ', Gaming: 'গেমিং', 'Computer & Storage': 'কম্পিউটার', 'CCTV & WiFi': 'সিসিটিভি, ওয়াইফাই' });

  // 5 · TV, FRIDGE, AC … (00:31–00:32: only new LED / smart TVs, never an old box TV; monitors and laptops too)
  fill('electrohaat', {
    __pk: 'appliance', name: 'Electrohaat', nameBn: 'ইলেকট্রোহাট', tagline: 'টিভি, ফ্রিজ, এসি, ঘরের সব মেশিন', logo: '📺', type: 'Electronics & home appliances',
    color: '#b91c1c', accent: '#fde047', city: 'Dhaka',
    banners: [
      { title: 'TV, Fridge, AC: All in One Shop', badge: 'Up to 20% OFF', icon: '📺', bg: 'linear-gradient(120deg,#fee2e2,#f87171)', img: 'photo-1595935736128-db1f0a261263' },
      { title: 'Machines for Your Kitchen', badge: 'Blender, air fryer, oven', icon: '🍹', bg: 'linear-gradient(120deg,#ffedd5,#fb923c)', img: 'photo-1585515320310-259814833e62' },
      { title: 'Monitors & Laptops', badge: 'For study and work', icon: '💻', bg: 'linear-gradient(120deg,#e0e7ff,#818cf8)', img: 'photo-1587831990711-23ca6441447b' },
    ],
    trust: ['🛡️ Warranty card with it', '🚛 Home delivery & fitting', '💵 Cash on delivery', '🔁 7-day replacement'],
    categories: [['LED & Smart TV', '📺'], ['Fridge & Freezer', '🧊'], ['Air Conditioner', '❄️'], ['Washing Machine', '🧺'], ['Kitchen Machines', '🍹'], ['Fans', '🌀'], ['Irons', '👔'], ['Vacuum Cleaners', '🧹'], ['Monitors', '🖥️'], ['Laptops', '💻']],
    sectionTitle: 'For Every Home', options: { label: 'Size', values: ['Small', 'Medium', 'Large'] },
    note: 'Big things (TV, fridge, AC, washing machine) come by our own van with fitting. Open the box in front of the delivery man and check it before you pay.',
  }, [
    ['Smart LED TV 43 inch', 'LED & Smart TV', '📺', 32900, 38900, '1646861039459-fd9e3aabf3fb', '', 'Size', ['32 inch', '43 inch', '55 inch'], 9],
    ['Double Door Fridge 520 L', 'Fridge & Freezer', '🧊', 89900, 99900, '1721613877687-c9099b698faa', '', 'Colour', ['Steel', 'Black'], 95],
    ['Split AC 1.5 Ton', 'Air Conditioner', '❄️', 56900, 64900, '1762341123870-d706f257a12e', '', 'Size', ['1 ton', '1.5 ton', '2 ton'], 45],
    ['Glass Jar Blender', 'Kitchen Machines', '🍹', 3450, 4200, '1585237672814-8f85a8118bf6', '', 'Jar', ['1 jar', '3 jars'], 3],
    ['Air Fryer 4 L', 'Kitchen Machines', '🍟', 6900, 8500, '1695089028114-ce28248f0ab9', '', 'Size', ['4 L', '6 L'], 5],
    ['Steam Iron', 'Irons', '👔', 1850, 2300, '1662221156544-3355c817ed74@0.6', '', 'Colour', ['Red', 'Blue'], 1.4],
    ['Front Load Washing Machine 7 kg', 'Washing Machine', '🧺', 42900, 49900, '1626806787461-102c1bfaaea1', '', 'Size', ['7 kg', '9 kg'], 65],
    ['Desk Monitor 24 inch', 'Monitors', '🖥️', 14900, 17500, '1587831990711-23ca6441447b', '', 'Size', ['22 inch', '24 inch', '27 inch'], 4.5],
    ['Slim Laptop 14 inch', 'Laptops', '💻', 58900, 64900, '1541807084-5c52b6b3adef', '', 'Memory', ['8GB', '16GB'], 2.2],
    ['Stand Fan 16 inch', 'Fans', '🌀', 3250, 3900, '1568392816241-44d223d4d490@0.6', '', 'Colour', ['White', 'Blue'], 6],
    ['4K Smart TV 55 inch', 'LED & Smart TV', '📺', 62900, 72900, '1595935736128-db1f0a261263', '', 'Size', ['50 inch', '55 inch', '65 inch'], 15],
    ['Microwave Oven 20 L', 'Kitchen Machines', '🍲', 9800, 11500, '1768853143269-0891428c95b0', '', 'Size', ['20 L', '25 L'], 12],
    ['Electric Kettle 1.7 L', 'Kitchen Machines', '☕', 1650, 2100, '1738520420636-a1591b84723e', '', 'Colour', ['Black'], 1.2],
    ['Robot Vacuum Cleaner', 'Vacuum Cleaners', '🧹', 18900, 22900, '1600322305530-45714a0bc945', '', 'Colour', ['White', 'Black'], 4],
    ['Ceiling Fan 56 inch', 'Fans', '🌀', 3650, 4300, '1555470100-1728256970aa', '', 'Colour', ['Brown', 'White'], 5.5],
    ['French Door Fridge 600 L', 'Fridge & Freezer', '🧊', 124900, 139900, '1588854337115-1c67d9247e4d', '', 'Colour', ['Steel'], 110],
    ['Bread Toaster 2 Slice', 'Kitchen Machines', '🍞', 2150, 2700, '1583729250536-d5fb10401671', '', 'Colour', ['Steel'], 1.6],
    ['LED TV 32 inch', 'LED & Smart TV', '📺', 16900, 19900, '1567690187548-f07b1d7bf5a9', '', 'Size', ['24 inch', '32 inch'], 5],
    ['Curved Gaming Monitor 27 inch', 'Monitors', '🖥️', 28900, 33900, '1547658718-1cdaa0852790', '', 'Speed', ['144 Hz', '165 Hz'], 6],
    ['Coffee Maker', 'Kitchen Machines', '☕', 5900, 7200, '1565452344518-47faca79dc69@0.7', '', 'Colour', ['Steel'], 2.5],
    ['Washing Machine 9 kg', 'Washing Machine', '🧺', 52900, 59900, '1722764375817-4f9ca20aefc1@0.6', '', 'Size', ['8 kg', '9 kg'], 70],
    ['Laptop for Students 15 inch', 'Laptops', '💻', 42900, 48900, '1484788984921-03950022c9ef', '', 'Memory', ['8GB', '16GB'], 2.4],
    ['Android TV 65 inch', 'LED & Smart TV', '📺', 89900, 104900, '1593359677879-a4bb92f829d1', 'x', 'Size', ['65 inch', '75 inch'], 22],
    ['Juice Blender', 'Kitchen Machines', '🍹', 2650, 3300, '1585515320310-259814833e62', 'x', 'Jar', ['1 jar', '2 jars'], 2.5],
    ['AC for Bedroom 1 Ton', 'Air Conditioner', '❄️', 45900, 52900, '1761330440311-16e160cad236@0.2', 'x', 'Size', ['1 ton', '1.5 ton'], 40],
    ['Glass Electric Kettle', 'Kitchen Machines', '☕', 1950, 2400, '1643114786355-ff9e52736eab', 'x', 'Size', ['1.5 L', '1.8 L'], 1.3],
    ['Handstick Vacuum Cleaner', 'Vacuum Cleaners', '🧹', 12900, 15500, '1765970101654-337b573142fb', 'x', 'Colour', ['Black'], 3],
    ['Table Fan 9 inch', 'Fans', '🌀', 1450, 1850, '1665298455913-dd43714f5ad1', 'x', 'Colour', ['Blue', 'White'], 1.8],
    ['Retro Style Microwave', 'Kitchen Machines', '🍲', 11900, 13900, '1690731849383-514935755156@0.75', 'x', 'Colour', ['Cream'], 12],
    ['Garment Iron with Board', 'Irons', '👔', 3450, 4200, '1489274495757-95c7c837b101', 'x', 'Set', ['Iron only', 'With board'], 6],
    ['Built-in Fridge 300 L', 'Fridge & Freezer', '🧊', 64900, 72900, '1722603929403-de9e80c46a9a', 'x', 'Colour', ['Black'], 80],
    ['Laptop with Bright Keyboard', 'Laptops', '💻', 72900, 81900, '1525547719571-a2d4ac8945e2', 'x', 'Memory', ['16GB'], 2],
    ['Mini Oven & Toaster', 'Kitchen Machines', '🍕', 7900, 9500, '1649264191931-9235c8dd03ef', 'x', 'Colour', ['Pink', 'White', 'Blue'], 8],
    ['Office Monitor with Keyboard', 'Monitors', '🖥️', 17900, 20900, '1551739440-5dd934d3a94a', 'x', 'Set', ['Monitor only', 'With keyboard'], 5.5],
    ['Washer & Dryer Pair', 'Washing Machine', '🧺', 118900, 134900, '1778731660248-044f78e8c1fb@0.7', 'x', 'Colour', ['Black'], 130],
    ['White Pour Kettle', 'Kitchen Machines', '☕', 2350, 2900, '1571552879083-e93b6ea70d1d', 'x', 'Colour', ['White', 'Black'], 1.1],
    ['AC Outdoor Unit with Stand', 'Air Conditioner', '❄️', 24900, 28900, '1757219525975-03b5984bc6e8', 'x', 'Size', ['1 ton', '1.5 ton'], 32],
    ['Dry Iron', 'Irons', '👔', 1150, 1450, '1574269910231-bc508bcb68ae@0.6', 'x', 'Colour', ['Yellow', 'White'], 1.1],
    ['Classic Desk Fan', 'Fans', '🌀', 2450, 2950, '1565151443833-29bf2ba5dd8d', 'x', 'Colour', ['Black'], 3],
  ]);
  every('appliance'); every('electronics');
  Object.assign(window.ROSE_CAT_BN, { 'LED & Smart TV': 'টিভি', 'Fridge & Freezer': 'ফ্রিজ', 'Air Conditioner': 'এসি', 'Washing Machine': 'ওয়াশিং মেশিন', 'Kitchen Machines': 'রান্নাঘরের মেশিন', Fans: 'ফ্যান', Irons: 'আয়রন', 'Vacuum Cleaners': 'ভ্যাকুয়াম', Monitors: 'মনিটর', Laptops: 'ল্যাপটপ' });

  // 2 · DRY FOOD (00:14 "হলুদ জিরা আদা রসুন চাল ডাল পাউডার দুধ", 00:27 "বিভিন্ন ধরনের শুটকি")
  fill('sotadari', {
    tagline: 'চাল, ডাল, মসলা, শুঁটকি', logo: '🧺', type: 'Dry food & grocery',
    banners: [
      { title: 'Rice, Dal & Spices for Every Kitchen', badge: 'Fresh stock', icon: '🍚', bg: 'linear-gradient(120deg,#dcfce7,#86efac)', img: 'photo-1771541897176-44a3e01dc484' },
      { title: 'Shutki of Many Kinds', badge: 'Dry and clean', icon: '🐟', bg: 'linear-gradient(120deg,#ffedd5,#fdba74)', img: 'photo-1736182146396-277d7c240ac8' },
      { title: 'Dates, Nuts & Pure Honey', badge: 'Up to 15% OFF', icon: '🍯', bg: 'linear-gradient(120deg,#fef9c3,#fde047)', img: 'photo-1587049352851-8d4e89133924' },
    ],
    trust: ['✅ Clean and weighed right', '📦 Air-tight packing', '💵 Cash on delivery', '🔁 Not good? We take it back'],
    categories: [['Rice', '🍚'], ['Dal & Chhola', '🫘'], ['Spices', '🌶️'], ['Shutki (Dry Fish)', '🐟'], ['Ginger, Garlic & Onion', '🧄'], ['Atta, Sugar & Milk Powder', '🥛'], ['Nuts, Dates & Honey', '🍯'], ['Vegetables, Fish & Eggs', '🥬']],
    sectionTitle: 'For Every Kitchen',
    note: 'Prices are for the first weight in the list. Shutki goes in two air-tight packets, so there is no smell outside.',
  }, [
    ['Miniket Rice', 'Rice', '🍚', 78, 85, '1686820740687-426a7b9b2043', '', 'Weight', ['1 kg', '5 kg', '25 kg'], 1],
    ['Masoor Dal (Red Lentils)', 'Dal & Chhola', '🫘', 135, 150, '1614373532201-c40b993f0013', '', 'Weight', ['500 g', '1 kg', '5 kg'], 1],
    ['Turmeric Powder (Holud)', 'Spices', '🌶️', 95, 120, '1615485500834-bc10199bc727', '', 'Weight', ['100 g', '250 g', '500 g'], 0.25],
    ['Shrimp Shutki (Chingri)', 'Shutki (Dry Fish)', '🦐', 420, 500, '1550951791-cbf1ff280109', '', 'Weight', ['250 g', '500 g', '1 kg'], 0.5],
    ['Cumin Seeds (Jeera)', 'Spices', '🌶️', 180, 220, '1587493053604-f943541023aa', '', 'Weight', ['100 g', '250 g', '500 g'], 0.25],
    ['Garlic (Roshun)', 'Ginger, Garlic & Onion', '🧄', 160, 190, '1707730580969-97b3a5bfe47a', '', 'Weight', ['500 g', '1 kg', '5 kg'], 1],
    ['Milk Powder 500 g', 'Atta, Sugar & Milk Powder', '🥛', 430, 480, '1693996045463-6ea86d10a2e7', '', 'Weight', ['500 g', '1 kg'], 0.5],
    ['Ginger (Ada)', 'Ginger, Garlic & Onion', '🫚', 180, 220, '1603431777782-912e3b76f60d', '', 'Weight', ['500 g', '1 kg', '5 kg'], 1],
    ['Mola Shutki', 'Shutki (Dry Fish)', '🐟', 380, 450, '1649405087405-6ed3bfbaee3b', '', 'Weight', ['250 g', '500 g', '1 kg'], 0.5],
    ['Dates (Khejur)', 'Nuts, Dates & Honey', '🌴', 520, 620, '1614061811858-dde54a522f5e', '', 'Weight', ['250 g', '500 g', '1 kg'], 0.5],
    ['Dry Red Chili (Shukna Morich)', 'Spices', '🌶️', 140, 170, '1602237514002-c2d8ae2da393', '', 'Weight', ['100 g', '250 g', '500 g'], 0.25],
    ['Chinigura Polao Rice', 'Rice', '🍚', 145, 165, '1613758235256-43a7bdc21d82', '', 'Weight', ['1 kg', '5 kg'], 1],
    ['Chickpeas (Chhola)', 'Dal & Chhola', '🫘', 110, 125, '1644432757699-bb5a01e8fb0e', '', 'Weight', ['500 g', '1 kg', '5 kg'], 1],
    ['Loitta Shutki', 'Shutki (Dry Fish)', '🐟', 450, 540, '1736182146403-b8db599f8dda', '', 'Weight', ['250 g', '500 g', '1 kg'], 0.5],
    ['Atta (Wheat Flour) 2 kg', 'Atta, Sugar & Milk Powder', '🌾', 120, 135, '1586137712370-9b450509c587', '', 'Weight', ['1 kg', '2 kg', '5 kg'], 2],
    ['Onion (Deshi Peyaj)', 'Ginger, Garlic & Onion', '🧅', 70, 85, '1618512496248-a07fe83aa8cb', '', 'Weight', ['1 kg', '5 kg'], 1],
    ['Pure Honey 500 g', 'Nuts, Dates & Honey', '🍯', 480, 580, '1587049352851-8d4e89133924', '', 'Weight', ['250 g', '500 g', '1 kg'], 0.7],
    ['Green Cardamom (Elachi)', 'Spices', '🌿', 280, 340, '1622824497447-b284a5493027', '', 'Weight', ['50 g', '100 g'], 0.1],
    ['Moong Dal', 'Dal & Chhola', '🫘', 150, 170, '1770617475579-db217d1c6059', '', 'Weight', ['500 g', '1 kg', '5 kg'], 1],
    ['Sugar (Chini)', 'Atta, Sugar & Milk Powder', '🧂', 130, 140, '1634612831148-03a8550e1d52', '', 'Weight', ['1 kg', '2 kg', '5 kg'], 1],
    ['Mixed Shutki Box', 'Shutki (Dry Fish)', '🐟', 690, 850, '1736182146396-277d7c240ac8', '', 'Set', ['3 kinds', '5 kinds'], 1],
    ['Cashew Nuts', 'Nuts, Dates & Honey', '🥜', 620, 740, '1729796350013-ebb27f079c76', '', 'Weight', ['250 g', '500 g', '1 kg'], 0.25],
    ['Potato 1 kg', 'Vegetables, Fish & Eggs', '🥔', 35, 45, '1518977676601-b53f82aba655', '', 'Weight', ['1 kg', '5 kg'], 1],
    ['Farm Eggs (12 pcs)', 'Vegetables, Fish & Eggs', '🥚', 165, 180, '1506976785307-8732e854ad03', '', 'Pack', ['12 pcs', '30 pcs'], 0.8],
    ['Nazirshail Rice', 'Rice', '🍚', 88, 96, '1723475158229-894679ca024e', 'x', 'Weight', ['1 kg', '5 kg', '25 kg'], 1],
    ['Kachki Shutki', 'Shutki (Dry Fish)', '🐟', 340, 410, '1610899998589-fd27ae6e676a', 'x', 'Weight', ['250 g', '500 g', '1 kg'], 0.5],
    ['Chili Powder', 'Spices', '🌶️', 110, 135, '1607672632458-9eb56696346b', 'x', 'Weight', ['100 g', '250 g', '500 g'], 0.25],
    ['Cinnamon (Daruchini)', 'Spices', '🌿', 120, 150, '1553499944-e4297a0af1bd', 'x', 'Weight', ['50 g', '100 g'], 0.1],
    ['Almonds (Kath Badam)', 'Nuts, Dates & Honey', '🥜', 580, 690, '1608797178974-15b35a64ede9', 'x', 'Weight', ['250 g', '500 g', '1 kg'], 0.25],
    ['Basmati Rice', 'Rice', '🍚', 320, 360, '1643622357625-c013987d90e7', 'x', 'Weight', ['1 kg', '5 kg'], 1],
    ['Rupchanda Shutki', 'Shutki (Dry Fish)', '🐟', 780, 920, '1709457671325-0afee0e669e6', 'x', 'Weight', ['250 g', '500 g', '1 kg'], 0.5],
    ['Whole Masoor Dal', 'Dal & Chhola', '🫘', 125, 140, '1638378545909-d78bd9b4271c', 'x', 'Weight', ['500 g', '1 kg', '5 kg'], 1],
    ['Fennel Seeds (Mouri)', 'Spices', '🌿', 90, 115, '1701189975842-591ebd1e26a2', 'x', 'Weight', ['100 g', '250 g', '500 g'], 0.1],
    ['Chepa Shutki (Shidol)', 'Shutki (Dry Fish)', '🐟', 520, 620, '1758827986233-6c0259b54fb1', 'x', 'Weight', ['250 g', '500 g', '1 kg'], 0.5],
    ['Tea Leaves 400 g', 'Atta, Sugar & Milk Powder', '🍵', 210, 240, '1433891248364-3ce993ff0e92', 'x', 'Weight', ['200 g', '400 g'], 0.4],
    ['Soft Dates with Nuts', 'Nuts, Dates & Honey', '🌴', 690, 820, '1540914482491-3e1ad1098db7', 'x', 'Weight', ['250 g', '500 g', '1 kg'], 0.5],
    ['Red Rice (Atop Chal)', 'Rice', '🍚', 72, 80, '1586201375761-83865001e31c', 'x', 'Weight', ['1 kg', '5 kg', '25 kg'], 1],
    ['Poa Shutki', 'Shutki (Dry Fish)', '🐟', 460, 550, '1578428153977-6b309954a1e2', 'x', 'Weight', ['250 g', '500 g', '1 kg'], 0.5],
    ['Black Cardamom', 'Spices', '🌿', 190, 230, '1706116300203-8b0aafe878fc', 'x', 'Weight', ['50 g', '100 g'], 0.1],
    ['Ilish Shutki (Salted)', 'Shutki (Dry Fish)', '🐟', 890, 1050, '1642517245891-74906b8d8873', 'x', 'Weight', ['250 g', '500 g', '1 kg'], 0.5],
    ['Maida (White Flour)', 'Atta, Sugar & Milk Powder', '🌾', 75, 85, '1619033476327-bf92f84a7155', 'x', 'Weight', ['1 kg', '2 kg'], 1],
    ['Spice Box (7 kinds)', 'Spices', '🌶️', 650, 790, '1771541897176-44a3e01dc484', 'x', 'Set', ['7 kinds'], 0.9],
    ['Big Fish Shutki, Open Cut', 'Shutki (Dry Fish)', '🐟', 640, 760, '1769408150431-5f641e920a94', 'x', 'Weight', ['250 g', '500 g', '1 kg'], 0.5],
    ['Mixed Nuts', 'Nuts, Dates & Honey', '🥜', 490, 590, '1693812879904-b8161644ce5a', 'x', 'Weight', ['250 g', '500 g', '1 kg'], 0.25],
    ['Salt 1 kg', 'Atta, Sugar & Milk Powder', '🧂', 40, 45, '1737098212742-3ea27195f1c5', 'x', 'Weight', ['1 kg'], 1],
    ['Raw Turmeric (Kacha Holud)', 'Spices', '🌿', 120, 150, '1606951443958-5563274417a7', 'x', 'Weight', ['250 g', '500 g'], 0.5],
    ['Mixed Vegetables Pack', 'Vegetables, Fish & Eggs', '🥬', 180, 220, '1542838132-92c53300491e', 'x', 'Pack', ['Small', 'Family'], 3],
    ['River Fish 1 kg', 'Vegetables, Fish & Eggs', '🐟', 380, 420, '1498654200943-1088dd4438ae', 'x', 'Weight', ['1 kg', '2 kg'], 1],
  ]);
  every('grocery');
  Object.assign(window.ROSE_CAT_BN, { Rice: 'চাল', 'Dal & Chhola': 'ডাল, ছোলা', Spices: 'মসলা', 'Shutki (Dry Fish)': 'শুঁটকি', 'Ginger, Garlic & Onion': 'আদা, রসুন', 'Atta, Sugar & Milk Powder': 'আটা, চিনি, দুধ', 'Nuts, Dates & Honey': 'বাদাম, খেজুর', 'Vegetables, Fish & Eggs': 'সবজি, মাছ, ডিম' });

  // 4 · PRINTGHOR (00:14: "ওটা থাকুক … আরো কি কি এড করা যায়", new main and lower banners)
  fill('printpack', {
    tagline: 'স্টিকার, কার্ড, মগ, টি-শার্ট, বক্স', logo: '🖨️',
    banners: [
      { title: 'We Print Anything with Your Name', badge: 'From 1 piece', icon: '🖨️', bg: 'linear-gradient(120deg,#fce7f3,#f472b6)', img: 'photo-1693031630369-bd429a57f115' },
      { title: 'T-shirts, Caps & Mugs', badge: 'Your own design', icon: '👕', bg: 'linear-gradient(120deg,#e0e7ff,#a5b4fc)', img: 'photo-1562157873-818bc0726f68' },
      { title: 'Boxes & Bags for Your Shop', badge: 'Bulk price', icon: '📦', bg: 'linear-gradient(120deg,#fef9c3,#f59e0b)', img: 'photo-1617825295690-28ae56c56135' },
    ],
    categories: [['Stickers', '⭐'], ['Labels', '🏷️'], ['Boxes', '📦'], ['Paper Bags', '🛍️'], ['Cards', '💳'], ['T-shirt & Cap Print', '👕'], ['Mug Print', '☕'], ['Banner & Sign', '🪧'], ['Calendar & Diary', '📅'], ['Tape & Wrap', '🎀'], ['Stationery', '✏️']],
  }, [
    ['Die-Cut Logo Stickers (100 pcs)', 'Stickers', '⭐', 450, 600, '1621252756235-7f37e5e5125e', '', 'Quantity', ['100 pcs', '500 pcs', '1000 pcs'], 0.3],
    ['T-shirt with Your Design', 'T-shirt & Cap Print', '👕', 380, 450, '1583743814966-8936f5b7be1a', '', 'Size', ['M', 'L', 'XL', 'XXL'], 0.25],
    ['Mug with Your Photo or Name', 'Mug Print', '☕', 280, 350, '1686933966456-b4d38fbdb124', '', 'Quantity', ['1 pc', '6 pcs', '50 pcs'], 0.45],
    ['Food Box with Logo (50 pcs)', 'Boxes', '📦', 1450, 1750, '1626253934161-08cfea22e968', '', 'Quantity', ['50 pcs', '100 pcs', '500 pcs'], 3],
    ['Business Cards (500 pcs)', 'Cards', '💳', 650, 850, '1718670013921-2f144aba173a', '', 'Quantity', ['100 pcs', '500 pcs', '1000 pcs'], 0.8],
    ['Jar & Bottle Labels (200 pcs)', 'Labels', '🏷️', 690, 820, '1691480208637-6ed63aac6694', '', 'Quantity', ['200 pcs', '500 pcs'], 0.3],
    ['Paper Bag with Handle (100 pcs)', 'Paper Bags', '🛍️', 1900, 2300, '1633414654227-2b5ea828b3ef', '', 'Quantity', ['100 pcs', '500 pcs', '1000 pcs'], 4],
    ['Wedding Card (100 pcs)', 'Cards', '💌', 2800, 3400, '1738898179451-b5fc497f9f8e', '', 'Quantity', ['100 pcs', '300 pcs'], 3],
    ['Vinyl Banner Print (per sq ft)', 'Banner & Sign', '🪧', 35, 45, '1693031630369-bd429a57f115', '', 'Size', ['4 × 6 ft', '6 × 10 ft'], 2],
    ['Desk Calendar with Logo', 'Calendar & Diary', '📅', 180, 230, '1611302457661-d24c21494f2a', '', 'Quantity', ['50 pcs', '100 pcs'], 0.3],
    ['Printed Shopping Bags (100 pcs)', 'Paper Bags', '🛍️', 2850, 3300, '1760565030346-4b947220fe3a', '', 'Quantity', ['100 pcs', '500 pcs', '1000 pcs'], 5],
    ['Soap & Cosmetic Box (100 pcs)', 'Boxes', '📦', 2200, 2700, '1617825295690-28ae56c56135', '', 'Quantity', ['100 pcs', '500 pcs', '1000 pcs'], 2.5],
    ['Shop Sign Board', 'Banner & Sign', '🪧', 3500, 4200, '1472851294608-062f824d29cc', '', 'Size', ['2 × 3 ft', '3 × 5 ft'], 6],
    ['Cap with Your Logo', 'T-shirt & Cap Print', '🧢', 260, 320, '1691256676359-20e5c6d4bc92', '', 'Quantity', ['1 pc', '20 pcs'], 0.15],
    ['White Product Box (100 pcs)', 'Boxes', '📦', 3200, 3800, '1573376670774-4427757f7963', '', 'Quantity', ['100 pcs', '500 pcs', '1000 pcs'], 6],
    ['Diary with Company Name', 'Calendar & Diary', '📒', 320, 400, '1783099779469-5b02ae272c09', '', 'Quantity', ['1 pc', '50 pcs'], 0.5],
    ['Courier Box (50 pcs)', 'Boxes', '📦', 1950, 2300, '1656543802898-41c8c46683a7', '', 'Quantity', ['50 pcs', '100 pcs', '500 pcs'], 9],
    ['Cute Character Stickers (100 pcs)', 'Stickers', '⭐', 390, 500, '1633533452206-8ab246b00e30', '', 'Quantity', ['100 pcs', '500 pcs', '1000 pcs'], 0.3],
    ['Leaflet & Flyer Print (1000 pcs)', 'Cards', '📄', 1900, 2300, '1503694978374-8a2fa686963a', '', 'Quantity', ['1000 pcs', '5000 pcs'], 5],
    ['Grid Notebooks (3 pcs)', 'Stationery', '✏️', 390, 480, '1787640619073-3dcb10c316c4', 'x', 'Quantity', ['3 pcs', '10 pcs'], 0.6],
    ['Colour T-shirts for Teams', 'T-shirt & Cap Print', '👕', 350, 420, '1562157873-818bc0726f68', 'x', 'Quantity', ['10 pcs', '50 pcs'], 0.25],
    ['Round Labels 2 inch (500 pcs)', 'Labels', '🏷️', 950, 1200, '1602599497039-3e98f30adab4', 'x', 'Quantity', ['500 pcs', '1000 pcs'], 0.4],
    ['Company Logo Mug (50 pcs)', 'Mug Print', '☕', 9500, 11500, '1507290243274-299e646b93da', 'x', 'Quantity', ['50 pcs', '100 pcs'], 20],
    ['Wall Calendar', 'Calendar & Diary', '📅', 120, 160, '1642489216436-4c5075b34d53', 'x', 'Quantity', ['50 pcs', '100 pcs'], 0.3],
    ['Mailer Box Set (50 pcs)', 'Boxes', '📦', 2400, 2900, '1595246135406-803418233494', 'x', 'Quantity', ['50 pcs', '100 pcs', '500 pcs'], 5],
    ['Invitation Card with Envelope', 'Cards', '💌', 3600, 4300, '1721176487015-5408ae0e9bc2', 'x', 'Quantity', ['100 pcs', '300 pcs'], 3],
    ['Cosmetic Labels (300 pcs)', 'Labels', '🏷️', 890, 1100, '1627384113743-6bd5a479fffd', 'x', 'Quantity', ['300 pcs', '1000 pcs'], 0.3],
    ['Vintage Sticker Sheet', 'Stickers', '⭐', 250, 320, '1758799012068-9235d4181456', 'x', 'Quantity', ['1 sheet', '10 sheets'], 0.1],
    ['White Sweatshirt Print', 'T-shirt & Cap Print', '👕', 750, 900, '1620799140408-edc6dcb6d633', 'x', 'Size', ['M', 'L', 'XL'], 0.5],
    ['Kraft Wrapping Paper (50 sheets)', 'Tape & Wrap', '🎀', 480, 600, '1695131020621-f10f73442c42', 'x', 'Quantity', ['50 sheets', '100 sheets'], 2],
    ['Gift Box Brown (25 pcs)', 'Boxes', '📦', 1290, 1550, '1577705998148-6da4f3963bc8', 'x', 'Quantity', ['25 pcs', '100 pcs'], 3],
    ['Thank You Cards (100 pcs)', 'Cards', '💌', 550, 700, '1624567881801-a5a85867d990', 'x', 'Quantity', ['100 pcs', '500 pcs', '1000 pcs'], 0.6],
    ['Small Date Calendar', 'Calendar & Diary', '📅', 150, 190, '1611988615248-5d4f0b9ac31e', 'x', 'Quantity', ['50 pcs', '100 pcs'], 0.2],
    ['Open Top Carton (50 pcs)', 'Boxes', '📦', 1350, 1600, '1782405183431-893f08e24b1a', 'x', 'Quantity', ['50 pcs', '100 pcs', '500 pcs'], 6],
    ['Pens, Scale & School Set', 'Stationery', '✏️', 450, 560, '1654931800100-2ecf6eee7c64', 'x', 'Set', ['1 set'], 0.6],
    ['Big Format Poster Print', 'Banner & Sign', '🪧', 60, 80, '1693031630146-568e2f72db0e', 'x', 'Size', ['A2', 'A1', 'A0'], 0.3],
  ]);
  every('packaging');
  Object.assign(window.ROSE_CAT_BN, { 'T-shirt & Cap Print': 'টি-শার্ট, ক্যাপ', 'Mug Print': 'মগ প্রিন্ট', 'Banner & Sign': 'ব্যানার, সাইনবোর্ড', 'Calendar & Diary': 'ক্যালেন্ডার, ডায়েরি' });

  // 9 · BOOKS + ISLAMIC THINGS (00:42 "লাইব্রেরির ভিতরে কোরআন শরীফ, জায়নামাজ, তসবি … নামাজের সাথে মিল"): what Islamic Shombhar sold stands here now
  fill('boighor', {
    tagline: 'কোরআন, জায়নামাজ, তসবিহ, বই', logo: '📖', type: 'Library & Islamic things',
    banners: [
      { title: 'Quran, Prayer Mats & Tasbih', badge: 'For every home', icon: '📖', bg: 'linear-gradient(120deg,#dcfce7,#6ee7b7)', img: 'photo-1609665662783-ac637fd38733' },
      { title: 'Books for Every Age', badge: 'Up to 25% OFF', icon: '📕', bg: 'linear-gradient(120deg,#fef3c7,#fbbf24)', img: 'photo-1495446815901-a7297e633e8d' },
      { title: 'School & Stationery', badge: 'Pens, notebooks, colours', icon: '✏️', bg: 'linear-gradient(120deg,#e0e7ff,#a5b4fc)', img: 'photo-1456735190827-d1262f71b8a3' },
    ],
    categories: [['Quran & Rehal', '📖'], ['Prayer Mats', '🕌'], ['Tasbih & Cap', '📿'], ['Attar', '🌸'], ['Islamic Books', '📚'], ['Novels & Stories', '📕'], ['School & College Books', '🎓'], ['Children', '🧸'], ['English Books', '📘'], ['Stationery', '✏️']],
    sectionTitle: 'Books & Prayer',
    note: 'The Quran and books go wrapped in a clean, strong box. Attar has no alcohol. A copy with damaged or missing pages is changed free.',
  }, [
    ['Al-Quran with Bangla Translation', 'Quran & Rehal', '📖', 1200, 1500, '1542816417-0983c9c9ad53', '', 'Size', ['Medium', 'Large'], 1.2],
    ['Bangla Novel Collection (3 books)', 'Novels & Stories', '📕', 890, 1200, '1550399105-c4db5fb85c18', '', 'Set', ['3 books', '5 books'], 0.9],
    ['Velvet Prayer Mat (Jaynamaz)', 'Prayer Mats', '🕌', 1250, 1650, '1660338183700-12388dc9aa4f', '', 'Colour', ['Red', 'Green', 'Blue'], 0.9],
    ['Wooden Tasbih, 99 Beads', 'Tasbih & Cap', '📿', 350, 500, '1792042992163-edc4952d7283', '', 'Beads', ['33', '99'], 0.1],
    ['Wooden Quran Stand (Rehal)', 'Quran & Rehal', '📖', 750, 990, '1596125160970-6f02eeba00d3', '', 'Size', ['Small', 'Large'], 1],
    ['SSC Math Practice Book', 'School & College Books', '🎓', 380, 480, '1457369804613-52c61a468e7d', '', 'Cover', ['Paperback', 'Hardcover'], 0.6],
    ['Premium Oud Attar 6 ml', 'Attar', '🌸', 650, 850, '1612784642053-15614e602ed7', '', 'Size', ['3 ml', '6 ml', '12 ml'], 0.1],
    ['Children\'s Picture Books (5 books)', 'Children', '🧸', 750, 990, '1781629784120-3c0cc98b233f', '', 'Set', ['3 books', '5 books'], 0.8],
    ['Spiral Notebook, Lined (Khata)', 'Stationery', '📓', 120, 150, '1620275765334-4ed948bb4502', '', 'Pack', ['1 pc', '5 pcs'], 0.4],
    ['Al-Quran, Gold Cover', 'Quran & Rehal', '📖', 950, 1200, '1609599006353-e629aaabfeae', '', 'Size', ['Medium', 'Large'], 1.1],
    ['Pencil Box (12 pcs)', 'Stationery', '✏️', 150, 190, '1760306502820-4cc674e99c0f', '', 'Pack', ['12 pcs'], 0.2],
    ['School Bag, Navy', 'Stationery', '🎒', 1250, 1590, '1553062407-98eeb64c6a62', '', 'Colour', ['Black', 'Grey'], 0.8],
    ['Soft Floral Prayer Mat', 'Prayer Mats', '🕌', 890, 1200, '1591624298055-3cfb0aa676c5', '', 'Colour', ['Blue', 'Maroon'], 0.7],
    ['Hadith Book Set (2 volumes)', 'Islamic Books', '📚', 1450, 1800, '1711986924305-db0fd9807e69', '', 'Set', ['2 volumes'], 1.5],
    ['Pen & Marker Organizer Set', 'Stationery', '✏️', 450, 590, '1456735190827-d1262f71b8a3', '', 'Set', ['1 set'], 0.6],
    ['English Grammar & Vocabulary', 'English Books', '📘', 390, 490, '1541963463532-d68292c34b19', '', 'Cover', ['Paperback', 'Hardcover'], 0.5],
    ['Rose Attar 3 ml', 'Attar', '🌸', 250, 350, '1646149757906-e6e9e9a7c77f', '', 'Size', ['3 ml', '6 ml'], 0.1],
    ['Admission Test Question Bank', 'School & College Books', '🎓', 650, 750, '1517770413964-df8ca61194a6', '', 'Cover', ['Paperback', 'Hardcover'], 0.9],
    ['Classic Story Book (Hardcover)', 'Novels & Stories', '📕', 420, 550, '1513185041617-8ab03f83d6c5', '', 'Cover', ['Paperback', 'Hardcover'], 0.5],
    ['Colour Pencil Set (24)', 'Stationery', '✏️', 320, 420, '1513542789411-b6a5d4f31634', '', 'Pack', ['12', '24'], 0.3],
    ['Seerah: Life of the Prophet ﷺ', 'Islamic Books', '📚', 650, 790, '1543002588-bfa74002ed7e', '', 'Cover', ['Paperback', 'Hardcover'], 0.8],
    ['Musk Attar Collection (3 bottles)', 'Attar', '🌸', 990, 1350, '1669444699729-f55f7cf9f82b', '', 'Set', ['3 bottles'], 0.2],
    ['Grid Notebooks (pack of 3)', 'Stationery', '✏️', 260, 350, '1787640619073-3dcb10c316c4', '', 'Pack', ['3 pcs', '6 pcs'], 0.6],
    ['Quran, Tasbih & Attar Gift Box', 'Quran & Rehal', '🎁', 2490, 3100, '1587617425953-9075d28b8c46', '', 'Set', ['1 box'], 1.8],
    ['HSC Physics Guide', 'School & College Books', '🎓', 520, 650, '1610116306796-6fea9f4fae38', '', 'Cover', ['Paperback', 'Hardcover'], 0.8],
    ['Qaida & Ampara', 'Islamic Books', '📚', 180, 230, '1785064750162-153702b26e70', 'x', 'Cover', ['Paperback', 'Hardcover'], 0.2],
    ['Turkish Prayer Mat', 'Prayer Mats', '🕌', 1690, 2050, '1765454359095-ed30cd9eb6ea', 'x', 'Colour', ['Red', 'Blue'], 1.1],
    ['Kids Islamic Stories', 'Children', '🧸', 350, 420, '1503676260728-1c00da094a0b', 'x', 'Cover', ['Paperback', 'Hardcover'], 0.4],
    ['Black Bead Tasbih', 'Tasbih & Cap', '📿', 550, 690, '1784653547196-fb809ed27f2b', 'x', 'Colour', ['Black'], 0.1],
    ['Detective Thriller Novel', 'Novels & Stories', '📕', 380, 450, '1591951425328-48c1fe7179cd', 'x', 'Cover', ['Paperback', 'Hardcover'], 0.4],
    ['Attar Gift Box (6 bottles)', 'Attar', '🌸', 1890, 2300, '1594125311687-3b1b3eafa9f4', 'x', 'Set', ['6 bottles'], 0.5],
    ['Self-help: Better Habits', 'Novels & Stories', '💡', 350, 450, '1497633762265-9d179a990aa6', 'x', 'Cover', ['Paperback', 'Hardcover'], 0.4],
    ['Bangla Alphabet Book', 'Children', '🧸', 180, 230, '1775884078883-c5b63cd6e963', 'x', 'Cover', ['Paperback', 'Hardcover'], 0.3],
    ['English Reading Book', 'English Books', '📘', 450, 590, '1524995997946-a1c2e315a42f', 'x', 'Cover', ['Paperback', 'Hardcover'], 0.4],
    ['Amber Attar 6 ml', 'Attar', '🌸', 550, 650, '1718466044521-d38654f3ba0a', 'x', 'Size', ['6 ml', '12 ml'], 0.1],
    ['Wooden Blocks for Kids', 'Children', '🧸', 850, 1100, '1535572290543-960a8046f5af', 'x', 'Set', ['1 set'], 1],
    ['Life Skills Book', 'Novels & Stories', '💡', 320, 400, '1604866830893-c13cafa515d5', 'x', 'Cover', ['Paperback', 'Hardcover'], 0.4],
    ['Olive Wood Tasbih', 'Tasbih & Cap', '📿', 450, 560, '1648577773985-aaf649a0d43f', 'x', 'Beads', ['33', '99'], 0.1],
    ['Gel Pen Set (10)', 'Stationery', '✏️', 180, 240, '1654931800100-2ecf6eee7c64', 'x', 'Pack', ['10 pcs'], 0.15],
    ['Colourful Tasbih', 'Tasbih & Cap', '📿', 180, 230, '1756626287699-86f20c0e1dfb', 'x', 'Colour', ['Green', 'Blue', 'Brown'], 0.1],
    ['Marker & Highlighter Pack', 'Stationery', '🖍️', 280, 360, '1774878520736-6cacbcce1b7b', 'x', 'Pack', ['6 pcs', '12 pcs'], 0.2],
    ['White Quran, Gift Edition', 'Quran & Rehal', '📖', 1650, 1990, '1609665662783-ac637fd38733', 'x', 'Colour', ['White', 'Blue'], 1],
    ['Geometry & Drawing Set', 'Stationery', '📐', 250, 310, '1615988938302-bd2a5a7023bc', 'x', 'Set', ['1 set'], 0.3],
    ['Quran Volume Set', 'Quran & Rehal', '📚', 3200, 3900, '1588344093894-84efcf2720f3', 'x', 'Set', ['2 volumes'], 3],
    ['Drawing Pad with Pencil', 'Stationery', '📒', 220, 280, '1772588627475-fd08b4e4d7ce', 'x', 'Size', ['A4', 'A3'], 0.4],
    ['Crayon Colours (24)', 'Stationery', '🖍️', 190, 240, '1786398018361-ddb60e239b3c', 'x', 'Pack', ['12', '24'], 0.3],
    ['Folding Wooden Rehal', 'Quran & Rehal', '📖', 890, 1150, '1586767003402-8ade266deb64', 'x', 'Size', ['Medium', 'Large'], 1.3],
    ['Grey School Backpack', 'Stationery', '🎒', 1450, 1800, '1591534577302-1696205bb2bc', 'x', 'Colour', ['Grey'], 0.9],
    ['School Starter Set', 'Stationery', '✏️', 550, 690, '1631173716529-fd1696a807b0', 'x', 'Set', ['1 set'], 0.9],
    ['Yellow Writing Pencil (12)', 'Stationery', '✏️', 120, 150, '1667687435942-4fdff73a3ed6', 'x', 'Pack', ['12 pcs'], 0.2],
  ]);
  every('books');
  Object.assign(window.ROSE_CAT_BN, { 'Quran & Rehal': 'কোরআন, রেহাল', 'Prayer Mats': 'জায়নামাজ', 'Tasbih & Cap': 'তসবিহ, টুপি', Attar: 'আতর', 'Islamic Books': 'ইসলামিক বই', 'Novels & Stories': 'গল্প, উপন্যাস', 'School & College Books': 'স্কুল-কলেজের বই', Children: 'ছোটদের', 'English Books': 'ইংরেজি বই', Stationery: 'খাতা-কলম' });

  // 6 · COMPUTER SHOP (00:38 "মাউস মাইক্রোফোন ল্যাপটপে চার্জার পাওয়ার কেসিং ল্যাপটপ …")
  fill('bytebuild', {
    __pk: 'appliance', tagline: 'ল্যাপটপ, পিসি, পার্টস, এক্সেসরিজ', logo: '💻', type: 'Computer & accessories',
    banners: [
      { title: 'Laptops & Ready-made PCs', badge: 'Up to 15% OFF', icon: '💻', bg: 'linear-gradient(120deg,#e2e8f0,#94a3b8)', img: 'photo-1587831990711-23ca6441447b' },
      { title: 'Every Part to Build Your PC', badge: 'We fit it free', icon: '🧩', bg: 'linear-gradient(120deg,#cffafe,#22d3ee)', img: 'photo-1769773724495-5103f0ee108f' },
      { title: 'Mouse, Mic, Charger, Cable', badge: 'From 190 Tk', icon: '🖱️', bg: 'linear-gradient(120deg,#fef9c3,#fde047)', img: 'photo-1768839719877-c280c9a3633f' },
    ],
    trust: ['🛡️ Warranty card with it', '🔧 Free PC fitting', '🚚 1-2 days in Dhaka', '💵 Cash on delivery'],
    categories: [['Laptops', '💻'], ['Desktop PC', '🖥️'], ['Monitors', '🖥️'], ['Processor & Motherboard', '🧠'], ['RAM & Storage', '💾'], ['Graphics Cards', '🎮'], ['Casing & Power Supply', '⚡'], ['Keyboard & Mouse', '⌨️'], ['Microphone & Headphone', '🎙️'], ['Charger & Cable', '🔌'], ['Printers', '🖨️'], ['Webcam & WiFi', '📷']],
    sectionTitle: 'Computer & Parts',
    note: 'Tell us your budget and what you do; we pick parts that work together and fit the PC free. Warranty card and invoice come with every item.',
  }, [
    ['Laptop 15 inch Core i5', 'Laptops', '💻', 58900, 64900, '1541807084-5c52b6b3adef', '', 'Memory', ['8GB', '16GB'], 2.2],
    ['Gaming PC, Ready Built', 'Desktop PC', '🖥️', 89900, 99900, '1587202372775-e229f172b9d7', '', 'Memory', ['16GB', '32GB'], 12],
    ['24 inch Full HD Monitor', 'Monitors', '🖥️', 14900, 16900, '1587831990711-23ca6441447b', '', 'Size', ['22 inch', '24 inch', '27 inch'], 4.5],
    ['Intel Core i5 Processor', 'Processor & Motherboard', '🧠', 17500, 18900, '1758159234917-0c76ccd29051', '', 'Type', ['Boxed'], 0.3],
    ['RTX Graphics Card 8GB', 'Graphics Cards', '🎮', 42500, 45900, '1624701928517-44c8ac49d93c', '', 'Memory', ['8GB', '12GB'], 1.4],
    ['Wireless Mouse', 'Keyboard & Mouse', '🖱️', 550, 750, '1615663245857-ac93bb7c39e7', '', 'Colour', ['Black'], 0.2],
    ['750W Power Supply', 'Casing & Power Supply', '⚡', 7900, 9200, '1675893857450-783969c8922f', '', 'Watt', ['550W', '650W', '750W'], 2.4],
    ['White Gaming Casing', 'Casing & Power Supply', '🖥️', 6900, 7900, '1769773724495-5103f0ee108f', '', 'Colour', ['White', 'Black'], 7],
    ['Studio Microphone for PC', 'Microphone & Headphone', '🎙️', 3490, 4200, '1660631228116-b3643559f611', '', 'Set', ['Mic + stand', 'Mic only'], 1.4],
    ['Laptop Charger', 'Charger & Cable', '🔌', 1450, 1800, '1727885796960-70a0adfe40ef', '', 'Watt', ['45W', '65W', '90W'], 0.4],
    ['512GB NVMe SSD', 'RAM & Storage', '💾', 4200, 4900, '1677086586945-ef95ab632232', '', 'Storage', ['256GB', '512GB', '1TB'], 0.1],
    ['All-in-one Printer', 'Printers', '🖨️', 18900, 21900, '1612815154858-60aa4c59eaa6', '', 'Type', ['Colour', 'Black & white'], 9],
    ['HD Webcam with Mic', 'Webcam & WiFi', '📷', 3250, 3990, '1623949556303-b0d17d198863', '', 'Colour', ['Grey', 'Black'], 0.3],
    ['Mechanical Keyboard', 'Keyboard & Mouse', '⌨️', 2450, 2990, '1635987391914-cb84b567e68f', '', 'Colour', ['Black', 'White'], 1],
    ['16GB DDR4 RAM', 'RAM & Storage', '💾', 4300, 4800, '1541029071515-84cc54f84dc5', '', 'Memory', ['8GB', '16GB', '32GB'], 0.1],
    ['Gaming Headphone with Mic', 'Microphone & Headphone', '🎧', 2290, 2790, '1618366712010-f4ae9c647dcb@0.72', '', 'Colour', ['Black'], 0.5],
    ['B760M Motherboard', 'Processor & Motherboard', '🧩', 13900, 14900, '1517077304055-6e89abbf09b0', '', 'Type', ['DDR4', 'DDR5'], 1.2],
    ['WiFi Router 4 Antenna', 'Webcam & WiFi', '📶', 2350, 2850, '1733810763720-4c83af0668ea', '', 'Speed', ['300 Mbps', '1200 Mbps'], 0.6],
    ['Office Desktop Set', 'Desktop PC', '🖥️', 42900, 47900, '1551739440-5dd934d3a94a', '', 'Memory', ['8GB', '16GB'], 14],
    ['Pen Drive 64GB', 'RAM & Storage', '💾', 650, 800, '1551818014-7c8ace9c1b5c', '', 'Storage', ['32GB', '64GB', '128GB'], 0.1],
    ['1TB Hard Disk', 'RAM & Storage', '💾', 4600, 5200, '1601737487795-dab272f52420', '', 'Storage', ['500GB', '1TB', '2TB'], 0.7],
    ['Slim Laptop for Study', 'Laptops', '💻', 42900, 48900, '1484788984921-03950022c9ef', 'x', 'Memory', ['8GB', '16GB'], 2],
    ['RGB Gaming Casing', 'Casing & Power Supply', '🖥️', 5900, 6900, '1719927604476-dc404b85358f', 'x', 'Colour', ['Black'], 7],
    ['Curved Gaming Monitor 27 inch', 'Monitors', '🖥️', 28500, 31500, '1547658718-1cdaa0852790', 'x', 'Speed', ['144 Hz', '165 Hz'], 6],
    ['Triple Fan Graphics Card', 'Graphics Cards', '🎮', 68900, 74900, '1762838362452-fea83ce9c34c', 'x', 'Memory', ['12GB', '16GB'], 1.8],
    ['Gold Rated Power Supply', 'Casing & Power Supply', '⚡', 9900, 11500, '1716062890647-60feae0609d0', 'x', 'Watt', ['850W', '1000W'], 2.8],
    ['Slim White Keyboard', 'Keyboard & Mouse', '⌨️', 1250, 1600, '1511467687858-23d96c32e4ae', 'x', 'Colour', ['White'], 0.7],
    ['Keyboard & Mouse Set', 'Keyboard & Mouse', '⌨️', 1450, 1800, '1768839719877-c280c9a3633f', 'x', 'Colour', ['White', 'Black'], 0.8],
    ['USB WiFi Receiver', 'Webcam & WiFi', '📶', 590, 750, '1785175861969-b4518b2eaaa6', 'x', 'Speed', ['300 Mbps', '1300 Mbps'], 0.1],
    ['AMD Ryzen 5 Processor', 'Processor & Motherboard', '🧠', 15900, 16900, '1672165407773-20262ff6ab13', 'x', 'Type', ['Boxed'], 0.3],
    ['32GB DDR5 RAM Kit', 'RAM & Storage', '💾', 11900, 12900, '1760708626495-91e1415be067', 'x', 'Memory', ['32GB'], 0.2],
    ['Meeting Webcam Wide', 'Webcam & WiFi', '📷', 7900, 9200, '1760348213920-d2a90ed705fd', 'x', 'Colour', ['Black'], 0.4],
    ['Mini SSD for Laptop', 'RAM & Storage', '💾', 3600, 4200, '1720048170996-40507a45c720', 'x', 'Storage', ['256GB', '512GB'], 0.1],
    ['Colour Ink Printer', 'Printers', '🖨️', 14900, 17500, '1710857679450-ecd7945dd4bd', 'x', 'Type', ['Colour'], 6],
    ['USB Data Cable', 'Charger & Cable', '🔌', 190, 250, '1639675960002-2f414c58ed79', 'x', 'Length', ['1 m', '2 m'], 0.1],
    ['Dual Fan Graphics Card', 'Graphics Cards', '🎮', 28900, 32900, '1591488320449-011701bb6704', 'x', 'Memory', ['6GB', '8GB'], 1.1],
    ['Desk Microphone, Retro', 'Microphone & Headphone', '🎙️', 2650, 3200, '1772030828446-9e8531d25e7b', 'x', 'Colour', ['Black'], 0.9],
    ['Black Tower Casing', 'Casing & Power Supply', '🖥️', 3900, 4600, '1660855551740-4474188debdb', 'x', 'Colour', ['Black'], 6.5],
    ['Laptop with Bright Keyboard', 'Laptops', '💻', 72900, 81900, '1525547719571-a2d4ac8945e2', 'x', 'Memory', ['16GB'], 2],
    ['Yellow Fan Power Supply', 'Casing & Power Supply', '⚡', 3900, 4600, '1753557346289-7f7bd0576d05', 'x', 'Watt', ['450W', '550W'], 2],
  ]);
  every(window.ROSE_KIND_OF.bytebuild);
  Object.assign(window.ROSE_CAT_BN, { 'Desktop PC': 'ডেস্কটপ পিসি', 'Processor & Motherboard': 'প্রসেসর, মাদারবোর্ড', 'RAM & Storage': 'র‍্যাম, এসএসডি', 'Graphics Cards': 'গ্রাফিক্স কার্ড', 'Casing & Power Supply': 'কেসিং, পাওয়ার সাপ্লাই', 'Keyboard & Mouse': 'কিবোর্ড, মাউস', 'Microphone & Headphone': 'মাইক, হেডফোন', 'Charger & Cable': 'চার্জার, কেবল', Printers: 'প্রিন্টার', 'Webcam & WiFi': 'ওয়েবক্যাম, ওয়াইফাই' });

  // 8 · WATCHES and what people match with them (00:40 "ঘড়ি এনালগ ডিজিটাল, সানগ্লাস, বডি স্প্রে সেন্ট আতর, আংটি, গলার চেইন, লকেট আলা চেইন")
  fill('dapperclub', {
    tagline: 'ঘড়ি, সানগ্লাস, আংটি, চেইন, সেন্ট', logo: '⌚', type: 'Watches, rings & perfume',
    banners: [
      { title: 'Watches for Every Day', badge: 'Up to 25% OFF', icon: '⌚', bg: 'linear-gradient(120deg,#f5f0e8,#d4a373)', img: 'photo-1620625515032-6ed0c1790c75' },
      { title: 'Sunglasses of Many Shapes', badge: 'From 750 Tk', icon: '🕶️', bg: 'linear-gradient(120deg,#e7e5e4,#a8a29e)', img: 'photo-1608539733292-190446b22b83' },
      { title: 'Rings, Chains & Perfume', badge: 'Match with your watch', icon: '💍', bg: 'linear-gradient(120deg,#fef3c7,#fbbf24)', img: 'photo-1656428361240-47e1737b7dce' },
    ],
    trust: ['🎁 Comes in a gift box', '🔁 7-day change', '🚚 1-2 days in Dhaka', '💵 Cash on delivery'],
    categories: [['Analog Watches', '⌚'], ['Digital & Smart Watches', '📟'], ['Sunglasses', '🕶️'], ['Rings', '💍'], ['Neck Chains & Lockets', '📿'], ['Perfume & Attar', '🧴'], ['Wallets', '👛'], ['Bags', '👜'], ['Gift Sets', '🎁']],
    sectionTitle: 'Match Your Look',
    note: 'Everything goes in a small gift box. For a ring, write your finger size in the order note; a wrong size is changed.',
  }, [
    ['Leather Strap Chronograph Watch', 'Analog Watches', '⌚', 3490, 4490, '1524805444758-089113d48a6d', '', 'Colour', ['Brown', 'Black'], 0.3],
    ['Digital Steel Watch', 'Digital & Smart Watches', '⌚', 1890, 2390, '1684823026928-a4c4e160bec2', '', 'Colour', ['Silver', 'Gold'], 0.2],
    ['Black Classic Sunglasses', 'Sunglasses', '🕶️', 890, 1190, '1572635196237-14b3f281503f', '', 'Colour', ['Black', 'Brown'], 0.2],
    ['Silver Stone Ring', 'Rings', '💍', 650, 850, '1589674781759-c21c37956a44', '', 'Size', ['18', '20', '22'], 0.05],
    ['Gold Colour Locket Chain', 'Neck Chains & Lockets', '📿', 790, 990, '1656428361240-47e1737b7dce', '', 'Length', ['18 inch', '22 inch'], 0.05],
    ['Men\'s Perfume (Scent) 100 ml', 'Perfume & Attar', '🧴', 1450, 1800, '1761329842950-f3551938e4da', '', 'Size', ['50 ml', '100 ml'], 0.4],
    ['Silver Steel Chain Watch', 'Analog Watches', '⌚', 4290, 5190, '1547996160-81dfa63595aa', '', 'Colour', ['Silver', 'Two tone'], 0.3],
    ['Brown Leather Wallet', 'Wallets', '👛', 990, 1290, '1624538000860-24716b9050f2', '', 'Colour', ['Brown', 'Black'], 0.2],
    ['Smart Watch with Call', 'Digital & Smart Watches', '⌚', 3290, 4190, '1579586337278-3befd40fd17a', '', 'Colour', ['Black', 'Silver'], 0.3],
    ['Round Frame Sunglasses', 'Sunglasses', '🕶️', 990, 1290, '1587310311582-aa7610e90826', '', 'Colour', ['Brown', 'Black'], 0.2],
    ['Men\'s Band Ring', 'Rings', '💍', 450, 590, '1620968867360-5cda83d2bffd', '', 'Size', ['20', '22', '24'], 0.05],
    ['Blue Stone Locket Chain', 'Neck Chains & Lockets', '📿', 1150, 1450, '1599643477877-530eb83abc8e', '', 'Length', ['20 inch', '24 inch'], 0.05],
    ['Attar Set (3 bottles)', 'Perfume & Attar', '🌸', 990, 1290, '1669444699729-f55f7cf9f82b', '', 'Set', ['1 bottle', '3 bottles'], 0.2],
    ['Fitness Band Watch', 'Digital & Smart Watches', '⌚', 1290, 1690, '1575311373937-040b8e1fd5b6', '', 'Colour', ['Black', 'Red'], 0.1],
    ['White Dial Slim Watch', 'Analog Watches', '⌚', 2290, 2890, '1620625515032-6ed0c1790c75', '', 'Colour', ['White', 'Black'], 0.2],
    ['Body Spray for Men', 'Perfume & Attar', '🧴', 420, 520, '1637834961664-a11eccff9fe2', '', 'Size', ['100 ml', '150 ml'], 0.3],
    ['Gold Rim Sunglasses', 'Sunglasses', '🕶️', 1290, 1650, '1511499767150-a48a237f0083', '', 'Colour', ['Gold', 'Silver'], 0.2],
    ['Thin Gold Chain (3 sizes)', 'Neck Chains & Lockets', '📿', 590, 750, '1662434923031-b9bf1b6c10e2', '', 'Length', ['16 inch', '18 inch', '22 inch'], 0.05],
    ['Shoes, Belt & Wallet Gift Set', 'Gift Sets', '🎁', 3990, 4890, '1637868796504-32f45a96d5a0', '', 'Set', ['1 set'], 0.8],
    ['Black Leather Wallet', 'Wallets', '👛', 890, 1150, '1579014134953-1580d7f123f3', '', 'Colour', ['Black'], 0.2],
    ['Couple Ring Pair', 'Rings', '💍', 890, 1150, '1550368566-f9cc32d7392d', 'x', 'Set', ['2 rings'], 0.05],
    ['Beach Sunglasses', 'Sunglasses', '🕶️', 750, 950, '1566421966482-ad8076104d8e', 'x', 'Colour', ['Black', 'Green'], 0.2],
    ['Black Dial Sports Watch', 'Analog Watches', '⌚', 2690, 3390, '1622434641406-a158123450f9', 'x', 'Colour', ['Black'], 0.3],
    ['Silver Square Locket', 'Neck Chains & Lockets', '📿', 950, 1190, '1589128777073-263566ae5e4d', 'x', 'Length', ['18 inch'], 0.05],
    ['Ladies Perfume Set', 'Perfume & Attar', '🧴', 1890, 2350, '1622618991746-fe6004db3a47', 'x', 'Set', ['2 bottles'], 0.6],
    ['White Sports Smart Watch', 'Digital & Smart Watches', '⌚', 2290, 2890, '1660844817855-3ecc7ef21f12', 'x', 'Colour', ['White', 'Black'], 0.2],
    ['Diamond Cut Ring', 'Rings', '💍', 1250, 1590, '1613945407943-59cd755fd69e', 'x', 'Size', ['16', '18', '20'], 0.05],
    ['White Frame Sunglasses', 'Sunglasses', '🕶️', 1190, 1490, '1577803645773-f96470509666', 'x', 'Colour', ['White', 'Brown'], 0.2],
    ['Slim Card Holder', 'Wallets', '👛', 590, 750, '1666722643235-566708f4142d', 'x', 'Colour', ['Brown', 'Black'], 0.1],
    ['Glass Bottle Attar', 'Perfume & Attar', '🌸', 650, 850, '1615634260167-c8cdede054de', 'x', 'Size', ['6 ml', '12 ml'], 0.1],
    ['Brown Leather Chronograph', 'Analog Watches', '⌚', 3890, 4690, '1542496658-e33a6d0d50f6', 'x', 'Colour', ['Brown'], 0.3],
    ['Two Line Pendant Chain', 'Neck Chains & Lockets', '📿', 690, 890, '1720528347713-803c714e9d09', 'x', 'Length', ['18 inch'], 0.05],
    ['Black Mesh Smart Watch', 'Digital & Smart Watches', '⌚', 3690, 4490, '1612101678636-69a6daeb076e', 'x', 'Colour', ['Black'], 0.3],
    ['Brown Sling Bag', 'Bags', '👜', 1550, 1950, '1600857062241-98e5dba7f214', 'x', 'Colour', ['Brown', 'Black'], 0.5],
    ['Amber Attar 6 ml', 'Perfume & Attar', '🌸', 550, 690, '1646149757906-e6e9e9a7c77f', 'x', 'Size', ['3 ml', '6 ml'], 0.1],
    ['Grey Office Satchel', 'Bags', '👜', 2650, 3300, '1605733513597-a8f8341084e6', 'x', 'Colour', ['Grey'], 0.9],
    ['Gold Flower Bracelet', 'Neck Chains & Lockets', '📿', 850, 1090, '1758995115560-59c10d6cc28f', 'x', 'Size', ['Free size'], 0.05],
  ]);
  every('accessories');
  Object.assign(window.ROSE_CAT_BN, { 'Analog Watches': 'এনালগ ঘড়ি', 'Digital & Smart Watches': 'ডিজিটাল ঘড়ি', Sunglasses: 'সানগ্লাস', Rings: 'আংটি', 'Neck Chains & Lockets': 'গলার চেইন, লকেট', 'Perfume & Attar': 'সেন্ট, আতর', Wallets: 'মানিব্যাগ', Bags: 'ব্যাগ', 'Gift Sets': 'গিফট সেট' });

  // 7 · FOOD (Dec 27 2026: 00:38 "রেস্টুরেন্টের আরো অনেক খাবার", 00:50 "বিভিন্ন ধরনের পিঠা", 00:53 "মিষ্টি জিলাপি রসমালাই", 00:54 "চকলেট প্যাকেট, কেজি হিসেবে খুচরা, বাচ্চাদের", 00:55 no people in any picture). Halal items only.
  fill('foodbazaar', {
    tagline: 'খাবার, পিঠা, মিষ্টি, চকলেট', logo: '🍽️', type: 'Food, pitha, sweets & chocolate',
    banners: [
      { title: 'Biryani, Kebab & Burger, Hot to Your Door', badge: 'Up to 20% OFF', icon: '🍛', bg: 'linear-gradient(120deg,#ffedd5,#fdba74)', img: 'photo-1589302168068-964664d93dc0' },
      { title: 'Homemade Pitha of Many Kinds', badge: 'From 20 Tk', icon: '🍘', bg: 'linear-gradient(120deg,#fef3c7,#fcd34d)', img: 'photo-1727018427695-35a6048c91e7' },
      { title: 'Sweets, Doi & Hot Jilapi', badge: 'Fresh every day', icon: '🍮', bg: 'linear-gradient(120deg,#ffe4e6,#fda4af)', img: 'photo-1681476747916-8a8fc7e2001e' },
      { title: 'Chocolate: Packet, Loose & Gift Box', badge: 'By weight too', icon: '🍫', bg: 'linear-gradient(120deg,#f5e6da,#c8a78a)', img: 'photo-1687795097254-f019f9d7fd17' },
    ],
    trust: ['🔥 Made after your order', '🛵 30-45 minutes in Dhaka', '✅ 100% halal', '💵 Cash on delivery'],
    categories: [['Rice & Biryani', '🍛'], ['Kebab & Grill', '🍢'], ['Burger & Sandwich', '🍔'], ['Pizza & Pasta', '🍕'], ['Fried Chicken', '🍗'], ['Noodles & Soup', '🍜'], ['Curry, Fish & Roti', '🐟'], ['Snacks', '🥟'], ['Pitha', '🍘'], ['Sweets', '🍮'], ['Chocolate & Candy', '🍫'], ['Biscuits, Chips & Chanachur', '🍪'], ['Ice Cream & Desserts', '🍨'], ['Cakes', '🎂'], ['Drinks', '🥤']],
    sectionTitle: 'Popular Today',
    note: 'Hot food goes inside Dhaka in 30-45 minutes. Dry pitha, sweets, chocolate and chanachur can go all over Bangladesh by courier.',
  }, [
    ['Chicken Biryani', 'Rice & Biryani', '🍛', 260, 300, '1589302168068-964664d93dc0', '', 'Plate', ['Half', 'Full'], 0.6],
    ['Bhapa Pitha', 'Pitha', '🍘', 40, 50, '1716801551616-c458ec2a9b92', '', 'Pack', ['1 pc', '5 pcs', '10 pcs'], 0.2],
    ['Rasmalai', 'Sweets', '🍮', 420, 480, '1708782343877-fc452a98eb02', '', 'Weight', ['500 g', '1 kg', '2 kg'], 0.6],
    ['Classic Beef Burger', 'Burger & Sandwich', '🍔', 220, 280, '1568901346375-23c9450c58cd', '', 'Size', ['Single', 'Double'], 0.3],
    ['Chocolate Gift Box', 'Chocolate & Candy', '🍫', 1150, 1390, '1687795097254-f019f9d7fd17', '', 'Pack', ['12 pcs', '24 pcs'], 0.4],
    ['Mixed Kebab Platter', 'Kebab & Grill', '🍢', 690, 820, '1555939594-58d7cb561ad1', '', 'Plate', ['For 2', 'For 4'], 0.9],
    ['Hot Jilapi', 'Sweets', '🥨', 240, 280, '1778448806371-b55a71bf9a35', '', 'Weight', ['500 g', '1 kg', '2 kg'], 0.5],
    ['Cheese Pizza 10 inch', 'Pizza & Pasta', '🍕', 549, 699, '1513104890138-7c749659a591', '', 'Size', ['8 inch', '10 inch', '12 inch'], 0.7],
    ['Patishapta Pitha', 'Pitha', '🌯', 50, 60, '1603076861324-83b21568ef02@0.85', '', 'Pack', ['1 pc', '5 pcs', '10 pcs'], 0.2],
    ['Chicken Chowmein', 'Noodles & Soup', '🍜', 240, 290, '1585032226651-759b368d7246', '', 'Plate', ['Half', 'Full'], 0.5],
    ['Roshogolla', 'Sweets', '⚪', 320, 360, '1714799263412-2e0c1f875959', '', 'Weight', ['500 g', '1 kg', '2 kg'], 1],
    ['Loose Chocolate by Weight', 'Chocolate & Candy', '🍫', 390, 460, '1599599810769-bcde5a160d32', '', 'Weight', ['250 g', '500 g', '1 kg'], 0.3],
    ['Fried Chicken Platter', 'Fried Chicken', '🍗', 350, 420, '1569058242253-92a9c755a0ec', '', 'Pack', ['4 pcs', '8 pcs'], 0.6],
    ['Fuchka (8 pcs)', 'Snacks', '🥟', 80, 100, '1708782340380-a1615fb5b250', '', 'Plate', ['1 plate', '2 plates'], 0.3],
    ['Chicken Shawarma Roll', 'Kebab & Grill', '🌯', 180, 220, '1676300187013-7540d4e9440d', '', 'Size', ['Regular', 'Large'], 0.3],
    ['Puli Pitha, Fried', 'Pitha', '🥟', 60, 75, '1727018427695-35a6048c91e7', '', 'Pack', ['4 pcs', '10 pcs'], 0.3],
    ['Kids Lollipop Pack', 'Chocolate & Candy', '🍭', 120, 150, '1784972656574-7cf6d23e88d1', '', 'Pack', ['20 pcs', '50 pcs'], 0.3],
    ['Naan with Chicken Curry', 'Curry, Fish & Roti', '🫓', 280, 340, '1565557623262-b51c2513a641', '', 'Plate', ['1 plate', '2 plates'], 0.6],
    ['Gulab Jamun', 'Sweets', '🟤', 340, 390, '1681476747916-8a8fc7e2001e', '', 'Weight', ['500 g', '1 kg', '2 kg'], 1],
    ['Spicy Chanachur', 'Biscuits, Chips & Chanachur', '🥜', 120, 150, '1673702535620-5a105840040f', '', 'Weight', ['250 g', '500 g', '1 kg'], 0.25],
    ['Kacchi Biryani', 'Rice & Biryani', '🍛', 380, 420, '1631515243349-e0cb75fb8d3a', '', 'Plate', ['Half', 'Full'], 0.7],
    ['Chitoi Pitha', 'Pitha', '⚪', 20, 25, '1741376509580-b108489411ae', '', 'Pack', ['1 pc', '5 pcs', '10 pcs'], 0.1],
    ['Mishti Doi (Clay Cup)', 'Sweets', '🍶', 60, 75, '1736752346246-61f4daedfde0', '', 'Size', ['Cup', '500 g', '1 kg'], 0.2],
    ['Double Cheese Burger', 'Burger & Sandwich', '🍔', 320, 380, '1572802419224-296b0aeee0d9', '', 'Size', ['Double', 'Triple'], 0.4],
    ['Bhuna Khichuri with Beef', 'Rice & Biryani', '🍚', 290, 340, '1772469597765-ff29d5616fb7', '', 'Plate', ['Half', 'Full'], 0.6],
    ['Red Sauce Pasta', 'Pizza & Pasta', '🍝', 250, 300, '1621996346565-e3dbc646d9a9', '', 'Plate', ['Half', 'Full'], 0.4],
    ['Vegetable Fried Rice', 'Rice & Biryani', '🍚', 220, 260, '1788603907442-253dd51b1aec', '', 'Plate', ['Half', 'Full'], 0.5],
    ['Samosa (4 pcs)', 'Snacks', '🥟', 80, 100, '1601050690597-df0568f70950', '', 'Pack', ['4 pcs', '10 pcs'], 0.3],
    ['Hilsa Curry (Ilish)', 'Curry, Fish & Roti', '🐟', 420, 490, '1654863404432-cac67587e25d', '', 'Plate', ['1 pc', '4 pcs'], 0.4],
    ['Chocolate Birthday Cake', 'Cakes', '🎂', 650, 750, '1606983340126-99ab4feaa64a', '', 'Weight', ['1 lb', '2 lb', '3 lb'], 0.6],
    ['Milk Chocolate Bar', 'Chocolate & Candy', '🍫', 180, 220, '1614088685112-0a760b71a3c8', '', 'Weight', ['100 g', '200 g'], 0.1],
    ['Ice Cream Cone', 'Ice Cream & Desserts', '🍦', 90, 110, '1705103654884-cbd03d95761a', '', 'Flavour', ['Vanilla', 'Chocolate', 'Strawberry'], 0.2],
    ['Iced Latte', 'Drinks', '🥤', 180, 220, '1461023058943-07fcbe16d735', '', 'Size', ['Regular', 'Large'], 0.4],
    ['Dudh Puli Pitha', 'Pitha', '🥣', 120, 150, '1710354473051-5c33cc333406', 'x', 'Size', ['Bowl', '1 kg'], 0.5],
    ['Sandesh, Two Kinds', 'Sweets', '🍬', 560, 640, '1695568181363-af5c78f4d059', 'x', 'Weight', ['500 g', '1 kg', '2 kg'], 0.5],
    ['Wrapped Toffee by Weight', 'Chocolate & Candy', '🍬', 260, 320, '1633057167397-150d8e714546', 'x', 'Weight', ['250 g', '500 g', '1 kg'], 0.3],
    ['Whole Grilled Chicken', 'Kebab & Grill', '🍗', 650, 750, '1762154194962-cccc677be031', 'x', 'Size', ['Half', 'Full'], 1.2],
    ['Teler Pitha', 'Pitha', '🥮', 30, 40, '1665833613236-7c1d087463b1', 'x', 'Pack', ['1 pc', '5 pcs', '10 pcs'], 0.1],
    ['Assorted Sweets Box', 'Sweets', '🎁', 690, 820, '1758910536889-43ce7b3199fd', 'x', 'Weight', ['500 g', '1 kg', '2 kg'], 1],
    ['Mini Chocolate Packets', 'Chocolate & Candy', '🍫', 350, 420, '1790338695814-8b8d9b871c8b', 'x', 'Pack', ['30 pcs', '60 pcs'], 0.5],
    ['BBQ Chicken Wings', 'Fried Chicken', '🍗', 290, 340, '1567620832903-9fc6debc209f', 'x', 'Pack', ['6 pcs', '12 pcs'], 0.4],
    ['Nokshi Puli Pitha', 'Pitha', '🥟', 45, 55, '1617622163466-d1d56ec8b127', 'x', 'Pack', ['1 pc', '5 pcs', '10 pcs'], 0.2],
    ['Chomchom', 'Sweets', '🟠', 360, 410, '1666190092159-3171cf0fbb12', 'x', 'Weight', ['500 g', '1 kg', '2 kg'], 1],
    ['Nut Chocolate Slab', 'Chocolate & Candy', '🍫', 420, 490, '1627647227768-705244233b56', 'x', 'Weight', ['250 g', '500 g', '1 kg'], 0.3],
    ['Thai Soup', 'Noodles & Soup', '🍲', 180, 220, '1605909388460-74ec8b204127', 'x', 'Size', ['1:1', '1:3'], 0.4],
    ['Seekh Kebab with Rice', 'Kebab & Grill', '🍢', 420, 490, '1771285119408-04cca3b35036', 'x', 'Plate', ['1 plate', '2 plates'], 0.6],
    ['Narkel Naru', 'Pitha', '🥥', 280, 330, '1676364000063-a5912b67686f', 'x', 'Weight', ['250 g', '500 g', '1 kg'], 0.3],
    ['Kalojam', 'Sweets', '🟤', 350, 400, '1695568180070-8b5acead5cf4', 'x', 'Weight', ['500 g', '1 kg', '2 kg'], 1],
    ['Candy Twist Lollipop', 'Chocolate & Candy', '🍭', 60, 80, '1687499466474-df90c4d7a54a', 'x', 'Pack', ['1 pc', '5 pcs'], 0.1],
    ['Chocolate Chip Biscuits', 'Biscuits, Chips & Chanachur', '🍪', 260, 320, '1590400926865-1c70a2586bb5', 'x', 'Weight', ['250 g', '500 g', '1 kg'], 0.3],
    ['Steamed Chicken Momo', 'Snacks', '🥟', 160, 200, '1638502338747-f7f368214cce', 'x', 'Pack', ['6 pcs', '12 pcs'], 0.3],
    ['Chicken Pizza 12 inch', 'Pizza & Pasta', '🍕', 799, 950, '1565299624946-b28f40a0ae38', 'x', 'Size', ['8 inch', '10 inch', '12 inch'], 0.9],
    ['Bhapa Puli in Milk', 'Pitha', '🥣', 140, 170, '1647363556532-d3c4cf734fe0', 'x', 'Size', ['Bowl', '1 kg'], 0.5],
    ['Gajar Halwa', 'Sweets', '🥕', 320, 380, '1517244683847-7456b63c5969', 'x', 'Weight', ['500 g', '1 kg', '2 kg'], 0.5],
    ['Heart Chocolate Box', 'Chocolate & Candy', '💝', 650, 790, '1656821991459-ae723d90d648', 'x', 'Pack', ['6 pcs', '12 pcs'], 0.2],
    ['Potato Chips', 'Biscuits, Chips & Chanachur', '🥔', 90, 110, '1740993384870-0793845268e6', 'x', 'Weight', ['100 g', '250 g'], 0.1],
    ['Til er Moa', 'Pitha', '🟤', 220, 260, '1610508500445-a4592435e27e', 'x', 'Weight', ['250 g', '500 g', '1 kg'], 0.3],
    ['French Fries', 'Snacks', '🍟', 120, 150, '1518013431117-eb1465fa5752', 'x', 'Size', ['Regular', 'Large'], 0.2],
    ['Morog Polao', 'Rice & Biryani', '🍛', 300, 350, '1697155406055-2db32d47ca07', 'x', 'Plate', ['Half', 'Full'], 0.6],
    ['Chicken Club Sandwich', 'Burger & Sandwich', '🥪', 190, 230, '1528735602780-2552fd46c7af', 'x', 'Pack', ['1 pc', '2 pcs'], 0.3],
    ['Doi Bora', 'Sweets', '🥣', 120, 150, '1652465485624-be97a5074683', 'x', 'Plate', ['1 plate', '2 plates'], 0.3],
    ['Mixed Wrapped Candy', 'Chocolate & Candy', '🍬', 220, 270, '1619471954205-3303b9b2da87', 'x', 'Weight', ['250 g', '500 g', '1 kg'], 0.3],
    ['Egg Noodles', 'Noodles & Soup', '🍜', 180, 220, '1612929633738-8fe44f7ec841', 'x', 'Plate', ['Half', 'Full'], 0.4],
    ['Crispy Chicken Bucket', 'Fried Chicken', '🍗', 690, 790, '1764018292116-003fd7d1a0ba', 'x', 'Pack', ['8 pcs', '12 pcs'], 1.1],
    ['Fried Fish', 'Curry, Fish & Roti', '🐟', 320, 380, '1652954008429-ce394eacbd7f', 'x', 'Pack', ['1 pc', '2 pcs'], 0.4],
    ['Soft Donuts', 'Ice Cream & Desserts', '🍩', 280, 340, '1551024601-bec78aea704b', 'x', 'Pack', ['3 pcs', '6 pcs'], 0.3],
    ['Jhuri Bhaja', 'Biscuits, Chips & Chanachur', '🥜', 110, 140, '1675081548482-94dc75fe4f21', 'x', 'Weight', ['250 g', '500 g', '1 kg'], 0.25],
    ['Baklava', 'Sweets', '🍯', 890, 1050, '1617806501553-d3a6a3a7b227', 'x', 'Weight', ['500 g', '1 kg', '2 kg'], 0.5],
    ['Aloo Singara', 'Snacks', '🥟', 60, 80, '1772729996007-40bad08b3c40', 'x', 'Pack', ['4 pcs', '10 pcs'], 0.3],
    ['Butter Naan', 'Curry, Fish & Roti', '🫓', 40, 50, '1683533746199-9e3920bf3eab', 'x', 'Pack', ['1 pc', '4 pcs'], 0.1],
    ['Mango Pickle (Achar)', 'Biscuits, Chips & Chanachur', '🥭', 250, 300, '1589135233689-d56032e9680a', 'x', 'Weight', ['250 g', '500 g', '1 kg'], 0.4],
    ['Ice Cream Sundae', 'Ice Cream & Desserts', '🍨', 190, 230, '1597249536924-b226b1a1259d', 'x', 'Flavour', ['Vanilla', 'Strawberry'], 0.3],
    ['Chicken Corn Soup', 'Noodles & Soup', '🍲', 160, 190, '1665593998976-d957f2827fe7', 'x', 'Size', ['1:1', '1:3'], 0.4],
    ['Cupcakes', 'Cakes', '🧁', 480, 550, '1486427944299-d1955d23e34d', 'x', 'Pack', ['6 pcs', '12 pcs'], 0.5],
    ['Bangla Thali Set Menu', 'Rice & Biryani', '🍱', 290, 340, '1743674453123-93356ade2891', 'x', 'Plate', ['1 plate', '2 plates'], 0.8],
    ['Oreo Milkshake', 'Drinks', '🥤', 220, 260, '1572490122747-3968b75cc699', 'x', 'Size', ['Regular', 'Large'], 0.4],
    ['Chicken Roast', 'Curry, Fish & Roti', '🍗', 190, 230, '1764304733301-3a9f335f0c67', 'x', 'Pack', ['1 pc', '4 pcs'], 0.3],
    ['Cold Coffee', 'Drinks', '🥤', 150, 190, '1562447457-579fc34967fb', 'x', 'Size', ['Regular', 'Large'], 0.4],
    ['Dark Chocolate Bar', 'Chocolate & Candy', '🍫', 220, 270, '1623660053975-cf75a8be0908', 'x', 'Weight', ['100 g', '200 g'], 0.1],
    ['Chocolate Milkshake', 'Drinks', '🥤', 190, 220, '1553787499-6f9133860278', 'x', 'Size', ['Regular', 'Large'], 0.4],
  ]);
  every('food');
  Object.assign(window.ROSE_CAT_BN, { 'Rice & Biryani': 'ভাত, বিরিয়ানি', 'Kebab & Grill': 'কাবাব, গ্রিল', 'Burger & Sandwich': 'বার্গার, স্যান্ডউইচ', 'Pizza & Pasta': 'পিৎজা, পাস্তা', 'Fried Chicken': 'ফ্রাইড চিকেন', 'Noodles & Soup': 'নুডলস, স্যুপ', 'Curry, Fish & Roti': 'তরকারি, মাছ, রুটি', Snacks: 'নাস্তা', Pitha: 'পিঠা', Sweets: 'মিষ্টি', 'Chocolate & Candy': 'চকলেট, লজেন্স', 'Biscuits, Chips & Chanachur': 'বিস্কুট, চানাচুর', 'Ice Cream & Desserts': 'আইসক্রিম', Cakes: 'কেক', Drinks: 'ড্রিংকস' });

  // 9 · FASHION (Dec 27 2026 00:47 "বাচ্চাদের ব্যাগ, মহিলাদের বড় ব্যাগ, বড় লাগেজ"; 00:55 no people in any picture)
  fill('fashionhub', {
    tagline: 'জামা, শাড়ি, ব্যাগ, লাগেজ, জুতা', logo: '👗', type: 'Clothing, bags & luggage',
    banners: [
      { title: 'Three Piece, Saree & Kurti', badge: 'Up to 25% OFF', icon: '👗', bg: 'linear-gradient(120deg,#fce7f3,#f9a8d4)', img: 'photo-1717585679395-bbe39b5fb6bc' },
      { title: 'Ladies Bags & Kids School Bags', badge: 'From 350 Tk', icon: '👜', bg: 'linear-gradient(120deg,#fef3c7,#fcd34d)', img: 'photo-1713425885188-f1daa057691f' },
      { title: 'Big Luggage for Every Trip', badge: '20 to 28 inch', icon: '🧳', bg: 'linear-gradient(120deg,#e0e7ff,#a5b4fc)', img: 'photo-1564209906116-fb6887675069' },
      { title: 'Shirts, Polo & Jeans', badge: 'New stock', icon: '👔', bg: 'linear-gradient(120deg,#e2e8f0,#94a3b8)', img: 'photo-1602810316693-3667c854239a' },
    ],
    trust: ['📏 Wrong size? We change it', '🔁 7 days easy return', '🚚 1-2 days in Dhaka', '💵 Cash on delivery'],
    categories: [['Three Piece', '👗'], ['Saree', '🥻'], ['Kurti & Tops', '👚'], ['Borka & Abaya', '🧕'], ['Ladies Bags', '👜'], ['Kids Bags', '🎒'], ['Luggage & Travel Bags', '🧳'], ['Kids Wear', '👶'], ['Shoes', '👟'], ['T-Shirts', '👕'], ['Polo Shirts', '👕'], ['Shirts', '👔'], ['Hoodies', '🧥'], ['Jeans', '👖'], ['Panjabi', '👕'], ['Belts, Caps & Wallets', '👛'], ['Jewellery', '💍'], ['Bed Sheets', '🛏️'], ['Makeup & Skincare', '💄']],
    sectionTitle: 'New This Week',
    note: 'Size chart: M = chest 38", L = 40", XL = 42". Wrong size is changed within 7 days.',
  }, [
    ['Yellow Cotton Three Piece', 'Three Piece', '👗', 1850, 2400, '1739773375441-e8ded0ce3605', '', 'Size', ['Unstitched', 'M', 'L', 'XL'], 0.7],
    ['Brown Leather Tote for Ladies', 'Ladies Bags', '👜', 2450, 2990, '1624687943971-e86af76d57de', '', 'Colour', ['Brown', 'Black'], 0.9],
    ['Pink Trolley Suitcase', 'Luggage & Travel Bags', '🧳', 4990, 5900, '1654686473683-79cef3d57db6', '', 'Size', ['20 inch', '24 inch', '28 inch'], 3.6],
    ['Kids School Bag, Pink', 'Kids Bags', '🎒', 1150, 1450, '1526736068954-3d647ef94973', '', 'Colour', ['Pink', 'Blue'], 0.6],
    ['Green Banarasi Saree', 'Saree', '🥻', 3800, 4600, '1717585679395-bbe39b5fb6bc', '', 'Colour', ['Green', 'Pink'], 0.8],
    ['Blue Casual Shirt', 'Shirts', '👔', 990, 1290, '1623658580851-3b25bf83b4ea', '', 'Size', ['M', 'L', 'XL', 'XXL'], 0.3],
    ['Red Party Handbag', 'Ladies Bags', '👜', 2150, 2700, '1584917865442-de89df76afd3', '', 'Colour', ['Red', 'Black'], 0.7],
    ['Classic Polo Shirts', 'Polo Shirts', '👕', 699, 999, '1720514496268-44bb31c03815', '', 'Size', ['M', 'L', 'XL', 'XXL'], 0.3],
    ['Red Kids Sneakers', 'Shoes', '👟', 850, 1100, '1783524810691-06673a415621', '', 'Size', ['24', '26', '28', '30'], 0.5],
    ['Slim Fit Blue Jeans', 'Jeans', '👖', 1190, 1590, '1714143136372-ddaf8b606da7', '', 'Size', ['30', '32', '34', '36'], 0.7],
    ['Embroidered Long Kurti', 'Kurti & Tops', '👗', 1550, 1950, '1778616364959-ca037adc894a', '', 'Size', ['S', 'M', 'L', 'XL'], 0.6],
    ['Big Black Travel Trolley', 'Luggage & Travel Bags', '🧳', 5900, 6900, '1670888616427-764112453941', '', 'Size', ['24 inch', '28 inch'], 4.2],
    ['White Hoodie', 'Hoodies', '🧥', 1290, 1890, '1620799140188-3b2a02fd9a77', '', 'Size', ['M', 'L', 'XL', 'XXL'], 0.7],
    ['Colourful Kids Backpack', 'Kids Bags', '🎒', 990, 1290, '1624002441069-972785b2ab1c', '', 'Colour', ['Flower', 'Star'], 0.5],
    ['Leather Belt for Men', 'Belts, Caps & Wallets', '👔', 590, 750, '1664286074176-5206ee5dc878', '', 'Size', ['32-36', '38-42'], 0.3],
    ['White Cotton T-Shirt', 'T-Shirts', '👕', 399, 599, '1581655353564-df123a1eb820', '', 'Size', ['M', 'L', 'XL', 'XXL'], 0.2],
    ['Brown Leather Loafers', 'Shoes', '👞', 2450, 3100, '1616406432452-07bc5938759d', '', 'Size', ['40', '41', '42', '43'], 1],
    ['Pink Silk Saree', 'Saree', '🥻', 3200, 3900, '1717586756136-d9a3eeb1fa6f', '', 'Colour', ['Pink', 'Red'], 0.7],
    ['Baby Dress with Shoes Set', 'Kids Wear', '👶', 1250, 1590, '1777397660834-67c6d0eabe15', '', 'Size', ['0-6 months', '6-12 months', '1-2 years'], 0.4],
    ['Dark Green Long Abaya', 'Borka & Abaya', '🧕', 2200, 2800, '1644037769815-9e4211b54503', '', 'Size', ['52', '54', '56'], 0.8],
    ['Cotton Panjabi, Light Colours', 'Panjabi', '👕', 1650, 2100, '1549037173-e3b717902c57', '', 'Size', ['40', '42', '44'], 0.4],
    ['Yellow Ladies Handbag', 'Ladies Bags', '👜', 1890, 2390, '1640901555383-7335ec5a6476', 'x', 'Colour', ['Yellow', 'Blue'], 0.7],
    ['Pink Cabin Suitcase', 'Luggage & Travel Bags', '🧳', 4200, 4990, '1564209906116-fb6887675069', 'x', 'Size', ['20 inch', '24 inch'], 3],
    ['Flower Print Kids Backpack', 'Kids Bags', '🎒', 1090, 1350, '1644143604267-884805fad3d8', 'x', 'Colour', ['Flower'], 0.6],
    ['Gold Twisted Earrings', 'Jewellery', '💍', 450, 600, '1617038220319-276d3cfab638', 'x', 'Colour', ['Gold'], 0.05],
    ['Embroidered Velvet Dress', 'Three Piece', '👗', 2950, 3800, '1778616365044-6af12308328d', 'x', 'Size', ['Unstitched', 'M', 'L', 'XL'], 0.9],
    ['Black Crew Neck Tee', 'T-Shirts', '👕', 449, 699, '1583743814966-8936f5b7be1a', 'x', 'Size', ['M', 'L', 'XL', 'XXL'], 0.2],
    ['Travel Duffel Bag', 'Luggage & Travel Bags', '👜', 2690, 3290, '1797681134985-0af37d56823a', 'x', 'Colour', ['Red', 'Black'], 1.2],
    ['White Formal Shirt', 'Shirts', '👔', 990, 1290, '1603252110481-7ba873bf42ab', 'x', 'Size', ['M', 'L', 'XL', 'XXL'], 0.3],
    ['Grey Ladies Handbag', 'Ladies Bags', '👜', 2290, 2850, '1559563458-527698bf5295', 'x', 'Colour', ['Grey', 'Pink'], 0.7],
    ['Striped Polo Shirt', 'Polo Shirts', '👕', 799, 1050, '1720514496179-fdd3d70133b4', 'x', 'Size', ['M', 'L', 'XL', 'XXL'], 0.3],
    ['Maroon School Backpack', 'Kids Bags', '🎒', 1450, 1800, '1622560480654-d96214fdc887', 'x', 'Colour', ['Maroon', 'Black'], 0.8],
    ['Red & Pink Jamdani Saree', 'Saree', '🥻', 3600, 4400, '1698657169196-29b4783810c2', 'x', 'Colour', ['Red', 'Pink'], 0.6],
    ['Two-strap Leather Sandals', 'Shoes', '🩴', 1250, 1600, '1585120824848-8a5cd41493d2', 'x', 'Size', ['40', '41', '42', '43'], 0.8],
    ['Baby Green Strap Shoes', 'Shoes', '👟', 650, 850, '1678192568478-9488ee55def6', 'x', 'Size', ['20', '22', '24'], 0.3],
    ['Printed Tops Collection', 'Kurti & Tops', '👚', 1350, 1700, '1612423284934-2850a4ea6b0f', 'x', 'Size', ['S', 'M', 'L'], 0.4],
    ['Ladies Bag Set (3 pcs)', 'Ladies Bags', '👜', 3490, 4300, '1713425885188-f1daa057691f', 'x', 'Set', ['3 bags'], 1.6],
    ['Orange Travel Trolley', 'Luggage & Travel Bags', '🧳', 4700, 5500, '1581364101929-bd09d423e738', 'x', 'Size', ['20 inch', '24 inch'], 3.2],
    ['Baby Party Frock', 'Kids Wear', '👗', 890, 1150, '1611563890638-4c87381e0c0f', 'x', 'Size', ['1-2 years', '3-4 years', '5-6 years'], 0.3],
    ['Denim Shirt', 'Shirts', '👔', 1190, 1490, '1740711152088-88a009e877bb', 'x', 'Size', ['M', 'L', 'XL', 'XXL'], 0.5],
    ['White Cap', 'Belts, Caps & Wallets', '🧢', 350, 450, '1691256676359-20e5c6d4bc92', 'x', 'Colour', ['White', 'Black'], 0.2],
    ['Brown Office Bag for Ladies', 'Ladies Bags', '👜', 2750, 3400, '1691480150204-66dd1eb77391', 'x', 'Colour', ['Brown'], 0.9],
    ['Flower Print Suitcase', 'Luggage & Travel Bags', '🧳', 4900, 5800, '1654355205410-30ca4ba0dc22', 'x', 'Size', ['24 inch'], 3.4],
    ['Kids Backpack, Many Colours', 'Kids Bags', '🎒', 1290, 1600, '1704124388679-f57f6cd9434d', 'x', 'Colour', ['Red', 'Blue', 'Black', 'Green'], 0.5],
    ['Red Check Shirt', 'Shirts', '👔', 920, 1150, '1588795904317-2f4ab1a0a852', 'x', 'Size', ['M', 'L', 'XL', 'XXL'], 0.4],
    ['Black Slogan Hoodie', 'Hoodies', '🧥', 1390, 1990, '1680292783974-a9a336c10366', 'x', 'Size', ['M', 'L', 'XL', 'XXL'], 0.8],
    ['Blue Jeans Stack', 'Jeans', '👖', 1290, 1690, '1637069585336-827b298fe84a', 'x', 'Size', ['30', '32', '34', '36'], 0.8],
    ['Woven Basket Bag', 'Ladies Bags', '👜', 1290, 1600, '1524679813234-66a389fe1a42', 'x', 'Colour', ['Natural'], 0.6],
    ['White Cotton Bed Sheet Set', 'Bed Sheets', '🛏️', 1450, 1850, '1564019472231-4586c552dc27', 'x', 'Size', ['Double', 'King'], 1.8],
    ['Blue Stone Earrings', 'Jewellery', '💎', 550, 750, '1535632066927-ab7c9ab60908', 'x', 'Colour', ['Blue'], 0.05],
    ['Kids Kurta & Dress Rack', 'Kids Wear', '👗', 950, 1250, '1771098124556-0d22d2ab3881', 'x', 'Size', ['3-4 years', '5-6 years', '7-8 years'], 0.4],
    ['Black Travel Backpack', 'Luggage & Travel Bags', '🎒', 1950, 2450, '1680039211156-66c721b87625', 'x', 'Colour', ['Black'], 1],
    ['Leather Wallet', 'Belts, Caps & Wallets', '👛', 750, 990, '1624538000860-24716b9050f2', 'x', 'Colour', ['Brown', 'Black'], 0.2],
    ['Green Tant Saree', 'Saree', '🥻', 1650, 2100, '1698657169427-a24d79024f14', 'x', 'Colour', ['Green'], 0.6],
    ['White Polo Shirt', 'Polo Shirts', '👕', 690, 890, '1671438118097-479e63198629', 'x', 'Size', ['M', 'L', 'XL', 'XXL'], 0.3],
    ['Kids Drawstring Bag', 'Kids Bags', '👝', 350, 450, '1647426112650-6c96ce7ab5f0', 'x', 'Colour', ['White', 'Blue'], 0.2],
    ['Running Sneakers', 'Shoes', '👟', 1950, 2600, '1560769629-975ec94e6a86', 'x', 'Size', ['40', '41', '42', '43'], 0.8],
    ['White Party Heels', 'Shoes', '👠', 1650, 2200, '1670938258821-2956d4ce9c9b', 'x', 'Size', ['36', '37', '38', '39'], 0.7],
    ['Two Tone Polo, Pack of 3', 'Polo Shirts', '👕', 1890, 2400, '1586363104862-3a5e2ab60d99', 'x', 'Size', ['M', 'L', 'XL', 'XXL'], 0.8],
    ['Folded Shirts, Pack of 3', 'Shirts', '👔', 2490, 3200, '1602810318383-e386cc2a3ccf', 'x', 'Size', ['M', 'L', 'XL', 'XXL'], 0.9],
    ['Orange Leather Belt', 'Belts, Caps & Wallets', '👔', 690, 890, '1666723043169-22e29545675c', 'x', 'Size', ['32-36', '38-42'], 0.3],
    ['Cotton Fabric by Yard', 'Three Piece', '🧵', 280, 350, '1625471592808-3b848a6e9ffd', 'x', 'Length', ['1 yard', '3 yards', '5 yards'], 0.3],
    // Dec 30 2026 (owner's list, 16:02): a few cosmetics, the same own pictures as in Beautymela, nobody in them
    ['Matte Lipstick, Red', 'Makeup & Skincare', '💄', 550, 750, '1586495777744-4413f21062fa', 'x', 'Shade', ['Red', 'Pink', 'Nude'], 0.05],
    ['Vitamin C Face Serum', 'Makeup & Skincare', '🧴', 890, 1200, '1608571423902-eed4a5ad8108', 'x', 'Size', ['30 ml', '50 ml'], 0.1],
    ['Nail Polish Set (6 colours)', 'Makeup & Skincare', '💅', 490, 650, '1636019411401-82485711b6ba', 'x', 'Set', ['6 pcs', '12 pcs'], 0.3],
    ['Makeup Brush Set (12 pcs)', 'Makeup & Skincare', '🖌️', 990, 1450, '1620464003286-a5b0d79f32c2', 'x', 'Set', ['8 pcs', '12 pcs'], 0.3],
    ['Moisturizing Face Cream', 'Makeup & Skincare', '🧴', 690, 950, '1585945037805-5fd82c2e60b1', 'x', 'Size', ['50 g', '100 g'], 0.1],
    ['Floral Perfume 50 ml', 'Makeup & Skincare', '🌸', 1890, 2500, '1458538977777-0549b2370168', 'x', 'Size', ['50 ml', '100 ml'], 0.3],
  ]);
  every('fashion');
  Object.assign(window.ROSE_CAT_BN, { 'Makeup & Skincare': 'মেকআপ, স্কিন কেয়ার' });
  Object.assign(window.ROSE_CAT_BN, { 'Three Piece': 'থ্রি পিস', 'Saree': 'শাড়ি', 'Kurti & Tops': 'কুর্তি, টপস', 'Borka & Abaya': 'বোরকা, আবায়া', 'Ladies Bags': 'মহিলাদের ব্যাগ', 'Kids Bags': 'বাচ্চাদের ব্যাগ', 'Luggage & Travel Bags': 'লাগেজ, ট্রাভেল ব্যাগ', 'Kids Wear': 'বাচ্চাদের জামা', 'Belts, Caps & Wallets': 'বেল্ট, ক্যাপ, মানিব্যাগ' });

  // 10 · PHARMACY (00:59 "কোন ওয়েবসাইটের সাথে কোন প্রোডাক্ট যায় … এড কর"; no people)
  fill('medicare', {
    tagline: 'ওষুধ, ভেষজ ও আয়ুর্বেদিক, স্বাস্থ্যের যন্ত্র, বেবি কেয়ার', logo: '💊', type: 'Pharmacy & health',
    banners: [
      { title: 'Medicine & Vitamins at Your Door', badge: 'Same day in Dhaka', icon: '💊', bg: 'linear-gradient(120deg,#cffafe,#67e8f9)', img: 'photo-1584308666744-24d5c474f2ae' },
      { title: 'Herbal & Ayurvedic, from Leaves and Roots', badge: 'New', icon: '🌿', bg: 'linear-gradient(120deg,#dcfce7,#86efac)', img: 'photo-1759064716219-ba8c60a7ce07' },
      { title: 'BP, Sugar & Fever Machines', badge: '1 year warranty', icon: '🩺', bg: 'linear-gradient(120deg,#dbeafe,#93c5fd)', img: 'photo-1714642596931-2293df25c4a3' },
      { title: 'For Mother & Baby', badge: 'Up to 12% OFF', icon: '👶', bg: 'linear-gradient(120deg,#fce7f3,#f9a8d4)', img: 'photo-1623707430616-d9f956bcac2b' },
      { title: 'First Aid for Home & Office', badge: 'Full set', icon: '⛑️', bg: 'linear-gradient(120deg,#fee2e2,#fca5a5)', img: 'photo-1563260324-5ebeedc8af7c' },
    ],
    trust: ['📄 Rx needs a prescription', '🌡️ Kept at the right cold', '🚚 Same day in Dhaka', '💵 Cash on delivery'],
    categories: [['Medicine', '💊'], ['Herbal & Ayurvedic', '🌿'], ['Leaves & Powder', '🍃'], ['Herbal Oil & Honey', '🍯'], ['Vitamins', '🍊'], ['Health Machines', '🩺'], ['First Aid', '⛑️'], ['Mother & Baby', '👶'], ['Mask & Sanitizer', '😷'], ['Daily Care', '🪥']],
    sectionTitle: 'For Your Home',
    note: 'Medicine marked (Rx) is sent only after we see the prescription. Ask your doctor before taking any medicine, herbal ones too.',
  }, [
    ['Paracetamol 500 mg', 'Medicine', '💊', 12, 15, '1584308666744-24d5c474f2ae', '', 'Pack', ['1 strip', '1 box'], 0.05],
    ['Digital Thermometer', 'Health Machines', '🌡️', 280, 350, '1609725236589-d987ffc8133a', '', 'Pack', ['1 pc'], 0.1],
    ['Vitamin C 500 mg (30)', 'Vitamins', '🍊', 250, 300, '1607619056574-7b8d3ee536b2', '', 'Pack', ['30 pcs', '60 pcs'], 0.1],
    ['Baby Diapers (40 pcs)', 'Mother & Baby', '👶', 1150, 1300, '1584839404042-8bc21d240e91', '', 'Size', ['S', 'M', 'L', 'XL'], 1.6],
    ['Surgical Face Mask (50 pcs)', 'Mask & Sanitizer', '😷', 180, 250, '1584634731339-252c581abfc5', '', 'Pack', ['50 pcs', '100 pcs'], 0.3],
    ['First Aid Box, Full Set', 'First Aid', '⛑️', 1450, 1750, '1563260324-5ebeedc8af7c', '', 'Size', ['Home', 'Office'], 2],
    ['Blood Sugar Machine (Glucometer)', 'Health Machines', '🩸', 1690, 1990, '1714642596931-2293df25c4a3', '', 'Set', ['Machine + 10 strips', 'Machine + 50 strips'], 0.4],
    ['Cough Syrup 100 ml', 'Medicine', '🍶', 95, 110, '1635166304271-04931640a450', '', 'Size', ['100 ml', '200 ml'], 0.2],
    ['Baby Feeding Bottle', 'Mother & Baby', '🍼', 320, 400, '1623707430616-d9f956bcac2b', '', 'Size', ['125 ml', '250 ml'], 0.2],
    ['Multivitamin (60 pcs)', 'Vitamins', '💊', 890, 990, '1664786908163-85ca46f85138', '', 'Pack', ['30 pcs', '60 pcs'], 0.2],
    ['Hand Sanitizer 100 ml', 'Mask & Sanitizer', '🧴', 120, 150, '1608564348103-2b78891150cf', '', 'Size', ['100 ml', '250 ml'], 0.2],
    ['BP Machine with Stethoscope', 'Health Machines', '🩺', 1850, 2250, '1700832082200-af7deeb63d9b', '', 'Set', ['1 set'], 0.8],
    ['Moringa Leaf Powder (Sojne Pata)', 'Leaves & Powder', '🍃', 220, 280, '1781377012601-93162be3a433', '', 'Weight', ['100 g', '250 g', '500 g'], 0.12, { _kind: 'herbal', ingredient: 'Dried moringa leaves', form: 'Powder', howto: 'As written on the pack', expiry: 'On the pack', storage: 'Dry, cool place' }],
    ['Toothbrush & Toothpaste', 'Daily Care', '🪥', 180, 220, '1763048819607-ea55217cff34', '', 'Pack', ['1 set', '3 sets'], 0.2],
    ['Herbal Oil, Glass Bottle', 'Herbal Oil & Honey', '🫒', 350, 450, '1666694890460-37ec16b0df47', '', 'Size', ['100 ml', '200 ml'], 0.3, { _kind: 'herbal', ingredient: 'Plant oil and leaves', form: 'Oil', howto: 'For outside use', expiry: 'On the pack', storage: 'Dry, cool place' }],
    ['Cotton Bandage', 'First Aid', '🩹', 60, 80, '1776047129625-50b8c7299705', '', 'Size', ['2 inch', '4 inch'], 0.1],
    ['Herbal Powder Set (6 kinds)', 'Herbal & Ayurvedic', '🌿', 650, 800, '1633509817627-5a29634475af', '', 'Set', ['Small set', 'Big set'], 0.4, { _kind: 'herbal', ingredient: 'Six ground herbs', form: 'Powder', howto: 'As written on the pack', expiry: 'On the pack', storage: 'Dry, cool place' }],
    ['Herbal Bath Soap', 'Daily Care', '🧼', 150, 190, '1600857544200-b2f666a9a2ec', '', 'Pack', ['1 pc', '3 pcs'], 0.2],
    ['Black Seed (Kalojira)', 'Leaves & Powder', '⚫', 180, 230, '1608797179015-0f64ad48744b', '', 'Weight', ['100 g', '250 g', '500 g'], 0.12, { _kind: 'herbal', ingredient: 'Black seed', form: 'Seed', howto: 'As written on the pack', expiry: 'On the pack', storage: 'Dry, cool place' }],
    ['Baby Lotion', 'Mother & Baby', '🧴', 450, 550, '1738892248212-80f7d1f5fc94', '', 'Size', ['200 ml', '400 ml'], 0.3],
    ['Neem Leaf Powder', 'Leaves & Powder', '🍃', 160, 200, '1652757359639-575cbb557a38', 'x', 'Weight', ['100 g', '250 g', '500 g'], 0.12, { _kind: 'herbal', ingredient: 'Dried neem leaves', form: 'Powder', howto: 'As written on the pack', expiry: 'On the pack', storage: 'Dry, cool place' }],
    ['Omega-3 Soft Capsules (30)', 'Vitamins', '🟡', 650, 750, '1565071783280-719b01b29912', 'x', 'Pack', ['30 pcs', '60 pcs'], 0.1],
    ['Black Seed Oil 100 ml', 'Herbal Oil & Honey', '🫒', 420, 520, '1608571702600-5a5419d31475', 'x', 'Size', ['50 ml', '100 ml'], 0.2, { _kind: 'herbal', ingredient: 'Black seed oil', form: 'Oil', howto: 'As written on the pack', expiry: 'On the pack', storage: 'Dry, cool place' }],
    ['Antacid Tablets', 'Medicine', '💊', 30, 35, '1631549916768-4119b2e5f926', 'x', 'Pack', ['1 strip', '1 box'], 0.05],
    ['Aloe Vera Leaf (Ghritokumari)', 'Leaves & Powder', '🪴', 120, 150, '1570295835271-04c05b4ed943', 'x', 'Weight', ['500 g', '1 kg'], 0.6, { _kind: 'herbal', ingredient: 'Fresh aloe vera', form: 'Fresh leaf', howto: 'Wash before use', expiry: 'On the pack', storage: 'Dry, cool place' }],
    ['Wheelchair, Folding', 'Health Machines', '♿', 9500, 11500, '1675671112655-ecadd57432e9', 'x', 'Type', ['Standard'], 16],
    ['Homeopathy Drops & Globules', 'Herbal & Ayurvedic', '💧', 150, 180, '1725267882596-2d08e560b250', 'x', 'Size', ['10 ml', '30 ml'], 0.1, { _kind: 'herbal', ingredient: 'As on the label', form: 'Drops, globules', howto: 'As the homeopath says', expiry: 'On the pack', storage: 'Dry, cool place' }],
    ['Doctor\'s Stethoscope', 'Health Machines', '🩺', 950, 1250, '1655913197692-012897652d13', 'x', 'Colour', ['Black'], 0.3],
    ['Dried Rose Buds (Golap)', 'Leaves & Powder', '🌹', 240, 300, '1778423618436-75f7620ebd10', 'x', 'Weight', ['50 g', '100 g'], 0.1, { _kind: 'herbal', ingredient: 'Rose buds', form: 'Dried flower', howto: 'For tea or skin care', expiry: 'On the pack', storage: 'Dry, cool place' }],
    ['Travel First Aid Kit', 'First Aid', '🎒', 890, 1090, '1624638760852-8ede1666ab07', 'x', 'Size', ['Small', 'Big'], 0.8],
    ['Mixed Roots & Leaves', 'Herbal & Ayurvedic', '🌿', 280, 350, '1723879683308-0c8542c02ee4', 'x', 'Weight', ['100 g', '250 g', '500 g'], 0.15, { _kind: 'herbal', ingredient: 'Dried leaves, seeds and roots', form: 'Dried herbs', howto: 'As written on the pack', expiry: 'On the pack', storage: 'Dry, cool place' }],
    ['Diaper Pack, Large', 'Mother & Baby', '👶', 1290, 1450, '1695998575483-b215c8b2f619', 'x', 'Size', ['L', 'XL'], 1.8],
    ['Herbal Honey 500 g', 'Herbal Oil & Honey', '🍯', 550, 650, '1590518563786-901882bf6f82', 'x', 'Weight', ['250 g', '500 g'], 0.7, { _kind: 'herbal', ingredient: 'Honey', form: 'Honey', howto: '1 spoon, not for babies under 1 year', expiry: 'On the pack', storage: 'Dry, cool place' }],
    ['Calcium + D3 (30)', 'Vitamins', '💊', 320, 380, '1707129785947-ddc627a8bab9', 'x', 'Pack', ['30 pcs', '60 pcs'], 0.1],
    ['Fresh Moringa Leaves', 'Leaves & Powder', '🌱', 60, 80, '1771643033515-0028fd03b708', 'x', 'Weight', ['250 g', '500 g'], 0.3, { _kind: 'herbal', ingredient: 'Moringa leaves', form: 'Fresh leaf', howto: 'Wash and cook', expiry: 'On the pack', storage: 'Dry, cool place' }],
    ['Moisturizing Cream 50 g', 'Daily Care', '🧴', 350, 450, '1585945037805-5fd82c2e60b1', 'x', 'Size', ['50 g', '100 g'], 0.1],
    ['Massage Oil with Dropper', 'Herbal Oil & Honey', '🫒', 390, 490, '1722933375700-e297a7996265', 'x', 'Size', ['30 ml', '50 ml'], 0.15, { _kind: 'herbal', ingredient: 'Plant oils', form: 'Oil', howto: 'For outside use', expiry: 'On the pack', storage: 'Dry, cool place' }],
    ['Blue Mask Pack (10 pcs)', 'Mask & Sanitizer', '😷', 50, 70, '1597440658768-f3ffdf64223c', 'x', 'Pack', ['10 pcs', '50 pcs'], 0.1],
    ['Herbal Flower Tea, 4 Jars', 'Herbal & Ayurvedic', '🍵', 690, 850, '1764272778267-ffaec1cd766a', 'x', 'Set', ['4 jars'], 0.5, { _kind: 'herbal', ingredient: 'Dried flower petals', form: 'Tea', howto: '1 spoon in hot water', expiry: 'On the pack', storage: 'Dry, cool place' }],
    ['Cotton Buds', 'Daily Care', '🧻', 60, 80, '1655913197709-787cd447f1bd', 'x', 'Pack', ['100 pcs', '200 pcs'], 0.1],
    ['Mint Leaves (Pudina)', 'Leaves & Powder', '🌱', 50, 70, '1618130070080-91f4d55a2383', 'x', 'Weight', ['100 g', '250 g'], 0.15, { _kind: 'herbal', ingredient: 'Mint leaves', form: 'Fresh leaf', howto: 'Wash before use', expiry: 'On the pack', storage: 'Dry, cool place' }],
    ['Zinc Tablets (30)', 'Vitamins', '💊', 210, 250, '1778036086681-17b229d095a4', 'x', 'Pack', ['30 pcs'], 0.1],
    ['Chamomile & Dried Herbs', 'Herbal & Ayurvedic', '🌼', 320, 400, '1780253481026-951abd1c164f', 'x', 'Weight', ['50 g', '100 g'], 0.1, { _kind: 'herbal', ingredient: 'Chamomile and green herbs', form: 'Dried herbs', howto: 'For tea', expiry: 'On the pack', storage: 'Dry, cool place' }],
    ['Glass Baby Bottle', 'Mother & Baby', '🍼', 450, 550, '1747921719174-2d385e2f52b5', 'x', 'Size', ['125 ml', '250 ml'], 0.3],
    ['Herbal Drops 30 ml', 'Herbal & Ayurvedic', '💧', 260, 320, '1564278453360-c65eda0a200e', 'x', 'Size', ['30 ml'], 0.1, { _kind: 'herbal', ingredient: 'Herbal extract', form: 'Drops', howto: 'As written on the pack', expiry: 'On the pack', storage: 'Dry, cool place' }],
    ['Antiseptic Liquid', 'First Aid', '🧴', 110, 130, '1654618062825-61d3528094e9', 'x', 'Size', ['100 ml', '500 ml'], 0.2],
    ['Balm & Oil Jar Set', 'Herbal Oil & Honey', '🧴', 480, 590, '1624454002302-36b824d7bd0a', 'x', 'Set', ['1 set'], 0.4, { _kind: 'herbal', ingredient: 'Plant oils and wax', form: 'Balm, oil', howto: 'For outside use', expiry: 'On the pack', storage: 'Dry, cool place' }],
    ['Black Bristle Toothbrush', 'Daily Care', '🪥', 90, 120, '1676897288522-e8a081e71430', 'x', 'Pack', ['1 pc', '4 pcs'], 0.05],
    ['Home Medicine Set', 'First Aid', '💼', 650, 790, '1600091474842-83bb9c05a723', 'x', 'Set', ['1 set'], 0.6],
    ['Daily Fibre Capsules', 'Vitamins', '💊', 590, 690, '1670850757263-6efc07d410f8', 'x', 'Pack', ['60 pcs'], 0.2],
    ['Diabetes Tablet (Rx)', 'Medicine', '💊', 150, 170, '1512069772995-ec65ed45afd6', 'x', 'Pack', ['1 strip', '1 box'], 0.05],
    ['Blood Pressure Tablet (Rx)', 'Medicine', '💊', 120, 140, '1783935795030-fea312b9d08c', 'x', 'Pack', ['1 strip', '1 box'], 0.05],
    ['Baby Cream, Powder & Oil', 'Mother & Baby', '👶', 690, 850, '1617858123189-b26eb62d8eb4', 'x', 'Set', ['3 pcs'], 0.5],
    ['Handmade Mint Soap', 'Daily Care', '🧼', 180, 220, '1584305574647-0cc949a2bb9f', 'x', 'Pack', ['1 pc', '3 pcs'], 0.2],
    ['Green Mask Pack', 'Mask & Sanitizer', '😷', 160, 210, '1614290501125-d72aeb735c10', 'x', 'Pack', ['50 pcs'], 0.3],
    ['Iron & Folic Acid', 'Vitamins', '💊', 180, 220, '1628771065518-0d82f1938462', 'x', 'Pack', ['30 pcs'], 0.1],
  ]);
  every('pharmacy'); T.pharmacy = [T.pharmacy[0], HERB].concat(T.pharmacy.slice(1).filter(function (t) { return t[2] !== 'herbal'; }));
  Object.assign(window.ROSE_CAT_BN, { 'Medicine': 'ওষুধ', 'Herbal & Ayurvedic': 'ভেষজ ও আয়ুর্বেদিক', 'Leaves & Powder': 'গাছ, পাতা ও গুঁড়া', 'Herbal Oil & Honey': 'ভেষজ তেল ও মধু', 'Vitamins': 'ভিটামিন', 'Health Machines': 'স্বাস্থ্যের যন্ত্র', 'First Aid': 'ফার্স্ট এইড', 'Mother & Baby': 'মা ও শিশু', 'Mask & Sanitizer': 'মাস্ক, স্যানিটাইজার', 'Daily Care': 'রোজকার যত্ন' });

  // 11 · BEAUTY (no people in any picture)
  fill('glowbeauty', {
    tagline: 'মেকআপ, স্কিন কেয়ার, চুলের যত্ন, পারফিউম', logo: '💄', type: 'Beauty & cosmetics',
    banners: [
      { title: 'Makeup for Every Day', badge: 'Up to 25% OFF', icon: '💄', bg: 'linear-gradient(120deg,#fce7f3,#f9a8d4)', img: 'photo-1596462502278-27bfdc403348' },
      { title: 'Skincare, Morning & Night', badge: 'From 650 Tk', icon: '🧴', bg: 'linear-gradient(120deg,#ffedd5,#fdba74)', img: 'photo-1598440947619-2c35fc9aa908' },
      { title: 'Hair Care & Hair Dryer', badge: 'New stock', icon: '💨', bg: 'linear-gradient(120deg,#e0e7ff,#a5b4fc)', img: 'photo-1786737554096-4b22c03ad991' },
      { title: 'Perfume & Attar', badge: 'Gift packed', icon: '🌸', bg: 'linear-gradient(120deg,#fef3c7,#fcd34d)', img: 'photo-1622618991746-fe6004db3a47' },
    ],
    trust: ['✅ 100% original', '📅 Expiry date shown', '🚚 1-2 days in Dhaka', '💵 Cash on delivery'],
    categories: [['Makeup', '💄'], ['Skincare', '🧴'], ['Hair Care', '💆'], ['Bath & Body', '🧼'], ['Perfume & Attar', '🌸'], ['Nail Polish', '💅'], ['Hair Dryer & Tools', '💨'], ['Combo Offers', '🎁'], ['Jewellery', '💍']],
    sectionTitle: 'Loved by Everyone',
    note: 'Try new skincare on a small part of your hand first. Sealed items can be returned in 7 days.',
  }, [
    ['Matte Lipstick, Red', 'Makeup', '💄', 550, 750, '1586495777744-4413f21062fa', '', 'Shade', ['Red', 'Pink', 'Nude'], 0.05],
    ['Vitamin C Face Serum', 'Skincare', '🧴', 890, 1200, '1608571423902-eed4a5ad8108', '', 'Size', ['30 ml', '50 ml'], 0.1],
    ['Nail Polish Set (6 colours)', 'Nail Polish', '💅', 490, 650, '1636019411401-82485711b6ba', '', 'Set', ['6 pcs', '12 pcs'], 0.3],
    ['Moisturizing Shampoo', 'Hair Care', '🧴', 650, 850, '1747858989102-cca0f4dc4a11', '', 'Size', ['250 ml', '500 ml'], 0.5],
    ['Makeup Brush Set (12 pcs)', 'Makeup', '🖌️', 990, 1450, '1620464003286-a5b0d79f32c2', '', 'Set', ['8 pcs', '12 pcs'], 0.3],
    ['Sunscreen SPF 50', 'Skincare', '☀️', 650, 850, '1711779187601-90e2eaa6183a', '', 'Size', ['50 g', '100 g'], 0.1],
    ['Floral Perfume 50 ml', 'Perfume & Attar', '🌸', 1890, 2500, '1458538977777-0549b2370168', '', 'Size', ['50 ml', '100 ml'], 0.3],
    ['Hair Dryer', 'Hair Dryer & Tools', '💨', 1450, 1850, '1727364438136-6edc10ef0a52', '', 'Colour', ['Black', 'Pink'], 0.7],
    ['Face & Hand Cream Tube', 'Bath & Body', '🧴', 420, 550, '1638609927252-9982beed7af8', '', 'Size', ['50 g', '100 g'], 0.1],
    ['Gold Hoop Earrings with Stones', 'Jewellery', '💍', 650, 850, '1777999745582-781ebbd8c7b9', '', 'Colour', ['Gold'], 0.05],
    ['Everyday Makeup Kit', 'Makeup', '💄', 2450, 3200, '1512496015851-a90fb38ba796', '', 'Set', ['1 set'], 0.7],
    ['Wooden Hair Comb (2 pcs)', 'Hair Dryer & Tools', '🪮', 250, 350, '1680670500665-22e480bcb0fa', '', 'Set', ['1 pc', '2 pcs'], 0.1],
    ['Handmade Bath Soap', 'Bath & Body', '🧼', 180, 230, '1600857544200-b2f666a9a2ec', '', 'Pack', ['1 pc', '3 pcs'], 0.2],
    ['Attar Set (3 bottles)', 'Perfume & Attar', '🌸', 990, 1290, '1669444699729-f55f7cf9f82b', '', 'Set', ['1 bottle', '3 bottles'], 0.2],
    ['Skincare Combo', 'Combo Offers', '🎁', 1990, 2650, '1598440947619-2c35fc9aa908', '', 'Set', ['1 set'], 0.6],
    ['Moisturizing Face Cream', 'Skincare', '🧴', 690, 950, '1585945037805-5fd82c2e60b1', '', 'Size', ['50 g', '100 g'], 0.1],
    ['Black Mascara', 'Makeup', '👁️', 590, 750, '1631214540553-ff044a3ff1d4', 'x', 'Type', ['Waterproof'], 0.05],
    ['Shampoo & Conditioner Set', 'Hair Care', '🧴', 1150, 1500, '1786737554096-4b22c03ad991', 'x', 'Set', ['1 set'], 0.8],
    ['Shiny Nail Polish (4 pcs)', 'Nail Polish', '💅', 350, 450, '1602585578130-c9076e09330d', 'x', 'Set', ['4 pcs'], 0.2],
    ['Glow Serum with Dropper', 'Skincare', '🧴', 790, 990, '1713768704571-6aeb0d0e5105', 'x', 'Size', ['30 ml'], 0.1],
    ['Perfume Gift Pair', 'Perfume & Attar', '🎁', 2290, 2900, '1622618991746-fe6004db3a47', 'x', 'Set', ['2 bottles'], 0.6],
    ['Hair Oil, Pure', 'Hair Care', '🫒', 350, 450, '1671493235081-5842463637cd', 'x', 'Size', ['100 ml', '200 ml'], 0.2],
    ['Bridal Makeup Combo', 'Combo Offers', '👰', 4990, 5990, '1567721913486-6585f069b332', 'x', 'Set', ['1 set'], 1.2],
    ['Lipstick Shades (4)', 'Makeup', '💄', 1250, 1600, '1631214499500-2e34edcaccfe', 'x', 'Set', ['4 shades'], 0.1],
    ['Body Lotion 200 ml', 'Bath & Body', '🧴', 450, 600, '1620916566398-39f1143ab7be', 'x', 'Size', ['200 ml', '400 ml'], 0.3],
    ['Comb, Clip & Band Set', 'Hair Dryer & Tools', '🎀', 390, 490, '1522336284037-91f7da073525', 'x', 'Set', ['1 set'], 0.2],
    ['Pink Body Wash Tube', 'Bath & Body', '🧴', 480, 600, '1649005203762-8bbd673468dc', 'x', 'Size', ['200 ml'], 0.3],
    ['Small Gold Earrings', 'Jewellery', '💍', 490, 650, '1608508644127-ba99d7732fee', 'x', 'Colour', ['Gold'], 0.05],
    ['Bright Nail Colours (5)', 'Nail Polish', '💅', 420, 550, '1667242197482-ffe672de74da', 'x', 'Set', ['5 pcs'], 0.3],
    ['Glass Bottle Attar', 'Perfume & Attar', '🌸', 650, 850, '1615634260167-c8cdede054de', 'x', 'Size', ['6 ml', '12 ml'], 0.1],
    ['Makeup Combo Box', 'Combo Offers', '🎁', 2890, 3800, '1631730486572-226d1f595b68', 'x', 'Set', ['1 set'], 0.8],
    ['Compact Powder & Brush', 'Makeup', '🪞', 650, 790, '1596462502278-27bfdc403348', 'x', 'Shade', ['Light', 'Medium'], 0.1],
    ['Hair Brush, Wooden', 'Hair Dryer & Tools', '🪮', 320, 420, '1669646100849-8c064be27dfd', 'x', 'Size', ['Medium'], 0.1],
    ['Hair Serum', 'Hair Care', '🧴', 590, 750, '1707539160277-e39464517645', 'x', 'Size', ['50 ml'], 0.1],
    ['Lip & Hand Balm Set', 'Bath & Body', '🍓', 390, 490, '1783749924196-409163f4807b', 'x', 'Set', ['2 pcs'], 0.1],
    ['Skincare Cream Jar', 'Skincare', '🧴', 850, 1050, '1763503839418-2b45c3d7a3c3', 'x', 'Size', ['50 g'], 0.2],
    ['Eye Pencil & Mascara', 'Makeup', '✏️', 450, 580, '1709495224787-0744d996fa58', 'x', 'Colour', ['Black'], 0.05],
    ['Gift Combo for Her', 'Combo Offers', '🎁', 2490, 2890, '1676570092589-a6c09ecbb373', 'x', 'Set', ['1 set'], 1],
    ['White Lotion Pump', 'Bath & Body', '🧴', 520, 690, '1655892810227-c0cffe1d9717', 'x', 'Size', ['300 ml'], 0.4],
  ]);
  every('beauty');
  Object.assign(window.ROSE_CAT_BN, { 'Makeup': 'মেকআপ', 'Skincare': 'স্কিন কেয়ার', 'Hair Care': 'চুলের যত্ন', 'Bath & Body': 'সাবান, লোশন', 'Nail Polish': 'নেইল পলিশ', 'Hair Dryer & Tools': 'হেয়ার ড্রায়ার, চিরুনি', 'Combo Offers': 'কম্বো অফার', 'Jewellery': 'গহনা' });

  // 12 · FURNITURE (no people in any picture)
  fill('homenest', {
    tagline: 'সোফা, খাট, আলমারি, ডাইনিং, পর্দা', logo: '🛋️', type: 'Furniture & home',
    banners: [
      { title: 'Sofas, Beds & Wardrobes', badge: 'Up to 15% OFF', icon: '🛋️', bg: 'linear-gradient(120deg,#f5e6d3,#d6a77a)', img: 'photo-1583847268964-b28dc8f51f92' },
      { title: 'Dining Sets for the Family', badge: '4 to 8 seats', icon: '🍽️', bg: 'linear-gradient(120deg,#ffedd5,#fdba74)', img: 'photo-1758977404039-6e834be8eca8' },
      { title: 'Office Table & Chair', badge: 'Ready stock', icon: '💺', bg: 'linear-gradient(120deg,#e2e8f0,#94a3b8)', img: 'photo-1704655295066-681e61ecca6b' },
      { title: 'Mirror, Lamp, Curtain & Rug', badge: 'From 1,250 Tk', icon: '🪞', bg: 'linear-gradient(120deg,#dcfce7,#86efac)', img: 'photo-1618220252344-8ec99ec624b1' },
    ],
    trust: ['🔧 Free fitting at home', '🪵 Solid wood, 5 years', '🚚 Own van in Dhaka', '💳 Pay in parts'],
    categories: [['Sofas', '🛋️'], ['Beds', '🛏️'], ['Wardrobes', '🚪'], ['Dining', '🍽️'], ['Chairs', '🪑'], ['Office', '💺'], ['TV Cabinets', '📺'], ['Book Shelves', '📚'], ['Mirrors', '🪞'], ['Lighting', '💡'], ['Rugs & Mats', '🧶'], ['Curtains', '🪟'], ['Mattress & Bed Sheets', '🛏️'], ['Baskets & Small Tables', '🧺']],
    sectionTitle: 'For Your Home',
    note: 'Want your own size or colour? Send us the size; we make it in 10-15 days. Fitting at home is free.',
  }, [
    ['Green Fabric Sofa, 3 Seater', 'Sofas', '🛋️', 38500, 44000, '1555041469-a586c61ea9bc', '', 'Size', ['2 seater', '3 seater'], 45],
    ['Wooden Wardrobe, 4 Door', 'Wardrobes', '🚪', 42500, 48000, '1706734463726-0ed0e7de3e4e', '', 'Size', ['3 door', '4 door'], 90],
    ['Wooden Double Bed', 'Beds', '🛏️', 32000, 38000, '1617325247661-675ab4b64ae2', '', 'Size', ['Double', 'King'], 70],
    ['Dining Table with 6 Chairs', 'Dining', '🍽️', 48500, 54000, '1758977404039-6e834be8eca8', '', 'Size', ['4 seat', '6 seat'], 80],
    ['Round Wall Mirror', 'Mirrors', '🪞', 3900, 4500, '1592048401715-d18c53553bd0', '', 'Size', ['18 inch', '24 inch'], 4],
    ['Study & Computer Table', 'Office', '🖥️', 9800, 11500, '1611269154421-4e27233ac5c7', '', 'Size', ['4 ft', '5 ft'], 22],
    ['White TV Cabinet', 'TV Cabinets', '📺', 16500, 18900, '1657524520861-0b2690efc2b2', '', 'Size', ['5 ft', '6 ft'], 38],
    ['Yellow Accent Chair', 'Chairs', '🪑', 8900, 10500, '1586023492125-27b2c045efd7', '', 'Colour', ['Yellow', 'Grey'], 14],
    ['Wooden Book Shelf', 'Book Shelves', '📚', 18500, 21000, '1593430980369-68efc5a5eb34', '', 'Size', ['5 shelf', '7 shelf'], 45],
    ['Spring Mattress', 'Mattress & Bed Sheets', '🛏️', 14500, 16900, '1647376036543-f9f543601a1d', '', 'Size', ['Single', 'Double', 'King'], 24],
    ['Copper Pendant Lamps', 'Lighting', '💡', 2990, 3990, '1540932239986-30128078f3c5', '', 'Set', ['1 pc', '3 pcs'], 2],
    ['White Window Curtain', 'Curtains', '🪟', 1450, 1800, '1473252812967-d565c3607e28', '', 'Size', ['5 ft', '7 ft'], 1.2],
    ['Round Jute Rug', 'Rugs & Mats', '🧶', 4500, 5400, '1762758889413-64d717f81b0d', '', 'Size', ['4 ft', '6 ft'], 4],
    ['Red Fabric Sofa', 'Sofas', '🛋️', 34500, 39000, '1567016432779-094069958ea5', '', 'Size', ['2 seater', '3 seater'], 42],
    ['Sliding Door Wardrobe', 'Wardrobes', '🚪', 58000, 64000, '1672137233327-37b0c1049e77', '', 'Size', ['6 ft', '8 ft'], 120],
    ['Office Rolling Chair', 'Office', '💺', 9800, 11500, '1612372606404-0ab33e7187ee', '', 'Colour', ['Brown', 'Black'], 15],
    ['Boss Office Table', 'Office', '🗂️', 32500, 36500, '1704655295066-681e61ecca6b', 'x', 'Size', ['5 ft', '6 ft'], 60],
    ['King Bed with Headboard', 'Beds', '🛏️', 45000, 52000, '1505693416388-ac5ce068fe85', 'x', 'Size', ['Queen', 'King'], 85],
    ['White Simple Bed', 'Beds', '🛏️', 28500, 33000, '1635594202056-9ea3b497e5c0', 'x', 'Size', ['Double', 'Queen'], 60],
    ['Brown Leather Sofa', 'Sofas', '🛋️', 42000, 48500, '1691480152351-4b3f2c89ccff', 'x', 'Size', ['2 seater', '3 seater'], 50],
    ['Wooden Side Cabinet', 'TV Cabinets', '🗄️', 19500, 22500, '1718524767499-7fe3a6ab4f8c', 'x', 'Size', ['4 ft', '5 ft'], 36],
    ['Royal Design Mirror', 'Mirrors', '🪞', 6500, 7800, '1612392549386-b6969764af6f', 'x', 'Colour', ['Gold'], 7],
    ['Bamboo Hanging Lamp', 'Lighting', '💡', 1490, 1850, '1794185704264-1c156b7a0c49', 'x', 'Size', ['Small', 'Big'], 1.2],
    ['Cane Arm Chair', 'Chairs', '🪑', 7500, 8900, '1758486561455-ebd0d3ba7423', 'x', 'Colour', ['Natural'], 8],
    ['Dining Set, White & Black', 'Dining', '🍽️', 29500, 34000, '1657524398377-567034729507', 'x', 'Size', ['4 seat', '6 seat'], 55],
    ['Brown Curtain Pair', 'Curtains', '🪟', 2450, 2990, '1778731660454-38133bfb3a3d', 'x', 'Size', ['5 ft', '7 ft'], 2],
    ['White Bed Sheet & Pillow Set', 'Mattress & Bed Sheets', '🛏️', 1650, 2100, '1762199904138-d163fe89540a', 'x', 'Size', ['Double', 'King'], 1.8],
    ['Big Library Shelf', 'Book Shelves', '📚', 34000, 38500, '1594620302200-9a762244a156', 'x', 'Size', ['6 ft', '8 ft'], 85],
    ['Side Table with Book Rack', 'Baskets & Small Tables', '🪵', 4900, 5900, '1611486212557-88be5ff6f941', 'x', 'Colour', ['Wood'], 9],
    ['Wooden Bar Stool', 'Chairs', '🪑', 3200, 3900, '1503602642458-232111445657', 'x', 'Set', ['1 pc', '2 pcs'], 5],
    ['Beige Sofa', 'Sofas', '🛋️', 36500, 41500, '1775029676739-86443af4010d', 'x', 'Size', ['2 seater', '3 seater'], 44],
    ['Glass Door Showcase', 'TV Cabinets', '🗄️', 24500, 28000, '1618682214269-9a14feafc2ee', 'x', 'Size', ['4 ft', '6 ft'], 55],
    ['Mirror with Shoe Bench', 'Mirrors', '🪞', 12500, 14900, '1618220252344-8ec99ec624b1', 'x', 'Set', ['1 set'], 24],
    ['Black Pendant Lamp', 'Lighting', '💡', 2600, 3200, '1592622515232-6e3e2a0d3d9a', 'x', 'Colour', ['Black', 'White'], 1.5],
    ['Round Arm Chair', 'Chairs', '🪑', 12500, 14800, '1759722667456-71e7bfd118b2', 'x', 'Colour', ['White', 'Grey'], 18],
    ['Braided Floor Mat', 'Rugs & Mats', '🧶', 1950, 2400, '1766405831946-2b7f1653ed8f', 'x', 'Size', ['3 ft', '5 ft'], 2],
    ['Woven Basket Set', 'Baskets & Small Tables', '🧺', 650, 850, '1626037235530-fe56de7d6459', 'x', 'Set', ['1 pc', '3 pcs'], 0.8],
    ['Executive Chair', 'Office', '💺', 18900, 21500, '1770316320132-e082373dd3f6', 'x', 'Colour', ['Black'], 20],
    ['Family Dining Table', 'Dining', '🍽️', 38500, 43000, '1604578762246-41134e37f9cc', 'x', 'Size', ['6 seat', '8 seat'], 75],
    ['Open Walk-in Wardrobe', 'Wardrobes', '🚪', 89000, 99000, '1649361811423-a55616f7ab11', 'x', 'Size', ['Custom'], 180],
    ['Bed with Side Table', 'Beds', '🛏️', 47500, 54000, '1779903726446-6f796d533d47', 'x', 'Size', ['Queen', 'King'], 90],
    ['Sheer White Curtain', 'Curtains', '🪟', 1250, 1550, '1573507811472-909cd17e834d', 'x', 'Size', ['7 ft'], 1],
  ]);
  every('furniture');
  Object.assign(window.ROSE_CAT_BN, { 'Sofas': 'সোফা', 'Beds': 'খাট', 'Wardrobes': 'আলমারি', 'Dining': 'ডাইনিং', 'Chairs': 'চেয়ার', 'Office': 'অফিস ফার্নিচার', 'TV Cabinets': 'টিভি কেবিনেট, শোকেস', 'Book Shelves': 'বইয়ের তাক', 'Mirrors': 'আয়না', 'Lighting': 'বাতি', 'Rugs & Mats': 'কার্পেট, ম্যাট', 'Curtains': 'পর্দা', 'Mattress & Bed Sheets': 'তোশক, বেডশিট', 'Baskets & Small Tables': 'ঝুড়ি, ছোট টেবিল' });

  // 13 · CAKE, FLOWERS & GIFTS (no people in any picture)
  fill('cakehouse', {
    tagline: 'কেক, পেস্ট্রি, ফুল, টেডি, গিফট', logo: '🎂', type: 'Cake, flowers & gifts',
    banners: [
      { title: 'Birthday Cakes with a Name', badge: 'Order 1 day before', icon: '🎂', bg: 'linear-gradient(120deg,#fce7f3,#f9a8d4)', img: 'photo-1558301211-0d8c8ddee6ec' },
      { title: 'Flowers & Gift Boxes', badge: 'Same day in Dhaka', icon: '💐', bg: 'linear-gradient(120deg,#ffe4e6,#fda4af)', img: 'photo-1759420303135-0224b8d9b798' },
      { title: 'Balloons, Candles & Teddy', badge: 'Full party set', icon: '🎈', bg: 'linear-gradient(120deg,#fef3c7,#fcd34d)', img: 'photo-1530103862676-de8c9debad1d' },
      { title: 'Pastry, Macarons & Cookies', badge: 'From 150 Tk', icon: '🍰', bg: 'linear-gradient(120deg,#dcfce7,#86efac)', img: 'photo-1596130279625-14e446d6b01e' },
    ],
    trust: ['🎂 Baked the same day', '✍️ Name written free', '🚚 In a cool box', '💵 Cash on delivery'],
    categories: [['Birthday Cakes', '🎂'], ['Pastry & Slices', '🍰'], ['Cupcakes', '🧁'], ['Cookies & Macarons', '🍪'], ['Chocolates', '🍫'], ['Flowers', '💐'], ['Gift Boxes', '🎁'], ['Balloons & Party', '🎈'], ['Teddy & Cards', '🧸']],
    sectionTitle: 'For the Happy Day',
    note: 'Order a cake one day before and write the name in the order note. Small gifts go the same day.',
  }, [
    ['Chocolate Birthday Cake', 'Birthday Cakes', '🎂', 1350, 1600, '1606983340126-99ab4feaa64a', '', 'Weight', ['1 lb', '2 lb', '3 lb'], 1],
    ['Strawberry Pastry', 'Pastry & Slices', '🍰', 150, 180, '1602663491496-73f07481dbea', '', 'Pack', ['1 pc', '4 pcs', '6 pcs'], 0.2],
    ['Flower Bouquet in a Box', 'Flowers', '💐', 1590, 1900, '1759420303135-0224b8d9b798', '', 'Size', ['Small', 'Big'], 0.8],
    ['Brown Teddy Bear', 'Teddy & Cards', '🧸', 850, 1100, '1602734846297-9299fc2d4703', '', 'Size', ['12 inch', '24 inch', '36 inch'], 0.7],
    ['Party Balloon Pack', 'Balloons & Party', '🎈', 250, 320, '1530103862676-de8c9debad1d', '', 'Pack', ['25 pcs', '50 pcs'], 0.2],
    ['Cupcakes Box (6 pcs)', 'Cupcakes', '🧁', 690, 850, '1486427944299-d1955d23e34d', '', 'Pack', ['6 pcs', '12 pcs'], 0.6],
    ['Macarons Box', 'Cookies & Macarons', '🌈', 590, 750, '1676292943577-65f74f4a52e2', '', 'Pack', ['6 pcs', '12 pcs'], 0.3],
    ['Wrapped Surprise Gift Box', 'Gift Boxes', '🎁', 1290, 1590, '1549465220-1a8b9238cd48', '', 'Size', ['Small', 'Medium', 'Big'], 1],
    ['Black Forest Cake', 'Birthday Cakes', '🎂', 1450, 1700, '1606890737304-57a1ca8a5b62', '', 'Weight', ['1 lb', '2 lb', '3 lb'], 1],
    ['Assorted Chocolate Box', 'Chocolates', '🍫', 1190, 1450, '1687795097254-f019f9d7fd17', '', 'Pack', ['12 pcs', '24 pcs'], 0.4],
    ['Sunflower Bouquet', 'Flowers', '🌻', 1490, 1790, '1593026238161-ac5f86e5ef79', '', 'Pack', ['5 flowers', '10 flowers'], 0.6],
    ['Happy Birthday Candle Set', 'Balloons & Party', '🕯️', 180, 230, '1464349153735-7db50ed83c84', '', 'Set', ['1 set'], 0.1],
    ['Chocolate Drip Cake', 'Birthday Cakes', '🎂', 1650, 1950, '1588195538326-c5b1e9f80a1b', '', 'Weight', ['1 lb', '2 lb', '3 lb'], 1.2],
    ['Butter Cookies Bowl', 'Cookies & Macarons', '🍪', 520, 650, '1558961363-fa8fdf82db35', '', 'Weight', ['250 g', '500 g'], 0.5],
    ['Flowers & Gift Box Combo', 'Gift Boxes', '🎁', 2290, 2800, '1759420319818-1a2c8684a584', '', 'Set', ['1 set'], 1.4],
    ['Orange Layer Cake Slice', 'Pastry & Slices', '🍰', 180, 220, '1624000961428-eeece184988b', 'x', 'Pack', ['1 pc', '4 pcs'], 0.2],
    ['Pink Fondant Cake', 'Birthday Cakes', '🎂', 2490, 2900, '1558301211-0d8c8ddee6ec', 'x', 'Weight', ['2 lb', '3 lb'], 1.4],
    ['Red Velvet Cupcakes', 'Cupcakes', '🧁', 790, 950, '1614707267537-b85aaf00c4b7', 'x', 'Pack', ['6 pcs', '12 pcs'], 0.6],
    ['Teddy with Red Ribbon', 'Teddy & Cards', '🧸', 690, 890, '1556012018-50c5c0da73bf', 'x', 'Size', ['12 inch', '18 inch'], 0.5],
    ['Pink & Gold Balloons', 'Balloons & Party', '🎈', 350, 450, '1509909756405-be0199881695', 'x', 'Pack', ['25 pcs', '50 pcs'], 0.2],
    ['Chocolate Chip Cookies (12)', 'Cookies & Macarons', '🍪', 450, 550, '1499636136210-6f4ee915583e', 'x', 'Pack', ['12 pcs', '24 pcs'], 0.4],
    ['Mini Chocolate Cake Slice', 'Pastry & Slices', '🍰', 160, 200, '1722673353577-350697f89b31', 'x', 'Pack', ['1 pc', '4 pcs'], 0.2],
    ['Peach & White Bouquet', 'Flowers', '💐', 1890, 2250, '1572454591674-2739f30d8c40', 'x', 'Size', ['Medium', 'Big'], 0.8],
    ['Greeting Card & Envelope', 'Teddy & Cards', '💌', 80, 110, '1566125882500-87e10f726cdc', 'x', 'Pack', ['1 pc', '5 pcs'], 0.05],
    ['Candle Birthday Cake', 'Birthday Cakes', '🎂', 1290, 1500, '1545696563-af8f6ec2295a', 'x', 'Weight', ['1 lb', '2 lb', '3 lb'], 1],
    ['Dark Chocolate Bars', 'Chocolates', '🍫', 590, 720, '1623660053975-cf75a8be0908', 'x', 'Weight', ['200 g', '500 g'], 0.3],
    ['Colourful Macarons (12)', 'Cookies & Macarons', '🌈', 990, 1190, '1596130279625-14e446d6b01e', 'x', 'Pack', ['12 pcs', '24 pcs'], 0.4],
    ['Food Gift Basket', 'Gift Boxes', '🧺', 3490, 3990, '1508899203029-1c9eb493c9bd', 'x', 'Size', ['Medium', 'Big'], 2.5],
    ['Vanilla Sprinkle Cupcakes', 'Cupcakes', '🧁', 690, 820, '1778904912387-f9d856a8526a', 'x', 'Pack', ['6 pcs', '12 pcs'], 0.6],
    ['Pink Rose Bunch', 'Flowers', '🌹', 1290, 1490, '1582794543139-8ac9cb0f7b11', 'x', 'Pack', ['6 flowers', '12 flowers'], 0.5],
    ['Berry Cake Slice', 'Pastry & Slices', '🍰', 190, 230, '1575919361890-69028a013637', 'x', 'Pack', ['1 pc', '4 pcs'], 0.2],
    ['White Teddy, Soft', 'Teddy & Cards', '🧸', 590, 750, '1652501595862-1d06fe543544', 'x', 'Size', ['10 inch'], 0.4],
    ['Red Heart Chocolate Box', 'Chocolates', '💝', 690, 850, '1656821991459-ae723d90d648', 'x', 'Pack', ['6 pcs', '12 pcs'], 0.2],
    ['Date Cake (Number on Top)', 'Birthday Cakes', '🎂', 1490, 1750, '1774290686682-ac824d987a9e', 'x', 'Weight', ['1 lb', '2 lb', '3 lb'], 1],
    ['Ribbon Gift Box', 'Gift Boxes', '🎀', 890, 1090, '1668127039852-0e7c8b3a1601', 'x', 'Size', ['Small', 'Medium'], 0.6],
    ['Cherry Black Forest Slice', 'Pastry & Slices', '🍰', 180, 220, '1582716401301-b2407dc7563d', 'x', 'Pack', ['1 pc', '4 pcs'], 0.2],
    ['Pink Card Envelope', 'Teddy & Cards', '💌', 60, 80, '1554894872-4e447dadac68', 'x', 'Pack', ['1 pc', '10 pcs'], 0.05],
    ['Chocolate Cupcakes', 'Cupcakes', '🧁', 750, 900, '1640806354740-d47c98c190ea', 'x', 'Pack', ['6 pcs', '12 pcs'], 0.6],
    ['Rose Bouquet, Wrapped', 'Flowers', '💐', 1690, 1990, '1523693916903-027d144a2b7d', 'x', 'Size', ['Medium', 'Big'], 0.7],
  ]);
  every('cake');
  Object.assign(window.ROSE_CAT_BN, { 'Birthday Cakes': 'জন্মদিনের কেক', 'Pastry & Slices': 'পেস্ট্রি', 'Cupcakes': 'কাপকেক', 'Cookies & Macarons': 'কুকিজ, ম্যাকারন', 'Chocolates': 'চকলেট', 'Flowers': 'ফুল', 'Gift Boxes': 'গিফট বক্স', 'Balloons & Party': 'বেলুন, মোমবাতি', 'Teddy & Cards': 'টেডি, কার্ড' });

  // 14 · TOURS: no people in any picture, the right place in each picture, more tours and hotel rooms (Dec 27 2026 00:55, 00:59)
  (function () {
    var T0 = S.tour, pic = { 'Dubai 5 Days': '1512453979798-5ea266f8880c', 'Malaysia 5 Days': '1597148543182-830ef7bbb904', 'Darjeeling & Gangtok 6 Days': '1765419102897-0f2328de11e2', 'Maldives 4 Days': '1514282401047-d79a71a590e8', 'Maldives Honeymoon 4 Days': '1590523277543-a94d2e4eb00b', 'Kathmandu & Pokhara 5 Days': '1691885770413-7cba2e97c779', 'Sonadia Island Camping': '1537905569824-f89f14cceb68', 'Tanguar Haor Boat 2 Days': '1771775580472-2ae470f7e25f' };
    T0.products.forEach(function (p) { if (pic[p[0]]) p[6] = 'photo-' + pic[p[0]]; });
    [['Singapore 4 Days', 'International', '✈️', 78000, 85000, '1525625293386-3f8f99389edd'], ['Delhi, Agra & Taj Mahal 6 Days', 'International', '✈️', 45000, 49500, '1564507592333-c60657eea523'],
      ['Hotel Room, Cox\'s Bazar (1 night)', 'Hotel & Resort', '🏨', 4500, 5500, '1618773928121-c32242e63f39'], ['Wooden Cottage, Sylhet (1 night)', 'Hotel & Resort', '🏨', 6500, 7500, '1611892440504-42a792e24d32'], ['Family Room, Kuakata (1 night)', 'Hotel & Resort', '🏨', 5200, 6000, '1781572725438-ac8c41476752'],
      ['Night Camping by the Lake', 'Day Trip & Camping', '⛺', 2900, 3500, '1599753642061-84495820669f'], ['Padma River Boat Day', 'Day Trip & Camping', '⛵', 1800, 2200, '1560448875-99481236edfe'], ['Forest Star Camp 2 Days', 'Day Trip & Camping', '⛺', 4200, 4900, '1504851149312-7a075b496cc7']]
      .forEach(function (r) { T0.products.push([r[0], r[1], r[2], r[3], r[4], '', 'photo-' + r[5], 'x']); });
    T0.categories.push(['Hotel & Resort', '🏨'], ['Day Trip & Camping', '⛺']);
    T0.banners[0].img = 'photo-1590603740183-980e7f6920eb'; T0.trust = ['🧭 Guide goes with you', '🚌 AC bus, hotel, food', '💬 Help on WhatsApp', '🏷️ No hidden cost'];
    Object.assign(window.ROSE_CAT_BN, { Beach: 'সমুদ্র', Hills: 'পাহাড়', Nature: 'প্রকৃতি', International: 'বিদেশ', Honeymoon: 'হানিমুন', 'Hotel & Resort': 'হোটেল, রিসোর্ট', 'Day Trip & Camping': 'একদিনের ট্যুর, ক্যাম্পিং' });

    // 15 · MACHINES & PARTS: no people, more motors, bearings, meters and sewing things
    var M = S.powertech, mp = { 'Servo Motor for Sewing Machine 550 W': '1563456020111-f02d832ae94c', 'Sewing Machine Control Box': '1576446468729-7674e99608f5', 'AC Servo Motor 750 W + Drive': '1781111917716-3d8ed4e18d39' };
    M.products.forEach(function (p) { if (mp[p[0]]) p[6] = 'photo-' + mp[p[0]]; });
    [['Motor Coil & Stator', 'Motors & Bearings', '🌀', 4500, 5200, '1692719094491-2746e82a8595'], ['Taper Roller Bearing', 'Motors & Bearings', '⚙️', 650, 790, '1643933871541-090062935680'], ['Ball Bearing & Chain', 'Motors & Bearings', '⚙️', 890, 1090, '1580327947782-55ff50b37f01'], ['Steel Balls (100 pcs)', 'Motors & Bearings', '⚪', 450, 550, '1683308743837-e6ba8cdeb60a'],
      ['Sewing Machine', 'Sewing Machine Parts', '🧵', 14500, 16900, '1466027397211-20d0f2449a3f'], ['Sewing Thread Cones (12 pcs)', 'Sewing Machine Parts', '🧵', 780, 950, '1660733101195-f688256c8854'], ['Tailor Kit: Scissors, Tape, Thread', 'Sewing Machine Parts', '✂️', 650, 790, '1578353022142-09264fd64295'], ['Thread Spool Box (30 pcs)', 'Sewing Machine Parts', '🧵', 550, 690, '1750102293193-802af065736c'],
      ['MCB Circuit Breaker', 'Panels & Sensors', '🔌', 420, 520, '1544724569-5f546fd6f2b5'], ['Breaker Panel, Ready Made', 'Panels & Sensors', '🎛️', 12500, 14500, '1635335874521-7987db781153'],
      ['Digital Multimeter', 'Tools', '📟', 1250, 1550, '1619345371662-fccc15cc4814'], ['Clamp Meter', 'Tools', '📟', 1650, 1990, '1553873002-785d775854c9'], ['Cordless Drill 18V', 'Tools', '🔧', 4500, 5400, '1645651964715-d200ce0939cc'], ['Drill & Angle Grinder Set', 'Tools', '🔧', 6900, 7900, '1518709414768-a88981a4515d']]
      .forEach(function (r) { M.products.push([r[0], r[1], r[2], r[3], r[4], '', 'photo-' + r[5], 'x']); });
    M.categories.push(['Motors & Bearings', '⚙️', '', '', 'x']); M.banners[1].img = 'photo-1466027397211-20d0f2449a3f';
    M.banners.push({ title: 'Bearings, Meters & Hand Tools', badge: 'From 420 Tk', icon: '🔧', bg: 'linear-gradient(120deg,#e2e8f0,#94a3b8)', img: 'photo-1518709414768-a88981a4515d' });
    Object.assign(window.ROSE_CAT_BN, { 'VFD Inverters': 'ভিএফডি', PLC: 'পিএলসি', 'HMI Screens': 'টাচ স্ক্রিন', 'Servo Motors': 'সার্ভো মোটর', 'Sewing Machine Parts': 'সেলাই মেশিন, সুতা', 'IGBT & Boards': 'আইজিবিটি, বোর্ড', 'Panels & Sensors': 'প্যানেল, সেন্সর', 'Motors & Bearings': 'মোটর, বিয়ারিং', Tools: 'যন্ত্রপাতি', 'Bike & Car': 'বাইক, গাড়ি' });
  })();
  every('tour'); every('industrial');

  // Dec 27 2026 01:44: every machine and hotel has its own choices (thread is not sold by kW), and a category that has only
  // demo products is not copied into a new real shop (no empty section there)
  (function () {
    var own = function (n, label, opts, kg) { D[n] = D[n] || { specs: {} }; D[n].label = label; D[n].opts = opts; D[n].kg = kg; };
    S.powertech.options = null;
    own('Motor Coil & Stator', 'Power', ['0.5 HP', '1 HP', '2 HP'], 4); own('Taper Roller Bearing', 'Size', ['30204', '30205', '30206'], 0.4); own('Ball Bearing & Chain', 'Size', ['6204', '6205', '6206'], 0.6); own('Steel Balls (100 pcs)', 'Size', ['4 mm', '6 mm', '8 mm'], 0.5);
    own('Sewing Machine', 'Type', ['Hand', 'Foot'], 14); own('Sewing Thread Cones (12 pcs)', 'Colour', ['Mixed', 'White', 'Black'], 1.2); own('Tailor Kit: Scissors, Tape, Thread', 'Set', ['1 set'], 0.6); own('Thread Spool Box (30 pcs)', 'Colour', ['Mixed'], 0.5);
    own('MCB Circuit Breaker', 'Ampere', ['16 A', '32 A', '63 A'], 0.2); own('Breaker Panel, Ready Made', 'Lines', ['8', '12', '24'], 9); own('Digital Multimeter', 'Colour', ['Black', 'Yellow'], 0.4); own('Clamp Meter', 'Range', ['400 A', '600 A'], 0.5); own('Cordless Drill 18V', 'Battery', ['1 battery', '2 batteries'], 2); own('Drill & Angle Grinder Set', 'Set', ['1 set'], 4);
    ["Hotel Room, Cox's Bazar (1 night)", 'Wooden Cottage, Sylhet (1 night)', 'Family Room, Kuakata (1 night)'].forEach(function (n) { own(n, 'Nights', ['1 night', '2 nights', '3 nights'], 0); });
    Object.keys(S).forEach(function (k) { S[k].categories.forEach(function (c) { if (!S[k].products.some(function (p) { return p[1] === c[0] && p[7] !== 'x'; })) { c[2] = c[2] || ''; c[3] = c[3] || ''; c[4] = 'x'; } }); });
  })();

  // the places in every list
  var all = {}, rest = ['shopshotoi', 'noorislamic'], order = Object.keys(S).filter(function (k) { return k !== 'thalabati' && k !== 'electrohaat'; });
  order = order.map(function (k) { return k === 'shopshotoi' ? 'gadgetzone' : k === 'gadgetzone' ? 'thalabati' : k === 'noorislamic' ? 'electrohaat' : k; });
  Object.keys(S).forEach(function (k) { all[k] = S[k]; delete S[k]; });
  order.forEach(function (k) { S[k] = all[k]; });
  rest.forEach(function (k) { if (all[k]) Object.defineProperty(S, k, { value: all[k], enumerable: false, configurable: true }); });
})();
