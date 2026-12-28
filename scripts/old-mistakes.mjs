// 🔒 Dec 26 2026 (owner MD YOUSUF KHAN 08:40: "যেন ওরা এই ভুলগুলো না করে"): the notebook of old mistakes. Runs before every build.
// Every line is a mistake that really happened, with his (or a customer's kind of) words. If a later change brings one back, the build stops
// and nothing goes live. New mistake fixed = add one line here, with the date. Never take a line out to make a build pass.
import { build } from 'esbuild';
import { fileURLToPath } from 'url';
import { readFileSync } from 'fs';
const root = fileURLToPath(new URL('..', import.meta.url));
const stub = { name: 'stub', setup(b) { // the parts that talk to the server or draw the screen are not needed to test the rules
  b.onResolve({ filter: /(^react$|\/supabase$|\/agentTalkNow$|\/agentBrains\/iris$|\/pcAgent$|\/shotTool$)/ }, (a) => ({ path: a.path, namespace: 'stub' }));
  b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'module.exports = new Proxy({}, { get: () => () => null })', loader: 'js' }));
} };
const out = await build({ stdin: { resolveDir: root, contents: `
  export { appSpoke, appTurn } from './src/lib/turnGate';
  export { isFragment } from './src/lib/voiceFragment';
  export { commentNotAsked } from './src/lib/commentAsked';
  export { plainAsk } from './src/lib/oneRose';
  export { parseLater } from './src/lib/pcLater';
  export { staleJob, rafiAsked, heardNow } from './src/lib/freshAsk';
  export { saidYes, sendItem } from './src/lib/shotSend';
  export { videoTopic } from './src/lib/videoTopic';
  export { sameJobAgain, jobResult, resetSameJob } from './src/lib/sameJob';
  export { doneLine } from './src/lib/jobDone';
  export { sameThing, alreadyKept, savedForLive, savedLine, reminderSpeech, niceWhen } from './src/lib/remindOnce';
  export { lookFromWords, LOOK_COLORS } from './src/lib/roseLook';
  export { withVideo } from './supabase/functions/_shared/giveVideo';
  export { free15Once, numberForCall, problemNow } from './supabase/functions/_shared/remembers';
  export { isHard } from './supabase/functions/_shared/brainPick';
  export { adminHeartContext } from './src/utils/roseFiles/adminHeart';
  export { asksDraw, sourceFor } from './src/lib/roseBoard';
  export { asksCloseThing } from './src/lib/onScreen';
  export { nudgeFor } from './supabase/functions/_shared/nudgeText';
  export { COURAGE, tapsFor } from './supabase/functions/_shared/tapTalk';` }, bundle: true, write: false, format: 'esm', platform: 'node', plugins: [stub], logLevel: 'error' });
