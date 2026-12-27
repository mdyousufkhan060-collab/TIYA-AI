# ROSE said odd things and the same thing again (owner, Dec 27 2026 19:34)
Read in his own talk log (user_chat_messages, 18:06 and 19:21):
1. "কি অবস্থা, কোন নিউজ পাইছো কিনা, নতুন কোন আপডেট আছে কিনা" → his whole sentence was searched in Google News: a stranger's death, land tax, a family card list. Now newsAsk() leaves such words alone and ourNews.ts hands her the real numbers of today before she answers.
2. The five stories went on over his next question and mixed with it. Now anything else he says stops them (newsFromVoice).
3. "জি ইউসুফ, বলো, কী করতে হবে?" six times, to a lone "হুম" of the room, and twice when RAFI came. Now promptOnce.ts: such an empty line is not repeated by the same speaker to a lone sound within 90 s, and not said by the one who is leaving.
4. After a clear order she answered "বলো, আমি শুনছি": the ack note forbids it (ackFirst.ts).
Check before every build: scripts/talk-check.mjs (his real sentences). Voice log word: said_before.
Test by voice: call RAFI · ask "নতুন কোনো আপডেট আছে?" · "বিশ্বের খবর বলো", then ask something else in the middle.
Undo: revert the commit.
