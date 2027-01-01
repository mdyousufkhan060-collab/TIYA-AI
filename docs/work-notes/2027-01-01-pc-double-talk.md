# She said things twice and wrong on the PC (owner 23:22)
His talk of 23:19 to 23:21, read line by line:
1. "কমিয়ে দিচ্ছি" and then "কমিয়ে দিয়েছি" for every small job → src/lib/oneLine.ts silentDone(): said once, worked, no news = nothing more. Failures, files, lists and his questions are still told.
2. Greeting "মনটা ভালো না থাকলে এসেছো?" three times: she copied her own old line from EARLIER TALK → prompts.ts leaves her empty greetings out of that list (emptyPrompt).
3. A lone "করো" changed the song → strayTail(): no job, unless she asked something.
4. "YouTube কেটে হোমে আসো" pressed only play / pause and she said it was closed → src/lib/pcComeHome.ts: closes ROSE's own Chrome (py.browser_close) or the YouTube tab in front (^w), event "home" brings ROSE to the front, the screen is read, only what was seen is told.
5. "গান থামাও" from the phone: py.yt_pause, never the toggle that can start it again.
Tests: src/lib/pcSmall.test.ts. NOT yet seen on his PC (browser_close, home). Sound twice: the PC is about half a second behind the phone, both on by his wish (23:11).
Undo: revert the commit.
