# MIRA knows at once what each person sells (Jan 1 2027, 11:15)
Owner 10:57: every person's product should be there for them at once.
- Table `customer_notes` (page_id, sender_id, sells, page, shop_name, wants, needs_help). RLS on, no policy, no rights for anon / authenticated: server only.
- `_shared/personNotes.ts`: read before the answer, kept after it. The AI fills `about` in the same answer, no extra call. Numbers, mails, passwords never go in; an empty field never wipes a known one.
- Also tells her when a shop was already opened with the number they wrote here, and how many own products it has; she says nothing else about it.
- needs_help: they asked us to show or do it → never "do it yourself", the next step is their number.
- Photo rule: only the goods in the photo.
- 21 people of the last days filled in by hand from their chats.
- Test: mira-test case with "card"; /tmp unit test (clean, keep, read). Undo: take notes.text and keepNotes out of fb-webhook.
- Later (mockup first): show "sells" in the GAVE THEIR NUMBER list. Not for customers' shops yet.
