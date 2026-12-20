# Phone home v2 — tall live stage (Dec 20 2026)

Owner chose real-looking avatars made as short video loops (no running cost). Mobile first.

- NEW src/components/home/LiveAvatar.tsx — useStageAgent() (ROSE, or the agent called via 'rose-agent-stage'), LiveAvatar plays /avatars/<id>/<idle|listen|talk>.mp4; missing file → the agent picture with breathing (ROSE uses /tiya-home.jpg).
- src/components/home/PhoneHome.tsx — body replaced: one-line greeting, stage (tap = talk/stop; status, agent name chip in its colour, live words, wave bars), yes/no card + key notice kept, PICKED FOR YOU (3 asks by user type and language), write box with ＋ / 🎤 (mute while talking) / TALK-END. QUICK and TEAM TODAY removed from the home (useTeamToday turned off).
- src/App.tsx — PhoneHome onAsk = send to chat + open CHATS.
- public/avatars/README.md — where the videos go.
Test: phone home in each user type, light/dark; tap the picture or TALK; say "জায়ানকে ডাকো" → the stage shows ZAYAN.
Undo: git revert this commit.
Store: web only.

## 09:30 update
Full screen: LiveAvatar is the whole background; tap anywhere = talk/stop. Header, greeting card, status chips, live words, picks (chips), write box and tabs float on top (glass = white .82 / black .66 + blur).
public/avatars/rose/{idle,listen,talk}.mp4 made here (6 s loops, 720x1280, mouth-open warp on the lips while talking, gentle breathing / head move). Swap them for Flow videos later — same names.
- Dec 20 2026 09:41: ROSE idle.mp4 replaced with the owner's Google Flow video (ROSE typing at her laptop, 9 s seamless loop, sound removed).
- Dec 20 2026 09:43: ROSE listen.mp4 replaced with the owner's 2nd Flow video (hand on headphone, nodding, same scene), 9 s seamless loop.
- Dec 20 2026 09:45: ROSE talk.mp4 replaced with the owner's 3rd Flow video (talking into the headset, smiling, hand moving, same scene). All three ROSE loops are now the owner's videos.

## 10:09 update — idle = back view
- Owner made a real-looking back-view video in Google Flow (woman at desk, face not shown). public/avatars/rose/idle.mp4 is now that video as a seamless 8 s loop (trim 1–9 s, last 1 s crossfades into the first second, 720x1280, 30 fps, crf 24, no audio).
- listen.mp4 / talk.mp4 unchanged (front ROSE). Owner: no lines/threads, no agent chip row on the home stage.
- Undo: git checkout the previous idle.mp4 (commit 578db5c).

## 10:13 update — smooth change, talk not cut
- LiveAvatar.tsx: idle/listen/talk videos are all loaded and playing on top of each other; a change only fades opacity (450 ms). No remount, no black gap, play() once. Hold: leaving TALK waits 0.9 s, going to IDLE waits 0.5 s (no flicker between her sentences).
- PhoneHome.tsx: tapping the screen while talking no longer stops the talk (voice_trace showed sessions ending after one reply ~7 s; a touch on the full-screen video was the END). Only END/mic stop it now.
- Undo: git revert this commit.

## 10:31 update — the matching set
- Owner's three new Flow videos (same 3D ROSE, pink blazer, same room, laptop stays): idle = back view typing (10:25), listen = hand on headphone (10:28), talk = talking with gestures (10:31). Each made into a seamless 8 s loop (trim 1–9 s, crossfade the first second onto the end), 720x1280, 30 fps, crf 24, no audio.

## 10:36 update — mouth stops with the voice, no dark box
- LiveAvatar.tsx: the talk video shows only while window.__roseSpeakUntil (minus 0.3 s padding) is in the future, checked every 0.1 s; otherwise the listen video. Holds cut to 0.25 s (talk) / 0.4 s (idle).
- First-frame pictures public/avatars/rose/{idle,listen,talk}.jpg: used as each video's poster and as the stage background, so the app never shows a dark box while the videos load.
- Tested in the harness: voice off = back view; listening = listen; speaking with voice playing = talk; speaking after the voice ended = listen.

## 10:41 update
- PhoneHome.tsx: PICKED FOR YOU chips removed from the home (owner crossed them out). The picks list is left unused in code.
- LiveAvatar.tsx: swap between videos is 0.16 s (the 0.45 s fade showed two pictures at once = looked blurry at the start of a talk). First-frame posters saved at higher quality (q 2).

## 10:45 update — WAIT state
- LiveAvatar.tsx: new 4th loop public/avatars/<id>/wait.mp4 (ROSE looks at him, waiting, hands still). Shown after her reply and whenever the voice is on but nobody is talking. listen.mp4 (hand on headphone) only while his mic level > 0.08 and 1.2 s after. Until wait.mp4 exists, listen.mp4 is used (no change).

## 10:55 update — voice heard late / not heard the 2nd time
- voice_diag after 10:39 showed garbled hearing ("रोज की करो तुम्ही") and late second turns since the four videos + blur layers came in.
- LiveAvatar.tsx: only the video on screen plays; hidden ones are paused (keep their frame, change still instant).
- PhoneHome.tsx: backdrop blur removed from all glass layers (blur over a playing video is heavy on the phone); glass a little more solid (.9 / .74).
- Mic gate / echo guard (clientApi.ts) not touched.

## 10:57 update — tidy top (owner OK on home_tidy_demo)
- PhoneHome.tsx: greeting sits straight on the video (white text, shadow, no box). ADMIN (crown) and RAFI (eye) are small square icons in the header (admin/owner only). The LISTENING/ROSE chips at the top are gone; one status line above the write box: dot · state (agent name only when it isn't ROSE) · voice bars; "TAP OR SAY" shows there when the voice is off.
- IrisButton.tsx: new `icon` prop (square 👁 only), other uses unchanged.
