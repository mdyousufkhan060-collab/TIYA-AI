# Shop chat: one message sent twice (Dec 16 2026, owner screenshot iyabd.com)
- Cause: the Bangla keyboard (Gboard) was still composing when Send was tapped; the box was emptied, then the keyboard
  put the same text back, so the next tap sent it again.
- Fix (public/demos/store-app.js, chatF onsubmit): same text within 5 s is not sent twice; the box is emptied again at
  60/250/600 ms and on compositionend/input if it holds the just-sent text. store.html store-app.js?v=cat167.
- Test: open a shop chat, type Bangla with Gboard, tap Send → one bubble, empty box.
- Undo: remove the chatLastT/chatLastAt lines.
