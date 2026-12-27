# MIRA talks on a call from his own SIM (owner, Dec 27 14:08: "যে সিমের থেকে কল যাবে ওটাকে কর")
- Code: desktop/callhelper (own, new). NOT in the ROSE app or website, not live, no server part. Tested only against a pretend Google (`python test_rose_call.py`): sound pitch and speed, silence filled in, she stops when interrupted, STOP, time limit, broken line, numbers, hours.
- Way: Phone Link (Windows' own, free) carries the SIM call by Bluetooth and uses the default speaker and microphone. We listen to the speaker (WASAPI loopback) and speak into VB-CABLE = the microphone. So no Bluetooth code and no special Windows permission of our own.
- Not proven: Phone Link with his Infinix on his ThinkPad; delay; how well Google understands Bangla over the phone. First call = to his own second phone.
- Plan B when Phone Link will not do it: our own hands-free app (PhoneLineTransportDevice needs a packaged app with phoneLineTransportManagement), or a small Linux box / Raspberry Pi (BlueZ + PipeWire; several others made that work with Gemini Live).
- Limits: PC on and near the phone; one call at a time; main SIM only; outgoing calls use the SIM's minutes. Never a SIM box, never list calling.
- Next after a good test: button in ROSE (mockup first), answer unknown callers only when he does not pick up, the words go to the customer's page.
Undo: delete the folder. Store update: none now.
