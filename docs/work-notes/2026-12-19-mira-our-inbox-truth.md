# MIRA on MY ROSE BD's own Messenger — truth rules (Dec 19 2026, 11:10)
Found in real chats (Dec 19 06:20–06:48 Dhaka): lead Ebrahim ("Digital Shop") was told "trial is started" and "send ৳249 by
bKash" (both untrue; we take no money until Meta approval), "website not needed, I have one" got the "own shop in minutes"
pitch, contact details given but the owner was never told (needs_human false).
Fix (no code deploy): MY ROSE BD's businesses.business_rules got 6 Bangla truth rules (never say set up/started, never ask
money now, Messenger/Instagram after Meta / WhatsApp via phone app now, don't push a shop on someone who has a site, contact
given / wants to start → ask_owner with his details, read the whole chat). MIRA reads RULES in BUSINESS DATA on every reply;
the owner can edit them in ROSE › What ROSE knows.
Pending (next fb-webhook deploy): ourAnswers.ts should not send the "want a website" pitch when the message says "লাগবে না /
আছে" or when a chat is already going on.
