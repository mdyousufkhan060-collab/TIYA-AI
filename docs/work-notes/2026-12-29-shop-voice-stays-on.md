# Shop voice stays on, also in the street (owner 19:07, 19:08)
**What was wrong:** not the keys. The last talk's goodbye ("আল্লাহ হাফেজ") was read out to MIRA as "you already talked, go on", so she said goodbye again and closed the line after 2 s (two talks of 19:05, 2 s each).
**Now:**
- chat.js: only what came after the last goodbye goes along (fresh); end_talk works only when the buyer said in THIS talk that he is done, time is nearly over, or nobody spoke for 60 s (mayEnd).
- The net drops → she comes back by herself, three times at most, with the talk and the order form (lost).
- noise.js (own file): learns how loud the street is and turns the noise between the words down to a tenth; high-pass 130 Hz; phone's own voice isolation where it exists. Copy for the test bench: _shared/noiseGate.ts.
- shopTalkBrain.ts: does not guess in noise, asks once more, then offers the form; reads name / number / address back.
- _shop_talk_open: 10 real talks a day for one phone, 40 for one address (mobile internet shares addresses; it was 8), 60 for a shop; a broken line frees its place after about a minute.
**Tests:** real voice with street noise 0.02 through SILKZO's setup (live-lab {"shop","noise","gate"}, own free key): both sentences heard right, with and without the gate. Page: sctest/t4.py (old goodbye, early end, line broken 4 times, STOP) and t3.py (whole order), phone and PC.
**Undo:** git revert; put the old numbers back in _shop_talk_open.
