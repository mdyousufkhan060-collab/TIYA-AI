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
