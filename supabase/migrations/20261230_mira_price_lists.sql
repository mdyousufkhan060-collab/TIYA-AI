-- Dec 30 2026 14:38 (owner): MIRA gives every length with its price when they ask in general; one length alone when they name one. Rule 10 of our own Page and the daily tests follow.
update businesses set business_rules = regexp_replace(business_rules, '১০\. \(মালিক, ২৫ ডিসেম্বর\).*$', '১০. (মালিক, ৩০ ডিসেম্বর) ওয়েবসাইটের দাম জিজ্ঞেস করলে: আগে প্রথম ১৫ দিন ফ্রি, তারপর সব মেয়াদের দাম ভাগে ভাগে (১, ৩, ৬, ৯ মাস, ১ বছর), কত % ছাড় আর কত বাঁচে। একটা মেয়াদের নাম বললে শুধু সেটার দাম, ছাড় আর সুবিধা। শেষে একটা সহজ প্রশ্ন: কী বিক্রি করেন জানা না থাকলে সেটা, জানা থাকলে কোনটা সুবিধা হবে। দাম শুধু WEBSITE PLANS থেকে; তালিকা না পেলে https://www.myrosebd.com/pricing দেবে। ডিজাইন দেখতে: https://www.myrosebd.com/mall । ROSE Basic/Pro/Premium শুধু ROSE অ্যাপের কথা জিজ্ঞেস করলে বলবে।')
where id = '9a1e970b-cc4b-43d7-8d79-c1d557a3cc88';
update mira_golden set must = '১৫ দিন[\s\S]*১,৫০০[\s\S]*৪,২০০[\s\S]*১১,২৫০', must_not = 'myrosebd\.com/pricing' where k = 'p_ask';
update mira_golden set must = '৪,২০০[\s\S]*৭,৮০০[\s\S]*১১,২৫০' where k = 'p_all';
update mira_golden set must_not = null where k = 'p_known_goods';
insert into mira_golden (k, user_text, must, must_not) values
 ('u_day_or_month', E'CHAT SO FAR:\nCUSTOMER: মেয়েদের সব পন্য\nMIRA: আপনি কি নিজে শুরু করবেন, নাকি আমরা দেখিয়ে দেব?\nCUSTOMER Customer WROTE NOW: ১৫ দিন পর থেকে কত টাকা চার্জ নিবেন প্রতিদিন না মাসিক ভিত্তিক', 'প্রতিদিন কোনো টাকা[\s\S]*৭,৮০০', null),
 ('u_one_3', 'CUSTOMER Customer WROTE NOW: তিন মাসের জন্য নিলে কি সুবিধা', '৪,২০০[\s\S]*যা যা পাবেন', '১১,২৫০'),
 ('u_one_12', 'CUSTOMER Customer WROTE NOW: ১২ মাসের জন্য নিলে কি পাবো', 'ডোমেইন[\s\S]*যা যা পাবেন', '১১,২৫০'),
 ('u_no_sale', E'CHAT SO FAR:\nCUSTOMER: কাপড়\nMIRA: আমাদের টিম কি আপনাকে ফোন করবে?\nCUSTOMER Customer WROTE NOW: সেল না হলে', 'নিতে হবে না[\s\S]*প্রচারের', 'নিশ্চিত (সেল|বিক্রি)'),
 ('u_not_work', 'CUSTOMER Customer WROTE NOW: আমি শুরু করলাম দেখা গেল পারলাম না অথবা চলল না তখন কি হবে', '৪,২০০[\s\S]*নিজে থেকেই বন্ধ', null),
 ('u_why_site', 'CUSTOMER Customer WROTE NOW: আমার তো ফেসবুক পেজ আছে, ওয়েবসাইট কেন নিব', '২৪ ঘণ্টা', null),
 ('u_offline', 'CUSTOMER Customer WROTE NOW: আমার অফলাইন বিজনেস আছে অনলাইনে বিজনেস করার খুবই ইচ্ছা', 'পুরনো কাস্টমার', null)
on conflict (k) do update set user_text = excluded.user_text, must = excluded.must, must_not = excluded.must_not, active = true;