globalThis.window ??= globalThis;
const m = await import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'));
const last = { text: 'ঠিক আছে।', at: 0 };
const taps = (q, ...r) => m.tapsFor(q, true, ...r).length;
const beforeApp = m.appTurn(''); m.appSpoke();
m.staleJob('take_screenshot', { action: 'take' }, 'একটা স্ক্রিনশট নাও');
const phone = (app) => m.sameJobAgain('trigger_phone_action', { action: 'open_app', app });
m.resetSameJob(); const first = phone('open latest post comments'), second = phone('reply all comments'); m.jobResult('Action result: SUCCESS — সব রিপ্লাই কমপ্লিট: 8টা'); const third = phone('reply all comments');
const list = [
  ['Dec 27 · said "রিপ্লাই দিচ্ছি" nine times and never the result', first === null && second?.scheduling === 'SILENT' && /8টা/.test(String(third?.result))],
  ['Dec 27 · sat silent when the talk had closed during a job', m.doneLine('Action result: SUCCESS — x').length > 5 && m.doneLine({ ok: false }).length > 5],
  ['Dec 27 · admin pace so short that she answered her own reply', !/gap: isAdmin/.test(readFileSync(root + 'src/App.tsx', 'utf8'))],
  ['Dec 26 · silent after a job (colour changed, no voice)', m.appTurn('') === true && beforeApp === false],
  ['Dec 26 · his own words are never taken as an app turn', m.appTurn('গান চালাও') === false],
  ['Dec 22 · a cough or half word was answered', m.isFragment('ও', last) && m.isFragment('তোমরা', last)],
  ['Dec 22 · yes / no / stop must still be heard', !['হ্যাঁ', 'না', 'থামো', 'স্টপ', 'রোজ'].some((w) => m.isFragment(w, last))],
  ['Dec 26 · started "reply all comments" by herself', m.commentNotAsked('reply all comments', ['একটা গান চালাও', 'বড় রোজকে কল দাও'])],
  ['Dec 26 · but does it when he asks', !m.commentNotAsked('reply all comments', ['কমেন্টগুলোর রিপ্লাই দাও'])],
  ['Dec 26 · "call big ROSE" asked what to tell her', ['বড় রোজকে কল দাও', 'বড় রোজকে একটা ফোন দাও', 'এই রোজ, বড় রোজকে একটা কল দাও।'].every((t) => m.plainAsk(t) === '')] /* Dec 27: one ROSE, the old name still understood */,
  ['Dec 26 · a real errand is not a hello', m.plainAsk('বড় রোজকে বলো ইউটিউবে একটা গান চালাতে') === 'পিসিতে ইউটিউবে একটা গান চালাতে'],
  ['Dec 26 · blue asked, blue comes', m.lookFromWords('রোজ নীল কালার আসো', 'rose')?.pick === m.LOOK_COLORS.rose.findIndex((c) => c.en === 'blue')],
  ['Dec 25 · MIRA asked through ROSE, MIRA changes', m.lookFromWords('রোজ, মিরাকে সবুজ রঙে আসতে বলো', 'rose')?.id === 'mira'],
  ['Dec 25 · old look comes back', m.lookFromWords('পুরাতন রূপে ফিরে আসো', 'rose')?.look === 'old'],
  ['Dec 25 · two members never share a colour', new Set(Object.values(m.LOOK_COLORS).flat().map((c) => c.hex)).size === Object.values(m.LOOK_COLORS).flat().length],
  ['Dec 26 · price told before the free 15 days', /PRICE LAST/.test(m.COURAGE) && /১৫ দিন/.test(m.COURAGE)],
  ['Dec 26 · promised "no risk of loss"', /HONEST: never promise income/.test(m.COURAGE) && /ঝুঁকি নেই/.test(m.COURAGE)],
  ['Dec 26 · "what do you sell?" had nothing to tap', taps('আপনি কী ধরনের পণ্য বিক্রি করেন?') === 5],
  ['Dec 26 · Facebook asked, the old screenshot was taken again', !!m.staleJob('take_screenshot', { action: 'take' }, 'তুমি Facebook আইডিতে তিন নম্বর ভিডিওতে ঢোকো') && !m.staleJob('phone_task', {}, 'তুমি Facebook আইডিতে তিন নম্বর ভিডিওতে ঢোকো')],
  ['Dec 26 · "call big ROSE" also opened Facebook', !!m.staleJob('trigger_phone_action', { app: 'Facebook' }, 'এই রোজ তুমি বড় রোজকে একটা কল দাও')],
  ['Dec 26 · RAFI came without being called', !m.rafiAsked('রোজ তুমি আমার ফেসবুক আইডিতে যাও') && m.rafiAsked('রাফিকে ডাকো')],
  ['Dec 26 · a picture is sent only after a clear yes', m.saidYes('হ্যাঁ') && !m.saidYes('না') && !m.saidYes('আজকে আবহাওয়া কেমন') && m.sendItem('1. Send [bottom-right]\n2. Send [bottom-right]') === 0],
  ['Dec 26 · "turn a video on" typed whole into YouTube', m.videoTopic('ল্যাপটপে একটা ভিডিও অন করো') === ''],
  ['Dec 26 · "hello" to big ROSE waited 30 s', m.plainAsk('হ্যালো বড় রোজ') !== null && !/পিসিতে/.test(m.plainAsk('হ্যালো'))],
  ['Dec 27 · comment replies asked, customers\' messages opened', !!m.staleJob('customer_inbox', {}, 'তুমি এক নম্বর ভিডিওটাতে রিপ্লাই কমেন্ট করো।') && !m.staleJob('customer_inbox', {}, 'মেসেঞ্জারে কে কে মেসেজ দিছে')],
  ['Dec 27 · "shut the PC down in an hour" was only promised', m.parseLater('রোজ তুমি ঠিক এক ঘণ্টা পরে পিসিটা শাটডাউন দিয়ে দিবা')?.secs === 3600 && !m.parseLater('৫ মিনিট পরে দোকান বন্ধ করব') && !m.parseLater('পিসি বন্ধ করো')],
  ['Dec 28 · asked how to open / see it, our first video did not come', ['কিভাবে দেখবো', 'আমি কিভাবে খুলব', 'নিজে শুরু করব', 'নতুন শুরু করব', 'আমাকে দেখিয়ে দিন'].every((t) => /ijRNfe5L2NE/.test(m.withVideo('ঠিক আছে।', t, [], 'bn'))) && /ijRNfe5L2NE/.test(m.withVideo('myrosebd.com/start এ ঢুকুন।', 'বিক্রি করি', [], 'bn')) && !/youtu/.test(m.withVideo('ঠিক আছে।', 'দাম কত?', [], 'bn')) && !/youtu/.test(m.withVideo('আম্মার খেয়াল রাখুন।', 'আপু আম্মা হাসপাতালে, এখন কিছু করতে পারতেছি না', [], 'bn'))],
  ['Dec 27 · one reminder was saved two times', !!m.alreadyKept([{ id: '1', title: 'আমার একটা কাজ আছে', remind_at: '2026-12-28T04:00:00Z' }], 'কাজ আছে', new Date('2026-12-28T04:00:00Z')) && !m.sameThing('ওষুধ খাওয়া', 'মিটিং আছে')],
  ['Dec 27 · reminder told, then told again and "ঠিক বুঝিনি"', m.savedForLive({ saved: true, remind_at: 'x' }, true).scheduling === 'SILENT' && !/বুঝিনি/.test(m.savedLine({ saved: true, remind_at: 'কাল সকাল ১০টায়' }))],
  ['Dec 28 · at the time his words come once', /আমার একটা কাজ আছে।$/.test(m.reminderSpeech('⏰ আমার একটা কাজ আছে · শেষ সময় 28 Dec, 10:00 AM')) && m.reminderSpeech('⏰ কাজ আছে') === ''],
  ['Dec 28 · "15 days free" said again and again', !/১৫/.test(m.free15Once('আপনার হুডির জন্য দোকানটা মানাবে। প্রথম ১৫ দিন একদম ফ্রি। ছবি আর দাম বসালেই হবে।', 'হুডি বিক্রি করি', [{ me: true, body: 'প্রথম ১৫ দিন ফ্রি।' }])) && /১৫/.test(m.free15Once('প্রথম ১৫ দিন ফ্রি।', 'কত টাকা', [{ me: true, body: '১৫ দিন ফ্রি' }]))],
  ['Dec 28 · a call was promised, the number was never asked', /নম্বরটা এখানে লিখে দিন/.test(m.numberForCall('আমাদের টিম আপনাকে ফোন করে দেখিয়ে দেবে।', 'আমাকে দেখিয়ে দিন', [], true)) && !/লিখে দিন/.test(m.numberForCall('আমাদের টিম কল করবে।', '01719188777', [], true))],
  ['Dec 28 · "no customers, what to do" got only our website', !!m.problemNow('এখনো কোনো কাস্টমার পাইনি কি করা যায়') && !m.problemNow('কাপড় বিক্রি করি')],
  ['Dec 28 · the good model was used up by one-word messages', !m.isHard('CUSTOMER X WROTE NOW: কাপড়') && m.isHard('CUSTOMER X WROTE NOW: আগে একজন ঠকিয়েছে, ভয় লাগে')],
  ['Dec 28 · one reminder line for everybody, also at night', (() => { const T = 'কাল আপনি {পণ্য} দোকানের কথা', y = '2026-12-27T09:00:00Z', noon = Date.parse('2026-12-28T06:00:00Z'), night = Date.parse('2026-12-27T20:00:00Z'); return /কসমেটিকসের/.test(m.nudgeFor(T, ['কসমেটিকস'], y, noon) || '') && m.nudgeFor(T, ['কসমেটিকস'], y, night) === null && m.nudgeFor(T, ['না', 'কাপড়'], y, noon) === null && m.nudgeFor(T, ['01719188777', 'কাপড়'], y, noon) === null && m.nudgeFor(T, ['নতুন শুরু করব'], y, noon) === null; })()],
  ['Dec 28 · a line of last night was answered after "draw the water cycle"', (() => { const old = m.adminHeartContext([{ id: '1', role: 'user', text: 'আপনি কি নতুন আলাপ ও সম্পর্কের প্রতি', timestamp: Date.now() - 11 * 36e5 }]), now = m.adminHeartContext([{ id: '1', role: 'user', text: 'বিলটা দেখাও', timestamp: Date.now() - 60000 }]); return !/নতুন আলাপ/.test(old) && !/বিলটা দেখাও/.test(now); })()],
  ['Dec 28 · "draw who took our website" got only words', m.asksDraw('আজকে আমাদের ওয়েবসাইট কে কে নিছে একে দেখাও') && m.sourceFor('আজকে আমাদের ওয়েবসাইট কে কে নিছে একে দেখাও')?.source === 'new_websites' && m.sourceFor('আমার দোকানের হিসাবটা এঁকে বুঝাও')?.source === 'today_business'],
  ['Dec 28 · "close it" with a chart open ended the whole talk', m.asksCloseThing('ঠিক আছে এটা কেটে দাও।') && m.asksCloseThing('চার্টটা বন্ধ করো') && !m.asksCloseThing('লাইন কেটে দাও') && !m.asksCloseThing('গান বন্ধ করো')],
  ['Dec 26 · a phone number must be written, no tap', taps('আপনার মোবাইল নম্বরটা দেবেন?') === 0],
];
const bad = list.filter(([, ok]) => !ok).map(([n]) => n);
if (bad.length) { console.error('An OLD MISTAKE came back, the build is stopped:\n- ' + bad.join('\n- ')); process.exit(1); }
console.log(`Old mistakes: none came back (${list.length} checked)`);
