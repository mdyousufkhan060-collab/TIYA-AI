/* LOCKED (owner, Nov 28 2026): 12 demo designs. Do not change unless the owner asks.
   ROSE Store Builder: demo store data. Photos: Unsplash (free under the Unsplash License). */
window.ROSE_IMG = function (id, w) { if (/^https?:/.test(String(id || ''))) return id; /* Dec 5 2026: full photo links (tour demo) */ return 'https://images.unsplash.com/' + id + '?auto=format&fit=crop&q=70&w=' + (w || 420); }; /* Dec 7 2026 (owner: faster shops): cards 420 px (was 600), big photos ask 900 themselves */
window.ROSE_STORES = {
  foodbazaar: {
    name: 'FoodBazaar', tagline: 'Fresh Food, Better Life', logo: '🍽️', type: 'Food delivery',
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
    name: 'FashionHub', tagline: 'Wear Your Style', logo: '👕', type: 'Clothing',
    color: '#6d28d9', accent: '#facc15', city: 'Dhaka',
    banners: [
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
    name: 'Sotadari', tagline: 'Freshness at Your Door', logo: '🛒', type: 'Grocery',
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
    name: 'ShopShotoi', tagline: 'Shop Smart, Live Better', logo: '🛍️', type: 'Marketplace',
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
    name: 'HomeNest', tagline: 'Furniture for Every Home', logo: '🛋️', type: 'Furniture',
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
    name: 'MediCare', tagline: 'Your Trusted Online Pharmacy', logo: '💊', type: 'Pharmacy',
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
    name: 'PrintPack', tagline: 'Labels, Stickers & Packaging for Your Brand', logo: '🏷️', type: 'Printing & packaging',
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
    name: 'GlowBeauty', tagline: 'Glow With Confidence', logo: '💄', type: 'Beauty & cosmetics',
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
    name: 'GadgetZone', tagline: 'Smart Gadgets, Best Price', logo: '📱', type: 'Electronics & gadgets',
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
    name: 'Noor Islamic', tagline: 'Everything for Your Deen', logo: '🕌', type: 'Islamic store',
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
      ['Wooden Tasbih 99 Beads', 'Tasbih', '📿', 350, 500, '', 'photo-1682761794593-9687dcfd1d1c'],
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
    name: 'BoiGhor', tagline: 'Books for Every Reader', logo: '📚', type: 'Books & stationery',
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
    name: 'CakeHouse', tagline: 'Fresh Cakes & Sweet Gifts', logo: '🎂', type: 'Cake & gifts',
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
    name: 'Double Line Tours', tagline: 'Explore Bangladesh & Beyond', logo: '✈️', type: 'Tours & travel',
    color: '#0b7a6b', accent: '#ff8a3d', city: 'Dhaka',
    banners: [
      { title: 'Holiday Packages with Hotel, Transport & Guide', badge: 'Book with advance', icon: '🏖️', bg: 'linear-gradient(120deg,#99f6e4,#0b7a6b)', img: 'https://ukgwipazzjstjkdfaozg.supabase.co/storage/v1/object/public/public-assets/demos/tour/hero.jpg' },
      { title: 'Thailand, Nepal & More — Visa Help Included', badge: 'International', icon: '✈️', bg: 'linear-gradient(120deg,#fed7aa,#ff8a3d)', img: 'https://ukgwipazzjstjkdfaozg.supabase.co/storage/v1/object/public/public-assets/demos/tour/bangkok.jpg' },
    ],
    trust: ['🛡️ Safe journeys', '🧭 Expert guide', '💬 24/7 WhatsApp help', '🏷️ Clear prices'],
    categories: [['Beach', '🏖️'], ['Hills', '⛰️'], ['Nature', '🌿'], ['International', '✈️'], ['Honeymoon', '💑']],
    sectionTitle: 'Popular Tour Packages',
    products: [
      ["Cox's Bazar 3 Days 2 Nights", 'Beach', '🏖️', 8500, 9500, '', 'https://ukgwipazzjstjkdfaozg.supabase.co/storage/v1/object/public/public-assets/demos/tour/coxsbazar.jpg'],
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
    '<img src="/brand/' + key + '.png" alt="' + b[0] + '" style="height:' + h + 'px;max-width:' + Math.round(h * 3.4) + 'px;object-fit:contain" onerror="this.outerHTML=\'' + txt.replace(/'/g, '') + '\';">' +
    (label && !bare ? '<b style="color:' + b[1] + ';font:800 ' + fs + 'px system-ui,sans-serif;white-space:nowrap">' + label + '</b>' : '') + '</span>';
};

// ROSE / myrosebd.com contact (shown in every store and on the demos page)
window.ROSE_CONTACT = { phones: ['01719188777', '01777885978'], emails: ['info@myrosebd.com', 'md.yousuf.khan060@gmail.com'], admin: 'MD YOUSUF KHAN', site: 'myrosebd.com' };

/* Dec 7 2026 23:20 (owner): every demo category shows 6 products, so people see how a full shop looks. Extra demo
   products only (8th field 'x'); a new real shop made from a design does NOT get them (StartStorePage skips 'x').
   Photos: the same category's own demo photos (then the shop's other photos), so no product is ever without a picture. */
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
  var S = window.ROSE_STORES || {};
  Object.keys(M).forEach(function (k) {
    var st = S[k]; if (!st || !st.products) return;
    var all = st.products.map(function (p) { return p[6]; }).filter(Boolean);
    Object.keys(M[k]).forEach(function (cat) {
      var own = st.products.filter(function (p) { return p[1] === cat && p[6]; }).map(function (p) { return p[6]; });
      var pics = own.concat(all.filter(function (x) { return own.indexOf(x) < 0; }));
      var emo = (st.products.find(function (p) { return p[1] === cat; }) || [])[2] || ((st.categories.find(function (c) { return c[0] === cat; }) || [])[1]) || '🛍️';
      M[k][cat].forEach(function (line, i) {
        var f = line.split('|'); var price = Number(f[1]) || 0; var rx = f[2] === 'rx'; var old = rx ? 0 : Number(f[2]) || 0;
        st.products.push([f[0], cat, emo, price, old > price ? old : 0, rx ? 'rx' : '', pics.length ? pics[(i + 1) % pics.length] : '', 'x']);
      });
    });
  });
})();
