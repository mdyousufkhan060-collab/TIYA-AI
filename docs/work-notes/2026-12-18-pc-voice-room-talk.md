# PC voice: no replies to room talk, no self-start on focus, ball → chat (Dec 18 2026)

**Evidence:** user_chat_messages 14:08–14:12 (source voice): ROSE answered "এই যে মুরগিগুলা কার?", "কে", "এই যে এই যে" and the owner's dictation meant for someone else; she started again after window focus.

**Changes**
- `src/lib/roomTalk.ts` (new) + `clientApi.ts` (LocalLiveSocket): field `convoAt` (last real reply), gate in the first-output block: `roomTalk(turnHeard, convoAt)` → turn muted; 2 in a row → `rose-go-quiet` (QUIET MODE, only "রোজ"). PC app only (inRoseDesktop). Name list = pcWake NAME + agent names.
- `App.tsx`: `restByMedia` — onFront (focus / visibility) restarts the mic only when the rest came from her own video (onMedia), never after QUIET / idle.
- `App.tsx`: `chatPeek` — `rose-bubble-talk` shows the chat box even when ADMIN / shop admin hid it (`pcNoChat`); any page change hides it again.

**Test on the PC:** talk to her → reply; stay silent 30 s, talk to someone else → no reply; say "রোজ, …" → reply. Switch to another window and back → mic stays off unless a video rest.

**Undo:** revert the commit.
