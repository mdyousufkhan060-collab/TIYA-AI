// 🔒 Dec 25 2026 17:47 (owner: every button must have the right things in it, all free). Own file.
// One line = one template: name · categories · look (tvbuild.js) · how many photos/videos · music (tvmusic.js) · words · sample pictures · options · shape
// Add one: write a line, then run docs/tools/tv-preview.py to make its moving sample (tv/<id>.mp4 + .jpg).
import { R2 } from './tvdata2.js';
import { R3 } from './tvlooks3.js'; // 🔒 Dec 26 2026
import { R4 } from './tvlooks27.js'; // 🔒 Dec 30 2026: the new year
import { tune } from './tvtune.js'; // which music a template gets
export const CATS = [['follow', 'Following'], ['you', 'For you'], ['spark', 'Spark✨'], ['eoy', 'EOY🎆'], ['pro', 'Pro'], ['product', 'Product🛍'], ['daily', 'Daily life'], ['selfie', 'Selfie'], ['velo', 'Velocity'], ['ai', 'AI'], ['lyrics', 'Lyrics'], ['love', 'Relationship'], ['friend', 'Friendship'], ['family', 'Family'], ['meme', 'Meme'], ['school', 'School life'], ['travel', 'Travel'], ['anni', 'Anniversary'], ['fashion', 'Fashion'], ['sport', 'Sports'], ['moti', 'Motivation'], ['food', 'Food'], ['bangla', 'বাংলা'], ['islam', 'Islamic'], ['fav', 'Saved ♡']];
// the series a template belongs to: all made by MY ROSE BD. Following one brings its templates under Following
export const SERIES = { shop: ['ROSE Shop', 'Products, prices, offers', '#e11d48'], cinema: ['ROSE Cinema', 'Film look, travel, big words', '#1d4ed8'], beat: ['ROSE Beat', 'Fast edits on the beat', '#7c3aed'], love: ['ROSE Love', 'Love, weddings, birthdays', '#db2777'], fun: ['ROSE Fun', 'Memes, friends, school', '#ea580c'], bangla: ['ROSE Bangla', 'Bangla words, songs, days', '#15803d'], noor: ['ROSE Noor', 'Eid, Ramadan, Jummah', '#0f766e'], studio: ['ROSE Studio', 'Daily life, selfies, AI', '#475569'] };
const ser = c => (c.includes('islam') ? 'noor' : c.includes('bangla') ? 'bangla' : ['product', 'food'].includes(c[0]) ? 'shop' : ['velo', 'sport'].includes(c[0]) ? 'beat' : ['love', 'anni', 'family'].includes(c[0]) ? 'love' : ['meme', 'friend', 'school'].includes(c[0]) ? 'fun' : ['travel', 'pro', 'moti', 'lyrics'].includes(c[0]) ? 'cinema' : 'studio');
const R = [
  // product
  ['Product Promo', 'product you', 'sell', 4, 'shop_now', ['NEW ARRIVAL', 'TOP QUALITY', 'MADE FOR YOU', 'ONLY 990 TK', 'Order in the inbox'], 'watch fashion market home'],
  ['Flash Sale', 'product spark you', 'shop', 3, 'flash_sale', ['FLASH SALE', '499 TK', 'ORDER NOW', 'Today only', 'Free delivery', 'Limited stock'], 'watch market fashion', { c: ['#e11d48', '#f43f5e'], off: '50%\nOFF' }],
  ['নতুন কালেকশন', 'product bangla fashion', 'shop', 3, 'sunny_day', ['নতুন কালেকশন', '৮৫০ টাকা', 'অর্ডার করুন', 'সেরা মান', 'সব সাইজ আছে', 'সারা দেশে ডেলিভারি'], 'fashion 06 14', { c: ['#0f766e', '#14b8a6'], z: 120 }],
  ['Luxury Watch', 'product pro', 'film', 3, 'luxury', ['TIMELESS', 'Crafted to last', 'Yours today'], 'watch market home', { fi: 'cinedark', f: 'thin', f1: 'serif', z: 84 }],
  ['ধামাকা অফার', 'product bangla', 'sell', 4, 'party_time', ['ধামাকা অফার', 'সেরা দাম', 'সীমিত স্টক', 'মাত্র ৪৯৯ টাকা', 'ইনবক্সে অর্ডার করুন'], 'groc food fashion watch'],
  ['Grocery Day', 'product food', 'shop', 3, 'home_time', ['FRESH TODAY', '120 TK', 'ORDER NOW', 'From the farm', 'Clean and fresh', 'Home delivery'], 'groc food cake', { bk: 'dots', c: ['#15803d', '#16a34a'] }],
  ['Unboxing', 'product daily', 'cuts', 5, 'runway', ['WHAT IS INSIDE?', 'LOOK', 'FEEL', 'LOVE', 'GET YOURS'], 'market watch home book fashion', { fx: ['slowzoom', 'zoomout'], tr: ['slideL', 'wipe'] }],
  ['Before You Buy', 'product', 'rows', 4, 'night_drive', ['Look', 'Quality', 'Price', 'Order today', 'Message us'], 'watch market home fashion', { f: 'big', z: 96 }],
  ['Beauty Shop', 'product selfie', 'mag', 3, 'luxury', ['GLOW', 'BEAUTY · CARE · YOU', 'Soft skin', 'Real colour', 'Order today', 'YOUR SHOP NAME'], '01 26 09', { fi: 'peach' }],
  ['Furniture Look', 'product', 'film', 4, 'golden_hour', ['Your home', 'More comfort', 'More style', 'Visit us today'], 'home book groc market', { f: 'clean', z: 80 }],
  ['Square Ad', 'product you', 'shop', 2, 'shop_now', ['BIG DEAL', '750 TK', 'ORDER NOW'], 'fashion watch', { sq: 1, c: ['#1d4ed8', '#3b82f6'] }, '9:16'],
  // food
  ['Burger Time', 'food product', 'sell', 3, 'flash_sale', ['HUNGRY?', 'JUICY', 'HOT', '250 TK', 'Order now'], 'food cake food', { fi: 'tasty' }],
  ['আজকের মেনু', 'food bangla', 'shop', 3, 'baul_breeze', ['আজকের মেনু', '২২০ টাকা', 'অর্ডার করুন', 'গরম গরম', 'ঘরের স্বাদ', 'দ্রুত ডেলিভারি'], 'food cake groc', { c: ['#b45309', '#d97706'], z: 124 }],
  ['Cake Story', 'food anni', 'cards', 4, 'love_note', ['Sweet day', 'Made with love'], 'cake food groc cake', { pc: ['#ffe4ec', 'rgba(200,80,120,.12)'], f: 'script' }],
  ['Food Vlog', 'food daily', 'cuts', 6, 'funny_walk', ['FOOD VLOG', 'YUM', 'WOW', 'SO GOOD'], 'food cake groc food cake food', { fi: 'tasty', tr: ['slideU', 'zoom'] }],
  ['Recipe Steps', 'food', 'board', 4, 'home_time', ['My recipe', 'Try it at home', 'Step 1', 'Step 2', 'Step 3', 'Done!'], 'groc cake food cake', { pp: 1 }],
  ['Cafe Mood', 'food daily', 'roll', 4, 'lofi_study', ['Coffee & calm', 'slow morning'], '18 28 food 27', { fi: 'latte' }],
  // spark
  ['Glow Up', 'spark selfie you', 'cuts', 6, 'countdown', ['GLOW UP', 'SHINE', 'BRIGHT', 'THIS IS ME'], '25 01 14 26 28 09', { fx: ['sparkle', 'flash', 'stars'], an: ['vi:flare-in', 'vi:pulse'] }],
  ['Star Light', 'spark', 'film', 4, 'slow_motion', ['Under the stars', 'we shine', 'together'], '29 27 17 04', { f: 'script', tr: ['blur', 'white'] }],
  ['Neon Beat', 'spark velo', 'velo', 6, 'velocity', ['NEON', 'BEAT'], '17 03 16 29 04 22', { f: 'neon', fx: ['neonfx', 'rgb', 'pulse', 'glitch'], fi: 'neon' }],
  ['Gold Frame', 'spark anni', 'film', 4, 'golden_hour', ['Golden days', 'forever'], '09 13 18 28', { deco: 'gold', fi: 'amber', f: 'love', z: 140 }],
  ['Confetti Pop', 'spark friend', 'cuts', 5, 'party_time', ["LET'S PARTY", 'YEAH', 'WOO', 'BEST DAY'], '24 25 14 26 08', { fx: ['confetti'], tr: ['zoom', 'circle'] }],
  ['Heart Rain', 'spark love', 'cuts', 4, 'love_note', ['You & me', 'always'], '28 07 27 18', { fx: ['hearts'], tr: ['heart', 'fade'], f: 'script', k: 4 }],
  ['Rose Glow', 'spark selfie', 'film', 3, 'love_note', ['soft', 'like a rose'], '28 01 26', { f: 'love', z: 150, fi: 'rose' }],
  // end of year
  ['Recap 2026', 'eoy you spark', 'wall', 6, 'countdown', ['2026', 'What a year. Thank you!'], '25 24 10 28 04 22 14 18', { c: ['#111', '#ffd166'], z: 320, st: 0.5 }],
  ['Hello 2027', 'eoy you', 'count', 5, 'countdown', ['HAPPY\nNEW YEAR', 'HELLO 2027'], '24 25 04 14 22', { c: ['#7c3aed', '#facc15'] }],
  ['Merry Christmas', 'eoy', 'cards', 4, 'snow_bells', ['Merry Christmas', 'with love'], '24 27 28 18', { pc: ['#8b1a1a', 'rgba(255,255,255,.05)'], tc: '#fff', f: 'script' }],
  ['Snow Day', 'eoy travel', 'film', 4, 'snow_bells', ['Let it snow', 'warm hearts', 'cold hands'], 'train 24 27 17', { f: 'script', fi: 'ice', k: 4 }],
  ['12 Months', 'eoy', 'wall', 8, 'rise_up', ['12 MONTHS', 'One year, one story'], '25 24 10 28 04 22 14 18 08 21 03 11', { c: ['#111', '#fff'], st: 1 }],
  ['নতুন বছর', 'eoy bangla', 'count', 4, 'party_time', ['শুভ\nনববর্ষ', 'নতুন বছর, নতুন স্বপ্ন'], '24 25 14 04', { c: ['#e11d48', '#ffe14d'] }],
  ['Best Nine', 'eoy selfie', 'wall', 9, 'runway', ['BEST NINE', 'My year in 9 pictures'], '25 01 14 28 09 26 18 13 08', { nx: 3, ny: 3, c: ['#111', '#ff8fab'] }],
  ['Goals 2027', 'eoy moti', 'board', 4, 'rise_up', ['2027 goals', 'I can do it', 'Learn more', 'Travel', 'Be healthy', 'Be happy'], 'book 10 04 25', { pp: 1 }],
  // pro
  ['Cinematic', 'pro you', 'film', 5, 'big_stage', ['A FILM BY YOU', 'every moment', 'matters'], '04 10 21 22 11', { fi: 'cinedark', f: 'thin', z: 80 }],
  ['Magazine Cover', 'pro fashion you', 'mag', 3, 'runway', ['STYLE', 'THE NEW ISSUE · 2027', 'Bold looks', 'City colours', 'Be yourself', 'PHOTOS BY YOU'], '06 09 16', { fi: 'dslr' }],
  ['Clean Slides', 'pro', 'rows', 5, 'night_drive', ['Vision', 'Focus', 'Result', 'Keep going', 'More tomorrow'], '22 04 10 11 03'],
  ['Portrait Film', 'pro selfie', 'roll', 4, 'slow_motion', ['Portraits', 'of quiet days'], '18 13 07 11', { fi: 'soft' }],
  ['Black & White', 'pro', 'film', 4, 'slow_motion', ['Black', 'and white', 'and you'], '16 07 11 18', { fi: 'noir' }],
  ['Studio Intro', 'pro', 'cuts', 5, 'big_stage', ['YOUR NAME', 'CREATE', 'SHOOT', 'EDIT', 'WATCH NOW'], '03 16 22 04 11', { an: ['vi:strip-wipe', 'vi:zoom-2'], fi: 'hdr' }],
  ['Three Columns', 'pro fashion', 'rows', 4, 'luxury', ['Season', 'New look'], '14 03 09 16', { col: 1, f2: 'serif' }],
  // daily life
  ['My Day', 'daily you', 'cards', 5, 'lofi_study', ['My day', 'little things'], '28 18 food book 27'],
  ['Morning to Night', 'daily', 'rows', 4, 'home_time', ['Morning', 'Noon', 'Night', 'A good day'], '08 28 27 22', { f: 'script', z: 110 }],
  ['Daily Vlog', 'daily you', 'cuts', 6, 'sunny_day', ['DAILY VLOG', 'WAKE UP', 'GO OUT', 'EAT', 'SLEEP WELL'], '28 26 food 10 27 24', { tr: ['slideL', 'slideU', 'zoom'], fi: 'daily' }],
  ['Quiet Sunday', 'daily', 'film', 4, 'lofi_study', ['quiet day', 'warm tea', 'good book'], '18 book 27 28', { fi: 'milk', f: 'type', z: 70, tc: '#fff' }],
  ['Photo Dump', 'daily friend', 'wall', 8, 'best_friends', ['photo dump', 'just normal days'], '24 28 food 10 08 book 25 27', { f: 'script', z: 180, nx: 2, ny: 4, st: 1 }],
  ['Now Playing', 'daily lyrics', 'lyric', 3, 'lofi_study', ['slow down', 'breathe in', 'let it go', 'smile'], '27 18 21', { player: 'My day · on repeat', f: 'clean', z: 100 }],
  ['প্রতিদিন', 'daily bangla', 'film', 4, 'baul_breeze', ['একটা সাধারণ দিন', 'ছোট ছোট সুখ', 'আলহামদুলিল্লাহ'], '08 28 21 18', { f: 'clean', z: 84 }],
  // selfie
  ['Selfie Pop', 'selfie you', 'cuts', 6, 'party_time', ['HELLO', 'ITS ME', 'CUTE', 'BYE'], '25 01 28 26 14 09', { fx: ['pulse', 'beatzoom'], an: ['pop', 'vi:slide-pop'], f: 'fun' }],
  ['Soft Selfie', 'selfie', 'heart', 3, 'love_note', ['so pretty', 'inside and out'], '28 25 01', { mask: 'circle', pc: ['#ffd6e0', '#ffffff'], bk: 'grad', tc: '#be185d' }],
  ['Slow Turn', 'selfie', 'film', 3, 'golden_hour', ['golden hour', 'golden me'], '09 13 01', { fi: 'hdsun', f: 'love', z: 150 }],
  ['3 Moods', 'selfie', 'rows', 4, 'runway', ['Calm', 'Happy', 'Cool', 'All me'], '18 25 03 14', { f: 'big', z: 120 }],
  ['Mirror Beat', 'selfie velo', 'velo', 5, 'runway', ['WAIT', 'WOW'], '26 01 14 28 25', { fx: ['mirror', 'pulse', 'slowzoom', 'beatzoom'] }],
  ['Polaroid Me', 'selfie', 'cards', 5, 'best_friends', ['me, myself', 'and I'], '01 25 28 14 26', { bk: 'dots', pc: ['#cfe8ff', '#eef6ff'], tc: '#1e3a8a' }],
  ['Cover Star', 'selfie fashion', 'mag', 2, 'luxury', ['VOICE', 'SPECIAL EDITION', 'The face of the year', 'Her own way', 'NUMBER 01'], '01 26'],
  // velocity
  ['Velocity Hit', 'velo you', 'velo', 8, 'velocity', ['READY?', 'GO'], '04 03 10 16 11 22 14 17'],
  ['Slow Fast', 'velo', 'velo', 6, 'velocity', ['SLOW', 'FAST'], '10 04 03 22 11 16', { d: [6, 1, 1, 1, 1, 2, 4], fx: ['slowzoom', 'shake', 'rgb', 'beatzoom'] }],
  ['Glitch Edit', 'velo', 'velo', 6, 'velocity', ['ERROR', 'BACK AGAIN'], '17 16 03 11 04 22', { fx: ['vhs', 'glitch', 'rgb', 'bwflash'], z: 140 }],
  ['Bike Edit', 'velo travel', 'velo', 5, 'velocity', ['NO LIMIT', 'RIDE ON'], '10 21 04 22 11', { fi: 'cinedark' }],
  ['Dark Mode', 'velo moti', 'velo', 6, 'velocity', ['THEY LAUGHED', 'I WON'], '16 11 17 03 04 07', { fi: 'noir', z: 130 }],
  ['Beat Cuts', 'velo', 'cuts', 10, 'velocity', ['FEEL IT', 'BASS'], '03 04 10 11 14 16 17 22 26 29', { k: 1, fx: ['beatzoom', 'shake', 'pulse'] }],
  ['Phonk Night', 'velo', 'velo', 6, 'velocity', ['NIGHT', 'CITY'], '22 17 16 04 03 11', { fi: 'night', f: 'neon' }],
  ['Style Rush', 'velo fashion', 'velo', 8, 'runway', ['STYLE', 'RUSH'], '03 14 06 16 09 26 01 13', { d: [2, 1, 1, 2, 1, 1, 2, 1, 1, 4] }],
  // AI (background removed on the device)
  ['Cut Out Star', 'ai you', 'cut', 1, 'runway', ['STAR', 'That is me'], 'w', { c: ['#7c3aed', '#a855f7'] }],
  ['Pop Poster', 'ai fashion', 'cut', 2, 'party_time', ['WOW', 'New look'], 'm w', { bk: 'dots', c: ['#facc15', '#f59e0b'], tc: '#111' }],
  ['Moon Walk', 'ai', 'cut', 1, 'night_drive', ['SPACE', 'Far away'], 'm', { bk: 'stars', c: ['#1e1b4b', '#7c3aed'] }],
  ['Red Hero', 'ai sport', 'cut', 1, 'game_on', ['HERO', 'Never give up'], 'm', { c: ['#7f1d1d', '#dc2626'] }],
  ['Beach Trip', 'ai travel', 'cut', 2, 'sunny_day', ['HOLIDAY', 'Sun and sea'], 'w m', { bk: 'grad', c: ['#38bdf8', '#fde68a'], z: 220 }],
  ['Neon Room', 'ai spark', 'cut', 1, 'velocity', ['NEON', 'Night mode'], 'w', { bk: 'bokeh', f: 'neon', c: ['#1a0533', '#ff2d8d'] }],
  ['শুভেচ্ছা পোস্টার', 'ai bangla', 'cut', 1, 'baul_breeze', ['শুভেচ্ছা', 'সবাইকে ভালোবাসা'], 'm', { c: ['#065f46', '#10b981'], z: 210 }],
  ['Studio Light', 'ai pro', 'cut', 2, 'luxury', ['STUDIO', 'Clean and simple'], 'w m', { bk: 'stage', c: ['#111827', '#64748b'], f: 'thin', z: 150 }],
  // lyrics
  ['Word by Word', 'lyrics you', 'lyric', 3, 'slow_motion', ['Every word', 'falls like rain', 'on my window', 'tonight'], '21 18 27', { f: 'serif', z: 118 }],
  ['Big Lyrics', 'lyrics', 'lyric', 4, 'night_drive', ['DRIVE', 'ALL NIGHT', 'NO MAP', 'JUST US'], '22 10 04 17', { z: 190 }],
  ['Record Player', 'lyrics love', 'lyric', 1, 'love_note', ['play our song', 'one more time', 'just for you'], '28', { player: 'Our song', pic: 1, f: 'script', z: 100 }],
  ['গানের কথা', 'lyrics bangla', 'lyric', 3, 'baul_breeze', ['মন উড়ে যায়', 'দূরের গাঁয়ে', 'নদীর বাঁকে', 'বিকেল বেলায়'], '21 tour 08', { z: 140 }],
  ['Neon Lyrics', 'lyrics spark', 'lyric', 3, 'runway', ['lights on', 'feel the sound', 'move', 'do not stop'], '17 22 29', { f: 'neon', z: 130, fi: 'neon' }],
  ['Sad Lines', 'lyrics', 'lyric', 2, 'slow_motion', ['I waited', 'you never came', 'the rain did'], '18 07', { f: 'type', z: 90, fi: 'silver', ta: 'p:capReveal' }],
  ['Hype Lines', 'lyrics velo', 'lyric', 4, 'velocity', ['WATCH ME', 'RISE', 'NO SLEEP', 'NO FEAR'], '03 04 16 11', { z: 200 }],
  // relationship
  ['You & Me', 'love you', 'duo', 4, 'love_note', ['you & me', 'since day one'], '07 13 28 18'],
  ['Love Heart', 'love anni', 'heart', 3, 'love_note', ['I love you', 'today and always'], '28 25 07'],
  ['Our Story', 'love', 'cards', 5, 'slow_motion', ['our story', 'still writing it'], '07 28 27 13 21', { pc: ['#fbe9e7', 'rgba(180,60,80,.1)'], f: 'script' }],
  ['Love Film', 'love', 'film', 4, 'slow_motion', ['I found you', 'and everything', 'made sense'], '13 07 28 21', { f: 'love', z: 130, tr: ['heart', 'fade'] }],
  ['ভালোবাসি', 'love bangla', 'heart', 3, 'baul_breeze', ['ভালোবাসি', 'তোমাকেই, সারাজীবন'], '07 28 25', { pc: ['#5b0f1f', '#ff8a5c'], z: 170 }],
  ['Together', 'love', 'rows', 4, 'golden_hour', ['You', 'Me', 'Us', 'forever'], '07 13 27 28', { f: 'script', z: 130 }],
  ['Miss You', 'love lyrics', 'lyric', 2, 'love_note', ['miss you', 'every day', 'come back soon'], '18 27', { f: 'script', z: 140 }],
  // friendship
  ['Best Friends', 'friend you', 'cuts', 6, 'best_friends', ['BEST FRIENDS', 'LAUGH', 'TALK', 'EAT', 'FOREVER'], '24 25 28 26 14 08', { tr: ['slideL', 'zoom', 'slideU'], f: 'fun' }],
  ['Squad Wall', 'friend', 'wall', 8, 'best_friends', ['MY SQUAD', 'no one like us'], '24 25 28 26 14 08 03 13', { c: ['#111', '#7dd3fc'], nx: 2, ny: 4, st: 1 }],
  ['Friends Cards', 'friend', 'cards', 6, 'sunny_day', ['friends', 'like family'], '24 25 26 28 08 14', { bk: 'grid', pc: ['#fff7cc', '#f0dc8a'] }],
  ['দোস্ত', 'friend bangla', 'cuts', 6, 'party_time', ['দোস্ত', 'আড্ডা', 'হাসি', 'চা', 'সারাজীবন'], '24 03 25 13 26 14', { f: 'fun', tr: ['slideL', 'spin'], z: 190 }],
  ['Side by Side', 'friend', 'duo', 4, 'best_friends', ['besties', 'since school'], '25 14 24 28', { fx: 'confetti' }],
  ['Throwback', 'friend daily', 'roll', 5, 'golden_hour', ['Throwback', 'the good old days'], '24 26 03 08 10', { fi: 'amber' }],
  ['Friend Trip', 'friend travel', 'film', 4, 'road_trip', ['one car', 'no plan', 'best trip'], '10 21 24 tour', { f: 'hand', z: 100 }],
  // family
  ['Family Love', 'family you', 'cards', 5, 'home_time', ['Family', 'where love begins'], '24 28 18 27 08', { f: 'script', pc: ['#e8f3e4', 'rgba(60,110,60,.1)'], tc: '#23402b' }],
  ['Home Sweet Home', 'family', 'film', 4, 'home_time', ['Home', 'is people', 'not a place'], '24 27 home 18', { f: 'script', z: 120, fi: 'honey' }],
  ['Little Moments', 'family', 'wall', 8, 'home_time', ['little moments', 'big memories'], '24 28 27 cake 08 25 18 home', { f: 'script', z: 130, nx: 2, ny: 4, st: 1 }],
  ['মা', 'family bangla', 'film', 3, 'slow_motion', ['মা', 'তোমার মতো কেউ না', 'ভালো থেকো'], '18 28 27', { f: 'serif', f1: 'serif', z: 130 }],
  ['আমার পরিবার', 'family bangla', 'rows', 4, 'home_time', ['হাসি', 'মায়া', 'দোয়া', 'আমার পরিবার'], '24 28 27 18', { f: 'script', z: 130 }],
  ['Baby Steps', 'family', 'board', 4, 'funny_walk', ['Baby steps', 'growing so fast', 'Smile', 'Play', 'Nap', 'Repeat'], '25 24 27 28', { pp: 1 }],
  ['Heart of Home', 'family', 'heart', 3, 'home_time', ['my family', 'my whole world'], '24 28 27', { pc: ['#0f3d3e', '#ffd166'], f: 'script', z: 130 }],
  // meme
  ['When You See It', 'meme you', 'meme', 2, 'funny_walk', ['Me waiting for the weekend', 'The weekend: 2 minutes'], '18 08', { em: ['😴', '😂'] }],
  ['Expectation / Reality', 'meme', 'meme', 2, 'funny_walk', ['Expectation', 'Reality'], '06 13', { em: ['😎', '💀'] }],
  ['POV', 'meme', 'meme', 2, 'funny_walk', ['POV: you said 5 more minutes', '3 hours later'], '27 16', { em: ['📱', '🫠'] }],
  ['বাঙালি মিম', 'meme bangla', 'meme', 2, 'funny_walk', ['আম্মু: ৫ মিনিটে খেতে আসো', 'আমি ১ ঘণ্টা পর'], '28 25', { em: ['🍚', '🏃'] }],
  ['Nobody:', 'meme', 'meme', 2, 'funny_walk', ['Nobody:', 'Me at 3 am'], '22 17', { em: ['🤐', '🦉'], bg: '#111', tc: '#fff' }],
  ['Breaking News', 'meme you', 'news', 2, 'big_stage', ['BREAKING NEWS', 'Local hero finishes homework', 'Experts are surprised', 'More at 10 · Stay tuned'], '26 11'],
  ['ব্রেকিং নিউজ', 'meme bangla', 'news', 2, 'big_stage', ['ব্রেকিং নিউজ', 'আজ সে সময়মতো এসেছে!', 'বন্ধুরা হতবাক', 'সাথেই থাকুন'], '03 11'],
  ['Zoom In', 'meme', 'meme', 3, 'funny_walk', ['He is fine', 'He is really fine', 'He is not fine'], '11 13 16', { em: ['🙂', '😐', '😱'] }],
  // school
  ['School Days', 'school you', 'board', 4, 'best_friends', ['School days', 'best days', 'Class', 'Friends', 'Books', 'Exam!'], 'book 24 28 26'],
  ['Last Class', 'school', 'film', 4, 'slow_motion', ['Last class', 'last bell', 'not goodbye'], '24 26 book 28', { f: 'type', z: 84 }],
  ['Notebook', 'school', 'board', 5, 'lofi_study', ['Study with me', 'one page at a time', 'Read', 'Write', 'Think', 'Break', 'Done'], 'book 28 18 26 27', { pp: 1 }],
  ['Class of 2026', 'school eoy', 'wall', 8, 'rise_up', ['CLASS OF\n2026', 'We did it!'], '24 26 14 03 28 25 13 08', { c: ['#111', '#facc15'], z: 190, nx: 2, ny: 4, st: 1 }],
  ['স্কুল জীবন', 'school bangla', 'board', 4, 'baul_breeze', ['স্কুল জীবন', 'সোনালি দিন', 'ক্লাস', 'বন্ধু', 'বই', 'ছুটি!'], 'book 24 26 08'],
  ['Exam Mood', 'school meme', 'meme', 2, 'funny_walk', ['Me before the exam', 'Me in the exam'], '28 18', { em: ['📚', '😵'] }],
  ['Campus Life', 'school daily', 'cuts', 6, 'sunny_day', ['CAMPUS LIFE', 'CLASS', 'CANTEEN', 'FRIENDS', 'REPEAT'], '26 book food 24 14 03', { tr: ['slideL', 'wipe'] }],
  // travel
  ['Travel Vlog', 'travel you', 'cuts', 6, 'road_trip', ['TRAVEL VLOG', 'ROAD', 'SEA', 'CITY', "LET'S GO"], '10 tour 22 21 train 04', { tr: ['slideL', 'zoom', 'slideU'], fi: 'clear' }],
  ['Cinematic Trip', 'travel pro', 'film', 5, 'golden_hour', ['far away', 'from the noise', 'close to me'], '21 tour train 10 04', { f: 'thin', z: 74, fi: 'sunset' }],
  ['Three Places', 'travel', 'rows', 4, 'road_trip', ['Mountain', 'Sea', 'City', 'More to see'], 'train tour 22 21', { f: 'thin', z: 84 }],
  ["Cox's Bazar", 'travel bangla', 'film', 3, 'baul_breeze', ['কক্সবাজার', 'ঢেউয়ের শব্দ', 'আবার আসব'], 'tour 08 04', { f: 'clean', f1: 'script', z: 110, fi: 'ocean' }],
  ['Travel Cards', 'travel', 'cards', 5, 'road_trip', ['wish you', 'were here'], 'tour 22 21 10 train', { pc: ['#d9ecf2', 'rgba(20,90,110,.1)'], tc: '#12424f' }],
  ['Travel Roll', 'travel', 'roll', 5, 'golden_hour', ['On the road', 'day after day'], '10 21 tour 22 train', { fi: 'warm' }],
  ['Travel Wall', 'travel', 'wall', 6, 'road_trip', ['PLACES', 'I left my heart here'], 'tour 22 21 10 train 04', { nx: 2, ny: 3, st: 1, c: ['#111', '#7dd3fc'], z: 220 }],
  // anniversary
  ['Happy Anniversary', 'anni love you', 'day', 4, 'love_note', ['Anniversary', 'OUR DAY', 'to many more years'], '07 28 13 27', { day: 19 }],
  ['Happy Birthday', 'anni you', 'cards', 5, 'party_time', ['Happy Birthday', 'make a wish'], 'cake 25 24 28 14', { bk: 'dots', pc: ['#ffd6e7', '#ffffff'], tc: '#be185d', f: 'script' }],
  ['Birthday Countdown', 'anni spark', 'count', 5, 'party_time', ['HAPPY\nBIRTHDAY', 'BEST WISHES'], 'cake 25 24 14 28', { c: ['#db2777', '#fde047'] }],
  ['শুভ জন্মদিন', 'anni bangla', 'day', 4, 'party_time', ['শুভ জন্মদিন', 'আজকের দিনটা তোমার', 'অনেক ভালোবাসা'], 'cake 25 24 14', { day: 25, c: ['#db2777', '#ffd166'] }],
  ['Wedding Film', 'anni love', 'film', 4, 'slow_motion', ['Two hearts', 'one promise', 'forever'], '07 13 28 21', { deco: 'gold', f: 'love', z: 150, fi: 'cream' }],
  ['One Year', 'anni love', 'wall', 8, 'love_note', ['365 days', 'and I choose you again'], '07 28 13 27 21 18 24 08', { nx: 2, ny: 4, f: 'script', z: 200, c: ['#111', '#ff9ebb'], st: 0.5 }],
  ['Save the Date', 'anni', 'day', 3, 'golden_hour', ['Save the date', 'WE ARE GETTING MARRIED', 'see you there'], '07 13 28', { day: 26, pc: ['#f3ead7', '#e8dabb'], c: ['#9a6b1f', '#fff'] }],
  // fashion
  ['Lookbook', 'fashion you', 'cuts', 6, 'runway', ['LOOKBOOK', 'DAY', 'NIGHT', 'NEW SEASON'], '06 14 03 16 09 26', { tr: ['slideL', 'wipe', 'slideU'], fx: ['slowzoom', 'zoomout'] }],
  ['Outfit Check', 'fashion selfie', 'velo', 6, 'runway', ['OUTFIT CHECK', '10 / 10'], '03 06 14 26 13 16'],
  ['Runway Rows', 'fashion', 'rows', 5, 'luxury', ['Look 1', 'Look 2', 'Look 3', 'Your pick?', 'Tell me'], '06 03 16 14 09', { f: 'thin' }],
  ['Fashion Film', 'fashion pro', 'film', 4, 'luxury', ['SIMPLE', 'IS THE NEW', 'LOUD'], '16 06 07 09', { f: 'thin', z: 96, fi: 'dslr' }],
  ['Price Tag', 'fashion product', 'shop', 3, 'runway', ['NEW IN', '1,250 TK', 'ORDER NOW', 'Cotton', 'All sizes', 'Free return'], 'fashion 06 03', { bk: 'stage', c: ['#111827', '#6b7280'] }],
  ['Panjabi & Saree', 'fashion bangla', 'mag', 3, 'eid_moon', ['সাজ', 'ঈদ কালেকশন', 'নতুন ডিজাইন', 'আরামের কাপড়', 'আজই অর্ডার', 'আপনার দোকান'], '06 09 13'],
  ['Shoe Drop', 'fashion sport', 'cuts', 5, 'flash_sale', ['NEW DROP', 'FAST', 'LIGHT', 'GET YOURS'], '03 14 11 13 22', { an: ['vi:drop-down', 'vi:pulse'], fi: 'hdr' }],
  // sports
  ['Game Day', 'sport you', 'cuts', 6, 'game_on', ['GAME DAY', 'RUN', 'FIGHT', 'WIN', 'CHAMPIONS'], '04 03 11 14 13 26', { fx: ['shake', 'beatzoom', 'flash'], an: ['vi:zoom-2', 'vi:wave-shake'], fi: 'hdr' }],
  ['Train Hard', 'sport moti', 'velo', 6, 'game_on', ['TRAIN HARD', 'WIN EASY'], '11 04 03 10 16 14', { z: 150, fi: 'cinedark' }],
  ['Player Card', 'sport', 'shop', 1, 'game_on', ['PLAYER 10', 'CAPTAIN', 'GO TEAM GO'], '11', { c: ['#14532d', '#16a34a'] }],
  ['Match Countdown', 'sport', 'count', 4, 'game_on', ['KICK\nOFF', 'ARE YOU READY?'], '04 03 11 14', { c: ['#1d4ed8', '#facc15'] }],
  ['Gym Edit', 'sport velo', 'velo', 6, 'velocity', ['ONE MORE REP', 'STRONG'], '11 16 03 04 13 10', { z: 140, fi: 'noir' }],
  ['খেলা শুরু', 'sport bangla', 'cuts', 6, 'game_on', ['খেলা শুরু', 'দৌড়', 'লড়াই', 'জয়', 'আমরাই সেরা'], '04 11 03 14 13 10', { fx: ['shake', 'beatzoom'], z: 180 }],
  ['Ride Free', 'sport travel', 'film', 3, 'rise_up', ['Ride', 'free', 'far'], '10 21 04', { z: 130, f: 'big' }],
  // motivation
  ['Rise Up', 'moti you', 'film', 4, 'rise_up', ['They said no', 'I kept going', 'Look at me now'], '04 10 21 22', { z: 96, fi: 'cinedark' }],
  ['Big Words', 'moti', 'lyric', 3, 'rise_up', ['START', 'FALL', 'STAND UP', 'WIN'], '11 10 04', { z: 230 }],
  ['Quote Card', 'moti', 'heart', 2, 'slow_motion', ['keep going', 'You are closer than you think'], '04 21', { mask: 'circle', bk: 'stars', pc: ['#0b1030', '#312e81'], z: 130 }],
  ['হাল ছেড়ো না', 'moti bangla you', 'film', 4, 'rise_up', ['হাল ছেড়ো না', 'আজ কষ্ট', 'কাল সাফল্য', 'বিশ্বাস রাখো'], '04 10 11 21', { f: 'clean', z: 110, fi: 'cinedark' }],
  ['Mindset', 'moti', 'rows', 4, 'big_stage', ['DREAM', 'WORK', 'WIN', 'REPEAT'], '08 book 04 11', { f: 'big', f2: 'big', z: 150 }],
  ['One Life', 'moti lyrics', 'lyric', 3, 'big_stage', ['one life', 'one chance', 'make it count'], '22 04 21', { f: 'serif', z: 130 }],
  ['Success Story', 'moti pro', 'news', 3, 'rise_up', ['SUCCESS STORY', 'From zero to here', 'It took 5 years', 'It was worth it', 'Your name · 2027'], '26 11 04'],
  // islamic
  ['Jummah Mubarak', 'islam you', 'film', 3, 'noor_light', ['Jummah Mubarak', 'May your prayers', 'be accepted'], '21 08 04', { f: 'serif', z: 96, k: 2, fi: 'forest' }],
  ['জুমা মোবারক', 'islam bangla', 'lyric', 2, 'noor_light', ['জুমা মোবারক', 'দোয়ায় রাখবেন'], '21 tour', { f: 'serif', z: 140, k: 4 }],
  ['Eid Mubarak', 'islam you', 'heart', 3, 'eid_moon', ['Eid Mubarak', 'from our family to yours'], '24 28 25', { mask: 'circle', bk: 'moon', pc: ['#1e2a5a', '#ffe7a3'], z: 140, c: ['#1e2a5a', '#ffe7a3'] }],
  ['ঈদ মোবারক', 'islam bangla', 'cards', 4, 'eid_moon', ['ঈদ মোবারক', 'ঈদের আনন্দ সবার'], '24 28 13 25', { bk: 'moon', pc: ['#12343b', '#ffe7a3'], tc: '#ffe7a3', f: 'script', z: 150 }],
  ['Peaceful Quote', 'islam moti', 'lyric', 2, 'noor_light', ['With hardship', 'comes ease'], '21 08', { f: 'serif', z: 130, k: 4 }],
  ['Ramadan', 'islam', 'day', 3, 'eid_moon', ['Ramadan', 'KAREEM', 'a month of mercy'], '21 27 groc', { day: 18, fx: 'sparkle', bk: 'moon', pc: ['#132a4a', '#ffe7a3'], c: ['#e0a63a', '#ffe7a3'], f: 'serif' }],
  // bangla
  ['পহেলা বৈশাখ', 'bangla eoy', 'count', 4, 'baul_breeze', ['শুভ\nনববর্ষ', 'এসো হে বৈশাখ'], '25 24 14 08', { c: ['#dc2626', '#fff7d6'] }],
  ['গ্রামের পথে', 'bangla travel', 'roll', 4, 'baul_breeze', ['গ্রামের পথে', 'মাটির গন্ধ'], '21 10 tour 08', { fi: 'warm' }],
  ['বৃষ্টির দিন', 'bangla daily', 'film', 4, 'slow_motion', ['বৃষ্টির দিন', 'এক কাপ চা', 'আর তুমি'], '18 21 27 book', { f: 'serif', z: 100, fi: 'moon' }],
];
const slug = i => 't' + String(i + 1).padStart(3, '0');
const LOOK3K = ['cine', 'softrows', 'smoke'], N3 = R.length + R2.length + R3.length; // these keep the music written in their line
export const TPL = [...R, ...R2, ...R3, ...R4].map(([n, c, k, p, m, x, ph, o = {}, r = '9:16'], i) => ({ id: slug(i), n, c: c.split(' '), se: ser(c.split(' ')), k, p, ...(i >= N3 ? { hot: 1, s: o.bar } : {}), m: LOOK3K.includes(k) || i >= N3 ? m : tune(c.split(" "), m, n), x, ph: ph.split(' '), o: { ...o }, r: o.sq ? '1:1' : r }));
