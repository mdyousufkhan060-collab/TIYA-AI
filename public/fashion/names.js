/* 🔒 Dec 28 2026 23:42 (owner: with English on, everything is English): product and category names in English, word by word. A name is changed only when
   every word of it is known here, so nothing half Bangla, half English is ever made. A new word = one more pair. Own file, used by lang.js. */
(function () {
  var P = {
    'থ্রি পিস': 'Three-piece', 'টু পিস': 'Two-piece', 'ওয়ান পিস': 'One-piece', 'টি-শার্ট': 'T-shirt', 'টি শার্ট': 'T-shirt', 'টু টোন': 'Two-tone', 'পিসের প্যাক': '-piece pack', 'পিসের সেট': '-piece set', 'দুই ফিতার': 'Two-strap', 'হালকা রঙের': 'Light', 'গাঢ় সবুজ': 'Dark green', 'গাঢ় নীল': 'Dark blue', 'স্লিম ফিট': 'Slim-fit', 'রেগুলার ফিট': 'Regular-fit', 'ফুল হাতা': 'Full-sleeve', 'হাফ হাতা': 'Half-sleeve', 'ফুল স্লিভ': 'Full-sleeve', 'হাফ স্লিভ': 'Half-sleeve', 'এক্সপোর্ট কোয়ালিটি': 'Export quality', 'নকশি কাঁথা': 'Nakshi kantha', 'টোট ব্যাগ': 'Tote bag', 'জিন্স প্যান্ট': 'Jeans', 'গোল গলা': 'Round-neck', 'ভি গলা': 'V-neck'
  }, W = {
    'সাদা': 'White', 'কালো': 'Black', 'লাল': 'Red', 'নীল': 'Blue', 'সবুজ': 'Green', 'হলুদ': 'Yellow', 'গোলাপি': 'Pink', 'বাদামি': 'Brown', 'মেরুন': 'Maroon', 'কমলা': 'Orange', 'আকাশি': 'Sky blue', 'নেভি': 'Navy', 'বেগুনি': 'Purple', 'ধূসর': 'Grey', 'ছাই': 'Ash', 'ক্রিম': 'Cream', 'সোনালি': 'Golden', 'রুপালি': 'Silver', 'জলপাই': 'Olive', 'খয়েরি': 'Brown', 'রঙিন': 'Colourful', 'হালকা': 'Light', 'গাঢ়': 'Dark',
    'শার্ট': 'Shirt', 'পোলো': 'Polo', 'পাঞ্জাবি': 'Panjabi', 'জিন্স': 'Jeans', 'প্যান্ট': 'Pants', 'ট্রাউজার': 'Trousers', 'হুডি': 'Hoodie', 'সোয়েটার': 'Sweater', 'জ্যাকেট': 'Jacket', 'ব্লেজার': 'Blazer', 'স্যুট': 'Suit', 'কুর্তি': 'Kurti', 'কুর্তা': 'Kurta', 'টপস': 'Tops', 'শাড়ি': 'Saree', 'লেহেঙ্গা': 'Lehenga', 'গাউন': 'Gown', 'বোরকা': 'Borka', 'আবায়া': 'Abaya', 'হিজাব': 'Hijab', 'ওড়না': 'Orna', 'ড্রেস': 'Dress', 'ফ্রক': 'Frock', 'পায়জামা': 'Pajama', 'লুঙ্গি': 'Lungi', 'ফতুয়া': 'Fotua', 'প্লাজো': 'Palazzo', 'লেগিংস': 'Leggings', 'গেঞ্জি': 'Vest', 'মোজা': 'Socks', 'শাল': 'Shawl', 'শর্টস': 'Shorts', 'কটি': 'Koti',
    'জুতা': 'Shoes', 'স্নিকার্স': 'Sneakers', 'স্নিকার': 'Sneaker', 'লোফার': 'Loafers', 'স্যান্ডেল': 'Sandals', 'ব্যাগ': 'Bag', 'হ্যান্ডব্যাগ': 'Handbag', 'ব্যাকপ্যাক': 'Backpack', 'বেল্ট': 'Belt', 'মানিব্যাগ': 'Wallet', 'ওয়ালেট': 'Wallet', 'ঘড়ি': 'Watch', 'হাতঘড়ি': 'Watch', 'সানগ্লাস': 'Sunglasses', 'টুপি': 'Cap', 'ক্যাপ': 'Cap', 'ছাতা': 'Umbrella',
    'সুতি': 'Cotton', 'কটন': 'Cotton', 'সিল্ক': 'Silk', 'লিনেন': 'Linen', 'ডেনিম': 'Denim', 'লেদার': 'Leather', 'ভেলভেট': 'Velvet', 'জামদানি': 'Jamdani', 'বেনারসি': 'Benarasi', 'তাঁতের': 'Handloom', 'কাতান': 'Katan', 'জর্জেট': 'Georgette', 'শিফন': 'Chiffon', 'উলের': 'Woollen',
    'ক্লাসিক': 'Classic', 'স্ট্রাইপ': 'Striped', 'চেক': 'Check', 'প্রিন্টেড': 'Printed', 'এমব্রয়ডারি': 'Embroidered', 'স্লোগান': 'Slogan', 'ক্যাজুয়াল': 'Casual', 'ফরমাল': 'Formal', 'রানিং': 'Running', 'স্পোর্টস': 'Sports', 'পার্টি': 'Party', 'স্কুল': 'School', 'লং': 'Long', 'শর্ট': 'Short', 'বেবি': 'Baby', 'কিডস': 'Kids', 'বাচ্চাদের': 'Kids\'', 'ছেলেদের': 'Boys\'', 'মেয়েদের': 'Women\'s', 'পুরুষদের': 'Men\'s', 'সেট': 'Set', 'প্যাক': 'Pack', 'প্রিমিয়াম': 'Premium', 'নতুন': 'New', 'কম্বো': 'Combo', 'ফ্যাশন': 'Fashion', 'ও': '&', 'এবং': '&', 'আর': '&'
  };
  var K = Object.keys(P).sort(function (a, b) { return b.length - a.length; }), BN = /[\u0980-\u09F2\u09F4-\u09FF]/;
  window.MRF_WORDS = function (s) {
    var o = [], y = ' ' + s.replace(/\u09dc/g, '\u09a1\u09bc').replace(/\u09dd/g, '\u09a2\u09bc').replace(/\u09df/g, '\u09af\u09bc') + ' ';
    K.forEach(function (k) { y = y.split(' ' + k).join(' \u0001' + (o.push(P[k]) - 1) + '\u0002'); });
    y = y.replace(/[\u0980-\u09F2\u09F4-\u09FF]+(-[\u0980-\u09FF]+)*/g, function (w) { return Object.prototype.hasOwnProperty.call(W, w) ? W[w] : w; });
    if (BN.test(y)) return '';
    y = y.replace(/\u0001(\d+)\u0002/g, function (m, n) { return o[n]; }).replace(/ +-piece/g, '-piece').trim();
    return y.charAt(0).toUpperCase() + y.slice(1);
  };
})();
