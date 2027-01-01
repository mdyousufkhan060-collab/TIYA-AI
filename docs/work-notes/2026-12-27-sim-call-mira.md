# MIRA talks on a call from his own SIM (owner, Dec 27 14:08: "যে সিমের থেকে কল যাবে ওটাকে কর")
- Code: desktop/callhelper (own, new). NOT in the ROSE app or website, not live, no server part. Tested only against a pretend Google (`python test_rose_call.py`): sound pitch and speed, silence filled in, she stops when interrupted, STOP, time limit, broken line, numbers, hours.
- Way: Phone Link (Windows' own, free) carries the SIM call by Bluetooth and uses the default speaker and microphone. We listen to the speaker (WASAPI loopback) and speak into VB-CABLE = the microphone. So no Bluetooth code and no special Windows permission of our own.
- Not proven: Phone Link with his Infinix on his ThinkPad; delay; how well Google understands Bangla over the phone. First call = to his own second phone.
- Plan B when Phone Link will not do it: our own hands-free app (PhoneLineTransportDevice needs a packaged app with phoneLineTransportManagement), or a small Linux box / Raspberry Pi (BlueZ + PipeWire; several others made that work with Gemini Live).
- Limits: PC on and near the phone; one call at a time; main SIM only; outgoing calls use the SIM's minutes. Never a SIM box, never list calling.
- Next after a good test: button in ROSE (mockup first), answer unknown callers only when he does not pick up, the words go to the customer's page.
Undo: delete the folder. Store update: none now.

## 14:21 owner: "বাটন মোবাইলে ঢুকালে হবে? ল্যাপটপ তো সব সময় অন থাকে না"
- Button phone: Phone Link takes only Android 10+ / iPhone, so not with the laptop way. With a Linux box it can work if the phone has Bluetooth calling (joins a car or an earbud); never tested by us, each model differs.
- No laptop: a small box always on (Raspberry Pi Zero 2 W about 4,500 Tk in several BD shops Dec 27, others ask 8,500-13,750) + USB Bluetooth dongle (the Pi's own Bluetooth sends call sound elsewhere) + card, charger, Wi-Fi. rose_call.py's talk part stays, only the sound part changes. Buy nothing before the laptop test is good.
- All day without any machine: CALL MIRA button on the website (mockup waits for his OK).

## 14:26 owner decided: home PC (desktop, can stay on) + his button phone (has Bluetooth and a headphone jack) + SIM 01777885978
- MIRA should call the people who gave a number, and pick up who calls that SIM. Minutes will be on the SIM. WhatsApp calls later, after Meta's permission. First only he checks, then for everybody.
- Phone Link does not take button phones. Ways, in this order: (1) our own small connector with Windows' PhoneLineTransportDevice (free; packaged app + phoneLineTransportManagement, developer mode; answers and dials with PhoneLine.Dial); (2) "Thy Phone" from the Microsoft Store, says it takes classic Nokia phones and tel: links, about $3.69 (BUY ONLY WITH HIS YES); (3) headphone cable phone <-> PC sound card (sound only, no dialling). rose_call.py stays the same for all three.
- Order of the test: his Infinix + Phone Link first (proves sound + MIRA), then the button phone.
- CORRECTED by the owner 14:54: 01777885978 is NOT his personal SIM. It was bought for the business; WhatsApp banned it, normal calls are separate. No second SIM needed; MIRA may answer every call on it. WhatsApp calls later go on 01719188777, not on this one.
- Calling out: only people who gave their number themselves, once each, 9-21 h, after ONE yes from him for that day's list. Never buying lists, never more than one call at a time.

## 15:48 owner: "সিমের কাজটা কমপ্লিট করো, ওয়াইফাই দিয়ে কানেক্ট করে দিয়েছি"
- What is online is the ThinkPad laptop, not the home PC. Seen there 15:50: Bluetooth ON; paired list shows keyboard, speaker, two earbuds, no phone in the part that could be seen; Phone Link is not linked to any phone (it asks for sign-in/QR; signed in as MD IMTIAZ KHAN). Python 3.12 is there.
- Put on the Desktop: folder "ROSE Call" (1 SETUP.bat, 2 CALL TEST.bat, check.py writes check.txt, which can be read from here).
- Left: he runs SETUP, installs VB-CABLE (his yes, admin, restart), links the Infinix in Phone Link, first call to his own second phone. Then the button phone with our own connector. The laptop has Bluetooth, so no dongle is needed for the test.


## 16:10 on the laptop
- 1 SETUP.bat ran: program parts all here, Python 3.12, speaker = Realtek. check.txt says still NO: VB-CABLE, microphone = CABLE Output, a phone paired.
- VB-CABLE's official pack is unzipped on the laptop: Desktop\ROSE Call\VBCABLE. Its installer runs as administrator: Windows does not let us press there, so he or Imtiaz presses (Run as administrator → Yes → Install Driver → restart).
- Bijoy Bayanno's small bar is an administrator window: when it is in front no click works; open Settings first (open_application), then the taskbar.
- Next: after the restart check.py again; if the laptop's sound went to CABLE, put the speaker back; then the phone.

## 16:15 owner asked: "IP call, where the call rate is much lower?"
- Yes: Amber IT (09611, page says 35 paisa + 15% VAT, its FAQ 40), BTCL Alaap (09698, about 35). App, mobile number + NID, no expiry of the balance. Rates looked up Dec 27.
- For MIRA the app alone is not enough: we need the SIP login (server, user, password) and their word that an AI may talk on it. With SIP: no phone, no Bluetooth, no VB-CABLE; runs on any PC that is on. Nothing bought, nothing opened; NID and password only by him.
- He asks the company first; until then the Bluetooth way waits.
- 16:20: his yes; the 4 questions were mailed to support@amberit.com.bd (from his Outlook sign-in, sender = his Gmail, so an answer lands in Gmail; Gmail connector not connected yet). Look on Dec 28 12:10. He asks: "for everybody too?" → plan: every shop its own 096 number and its own balance in its own name, never ours shared; ask the company first.
- 16:21: Gmail connector = myrosebd.official@gmail.com. With his "পাঠাও" a second mail went from there to support@amberit.com.bd, with question 5 (may every shop owner have an own number and balance?). The answer comes to that Gmail; look Dec 28 12:10. Nothing is sent or deleted there without his yes.

## Jan 1 2027 09:05 owner: "আগে কলটা অন" + what she should ask shop owners
- New: brain-shop.txt (asks first, one question at a time; then offers that we put up the first 4-5 products, name, logo, address / WhatsApp / Gmail shown to customers, everything sent in writing to our WhatsApp) and "3 SHOP CALL.bat" (number + shop name). rose_call.py --shop. Tests pass. Files are on the laptop's Desktop\ROSE Call.
- Still not there (looked 08:58): VB-CABLE not installed (no VB folder in Program Files), Phone Link has no phone (signed in as MD IMTIAZ KHAN; "Android" pressed, the window then waited, perhaps for a Microsoft sign-in).
- Order: VB-CABLE + restart, Phone Link + phone, first call to his own second phone, then his yes to the day's list, one at a time.
- Names and numbers are never written in this repo.
