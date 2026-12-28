# SHE REMEMBERS THE WHOLE TALK AND LETS HIM FINISH (owner, Dec 28 2026 13:34)
Asked: she forgets again and again inside a talk; in the middle of an explanation she stops him and says "পুরোপুরি বুঝতে পারিনি, আবার বোঝাবেন".
## Found (measured, live-lab, his own free key)
1. The room for a live talk was fixed at 20,000 / 15,000 tokens (Dec 15, cost). Google counts her rules and tools in it. The rules had grown to about 21,000 (owner) / 17,500 (users) + tools, so after EVERY answer the whole talk was thrown away. Same talk with a small room: she did not know the shop's name and rent; with room beyond the rules: all right.
2. Google ends his sentence after 0.65 s of quiet: she began "তুমি বলছিলে…" at a breath of 1 s. And our own HEARING rule told her to say "ঠিক বুঝিনি, আর একবার বলবে?" to half a sentence.
3. After ~10 minutes Google closes the line; the new line got only 8 short lines of the talk.
## Done
- src/lib/liveWindow.ts: room = her rules and tools + 40,000 (own key) / 9,000 (paid key, billed on every answer). Uses Google's own count of the last talk.
- src/lib/talkGate.ts: unfinished words or an explanation → her answer is kept back 1.2–1.9 s, thrown away unheard if he goes on, his two parts become one sentence. A finished question or order: no wait. "ঠিক বুঝিনি" to clear words is never played; she gets his words again and answers. A noise with nothing after it: she still answers.
- clientApi.ts: wiring, sessionResumption (the same talk goes on after the line is closed), written recap (every 6 answers on the paid key or with the camera, else 24).
- handoffNote.ts: 30 lines, his nearly whole. prompts.ts: a new voice talk gets 24 lines of the last 40 minutes, what he told stays true. hearingRule.ts, careRule.ts: words changed.
- scripts/memory-check.mjs in the build.
## Tested
talkGate.test.ts (6), a fake line through the real clientApi (7 cases), real Google talks: memory, come back with the handle (3.8 and the spare model), order of the two answers. NOT tested: his own voice on his phone / PC.
## Cost
Own free key: nothing. Paid key: a little more on each answer than before (up to ~5,500 tokens of talk); look at the cost per minute before the MAIN switch is used again.
## Undo
Revert the commit. voice_trace now has he_went_on and no_repeat.
