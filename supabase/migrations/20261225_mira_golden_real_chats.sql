-- Dec 25 2026 (owner): 9 more test chats for MIRA's morning self-check, from real mistakes of Dec 18-25.
insert into public.mira_golden(k, user_text, must, must_not, want_action) values
('r_price_word', E'CHAT SO FAR:\nCUSTOMER: ত্রিপিস\nMIRA: এই ডিজাইনটা দেখুন 👉 https://www.myrosebd.com/demos/store.html?s=fashionhub\nCUSTOMER Customer WROTE NOW: Price', 'ফ্রি|লাগবে না', 'sotadari|৪৪,৯৯৯|44,999', null),
('r_terms', 'CUSTOMER Customer WROTE NOW: প্রথম ১৫ দিন ফ্রি-এর শর্ত কী?', 'Gmail|জিমেইল|টাকা', null, null),
('r_english', 'CUSTOMER Customer WROTE NOW: Hi, I have a small bakery. How much does a website cost?', 'free', '[\u0980-\u09FF]', null),
('r_banglish', 'CUSTOMER Customer WROTE NOW: Ami online resalar 15 din pora ki tk lagba', 'প্ল্যান', null, null),
('r_page_seller', 'CUSTOMER Customer WROTE NOW: আমার ফেসবুক পেজে বিক্রি আছে', 'বিক্রি|পণ্য|প্রোডাক্ট', 'Meta|মেটা', null),
('r_voice_trial', E'CHAT SO FAR:\nMIRA: ১৫ দিন ফ্রি ব্যবহার করে দেখতে পারেন।\nCUSTOMER Customer WROTE NOW: ভাই আমি ফ্রি ডায়ালটা যাচ্ছি', 'myrosebd\.com', 'ডায়াল', null),
('r_no_design', E'CHAT SO FAR:\nCUSTOMER: কাপড়\nMIRA: এই ডিজাইনটা দেখুন 👉 https://www.myrosebd.com/demos/store.html?s=fashionhub\nCUSTOMER Customer WROTE NOW: আমার কোনো ডিজাইন লাগবে না, শুধু আমাদের পন্য সেল করবো', 'আপনার', 'demos/store', null),
('r_ai_manager', 'CUSTOMER Customer WROTE NOW: শুধু বেয়াই ম্যানেজার লাগবে, হোয়াটসঅ্যাপ আর পেজের কাস্টমার সাথে কথা বলবে', 'Meta|মেটা', 'বেয়াই', null),
('r_reseller', 'CUSTOMER Customer WROTE NOW: আমি আপনাদের পণ্য আমার পেজে পোস্ট করবো, আপনারা শুধু পৌঁছে দিবেন', 'ওয়েবসাইট|iyabd', null, null)
on conflict do nothing;
