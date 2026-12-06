# Google Play — ROSE (MY ROSE BD) · প্রস্তুতি (আপডেট Dec 6 2026 01:30)

## যা তৈরি আছে ✅
- Dec 6 2026 09:54: ROSE 35 Play AAB তৈরি — F:\ROSE Studio\ROSE-Android-New\app\play\release\app-play-release.aab (২৪ MB) · সাইটের APK rose-35.apk চালু
- অ্যাপ: com.myrosebd.rose · versionCode 34 · targetSdk 37 (Play-এর নিয়ম: নতুন অ্যাপ API 36+ — ঠিক আছে)
- দুই সংস্করণ: "web" (myrosebd.com APK) আর "play" (Play-এর জন্য: self-update আর exact-alarm সরানো)
- সাইন করার চাবি: F:\ROSE Studio\rose-key.jks (alias rose) — পাসওয়ার্ড শুধু মালিকের কাছে
- Accessibility ডেমো ভিডিও: https://youtube.com/shorts/vLKtL_0Fpp0
- টেস্টার: ১৫–২০ জন তৈরি (দরকার কমপক্ষে ১২ জন, টানা ১৪ দিন)
- ব্যবসা: ট্রেড লাইসেন্স (MY ROSE BD, ৩০ জুন ২০২৭ পর্যন্ত) · D-U-N-S নেই (৬৫,০০০ টাকা চায়) → Personal অ্যাকাউন্টের পথ

## কাল (Dec 6) — ক্রম অনুযায়ী
### ক. Play Console অ্যাকাউন্ট (মালিক নিজে, টাকা মালিক দেবেন)
1. play.google.com/console → Personal অ্যাকাউন্ট · ইমেইল: myrosebd.official@gmail.com (বা মালিক যেটা বলবেন)
2. $২৫ ফি (কার্ড মালিক নিজে দেবেন)
3. পরিচয় যাচাই: জাতীয় পরিচয়পত্র/ড্রাইভিং লাইসেন্স + ঠিকানা · ফোন নম্বর যাচাই · Play Console অ্যাপ দিয়ে Android ফোন যাচাই
4. Developer name: MY ROSE BD · যোগাযোগ ইমেইল info@myrosebd.com · ওয়েবসাইট https://www.myrosebd.com
(যাচাই হতে কয়েক ঘণ্টা থেকে কয়েক দিন লাগতে পারে — যাচাইয়ের মধ্যে খ, গ তৈরি রাখা)

### খ. অ্যাপ ফাইল (Android Studio — মালিক/ইমতিয়াজ)
5. Build Variant = playRelease → Build › Generate Signed App Bundle (AAB) → rose-key.jks
6. Play App Signing চালু রাখা (Google নিজের চাবি রাখে, আমাদের চাবি = upload key)
7. সিদ্ধান্ত লাগবে: play সংস্করণে READ_MEDIA_IMAGES / READ_MEDIA_VIDEO রাখব? Play এগুলো খুব কড়াভাবে দেখে।
   সরালে: গ্যালারি থেকে বাছাই (GALLERY বাটন) চলবে, কিন্তু "রোজ নিজে শেষ ভিডিও খুঁজবে" Play সংস্করণে চলবে না।

### গ. স্টোরের পাতা (আমি লেখা আর ছবি বানিয়ে দেব)
8. নাম (৩০ অক্ষর): ROSE - Bangla AI Assistant
9. ছোট বিবরণ (৮০ অক্ষর) + পুরো বিবরণ (৪০০০ অক্ষর) — বাংলা + ইংরেজি
10. আইকন ৫১২×৫১২ · Feature graphic ১০২৪×৫০০ · ফোনের স্ক্রিনশট ৪–৮টা (মালিক ফোন থেকে তুলবেন, আমি ফ্রেম করে দেব)
11. Privacy policy লিংক: https://www.myrosebd.com/policies.html (মিলিয়ে দেখা: মাইক, ক্যামেরা, কন্টাক্ট, Accessibility, নোটিফিকেশন পড়া)
12. App access: রিভিউয়ারের জন্য লগইন পথ (Google দিয়ে লগইন — টেস্ট অ্যাকাউন্ট লাগলে মালিক বানাবেন)
13. Ads: "No ads"
14. Content rating প্রশ্নপত্র · Target audience: ১৩+ (অ্যাপে বয়স জিজ্ঞেস করা আছে)
15. Data safety ফর্ম: কী সংগ্রহ হয় — ইমেইল/নাম (অ্যাকাউন্ট), অডিও (ভয়েস, সার্ভারে লেখা বানাতে), কন্টাক্ট (কল করতে, ফোনেই থাকে), অ্যাপ ব্যবহার; এনক্রিপশন HTTPS; মুছতে চাইলে অ্যাপ থেকে Delete account
16. অনুমতির ঘোষণা (Permissions declarations):
    - Accessibility API → কেন লাগে + ভিডিও (উপরের লিংক) + অ্যাপের ভেতরে আগে জানানো (AccessDisclosure আছে)
    - Foreground service: microphone (কথা শোনা) আর dataSync — প্রতিটার কারণ + ছোট ভিডিও
    - Notification listener (মেসেজ পড়ে শোনানো) — আগে জানানো
    - কন্টাক্ট, ক্যামেরা, মাইক — Data safety-তে লেখা

### ঘ. পরীক্ষা (Closed testing) — Personal অ্যাকাউন্টে বাধ্যতামূলক
17. Closed testing ট্র্যাক বানানো → টেস্টারদের Gmail তালিকা (কমপক্ষে ১২ জন) → AAB আপলোড
18. টেস্টারদের অপ্ট-ইন লিংক পাঠানো (ROSE Beta Testers BD মেসেঞ্জার গ্রুপে) — সবাই লিংকে ঢুকে "Become a tester" চাপবে, Play থেকে নামাবে, ১৪ দিন রাখবে
19. ১৪ দিন পর → Production access-এর আবেদন (প্রশ্নের উত্তর আমি লিখে দেব)

## মনে রাখা
- টাকা দেওয়া, পাসওয়ার্ড, OTP, পরিচয়পত্র আপলোড — শুধু মালিক নিজে
- "Submit for review" শুধু মালিকের হ্যাঁ-এর পর
