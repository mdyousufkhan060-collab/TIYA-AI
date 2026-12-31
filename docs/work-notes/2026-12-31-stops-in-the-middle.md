# She stopped in the middle (Dec 31 2026, 12:27-12:30)
voice_diag: `barges 1` in three answers with `heard` empty: the app cut her, not he. The phone's mic gave zeros while she spoke (reopened three times), so echoLvl and BargeIn.ratio went to nothing and the next echo burst looked like him.
Mended: falseStop.ts (hold, look for 0.95 s, go on or stop), dead mic is no measure, notes no longer cut a long answer after 15 s. Look for `false_stop` in voice_trace: each one is an answer that was saved.
Answers of that talk: 7 people / 23 messages came from business_facts() (copies counted, people without sender lost). Now 8 / 13. The second "23 জন" was a slip of the light model on that wrong number.
Undo: revert the commit; function: migration business_facts_count_people_not_copies.
Needs his voice: one long answer to the end, and "থামো" in the middle.
