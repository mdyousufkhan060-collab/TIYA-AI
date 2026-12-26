/** 🔒 Dec 26 2026 21:36: "ল্যাপটপে একটা ভিডিও অন করো" was typed whole into YouTube's search box. Only the TOPIC is searched; no topic = ''. Own file. */
const CUT = /(ল্যাপটপে|ল্যাপটপের|পিসিতে|কম্পিউটারে|ইউটিউবে?|youtube-?এ?|youtube|এই|রোজ|তুমি|ইয়া করো|ইয়া করো|আমাকে|আমার জন্য|একটু|একটা|কোনো|কোন|ভালো|সুন্দর|ভিডিও(টা)?|ভিডিও(টা)?|video|অন|on|চালু|চালাও|চালিয়ে|চালিয়ে|চালা|ছাড়ো|ছাড়ো|ছেড়ে|ছেড়ে|প্লে|play|দেখাও|খোলো|খুলে|করো|কর|দাও|দেও|দে|প্লিজ)(?=[\s,।.!?]|$)/gi;
export const videoTopic = (q: string): string => String(q || '').normalize('NFC').replace(CUT, ' ').replace(/[\s,।.!?-]+/g, ' ').trim();
/** what is really searched */
export const topicOr = (q: string, before: string): string => videoTopic(q) ? q : before || 'বাংলা জনপ্রিয় ভিডিও';
