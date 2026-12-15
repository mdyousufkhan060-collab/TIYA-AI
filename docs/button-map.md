# ROSE BUTTON MAP — every button by user type (phone Settings menu = PC ☰ menu)

Made Dec 15 2026 from the code (src/components/desktop/PcMenu.tsx buildMenuTree, RoseNav.tsx, SettingsHub.tsx,
WorkspacePage.tsx, AdminNav.tsx). READ THIS BEFORE ADDING OR MOVING ANY BUTTON; update it after every menu change.
Duplicates found are marked ⚠ (see the list at the end).

## Always on the Settings screen (everyone)
- Header: SETTINGS · ☀ light/dark (top right)
- ⚠ a second ☀ next to the "ROSE" heading (RoseNav)
- ROSE UP TO DATE card (update) — near the bottom
- Gmail card (name · Gmail · password/account · logout) — very bottom

## PERSONAL
01 Chats (old chats · clear · delete · memory)
02 My day ⌄
  02.1 Today · 02.2 Reminders · 02.3 Prayer times · 02.4 My expenses · 02.5 Read a paper · ⚠02.6 Scan & learn (study tool)
  02.7 My work · Tasks · Notes → opens: 01 Tasks · 02 Content · 03 Writer (+ Website · ROSE Access only if they own a website)
03 Settings ⌄
  03.1 Connections · 03.2 Voice & language · 03.3 Phone control · 03.4 Smart care
  03.5 Privacy controls → 01 ⚠Microphone permission · 02 Stored info · 03 API key security · 04 ⚠Privacy policy & terms · 05 Account & data delete
  ⚠03.6 App update
⚠04 About & guide (health check · how to use · about ROSE)
⚠05 How to set up (YouTube how-to videos)
MORE: 06 Support · Policy · Plan ⌄ → 06.1 Support · Contact · 06.2 Policies · 06.3 My plan (ROSE TOKENS; Website only if owned)

## STUDENT
01 Chats
02 My day ⌄ → 02.1 Today · 02.2 Reminders
03 Study ⌄ → Class routine · Scan & learn · Quiz me · Study timer
04 Settings ⌄ → same 6 as Personal (⚠ App update, Privacy controls with ⚠ mic + ⚠ policy)
⚠05 About & guide · ⚠06 How to set up
MORE: Support · Policy · Plan (same 3)
⚠ Student has NO "My work" bar: Workspace (Notes · Study routine · Practice tests · Tasks · Writer) is not reachable from the menu.
⚠ Two routine systems (Study › Class routine and Workspace › Routine) and two quiz systems (Quiz me and Workspace › Practice tests).

## BUSINESS (set by the admin, 18+)
ROSE: 01 Chats · 02 Settings ⌄ (same 6, ⚠ App update, ⚠ mic, ⚠ policy) · 03 About & guide   (no My day / Study / How to set up)
MY ROSE SHOP ⌄
  shop owner: Shop · admin · What ROSE knows · Messages (Inbox · Page inbox) · Team (Team live · Team ideas)
  no shop yet: Open my shop
MY WEBSITE ⌄
  Connect (Connect my website · Connect store admin)
  no shop only: What ROSE knows (Summary · Business profile · Products · FAQ · Couriers · Discounts · WhatsApp/Messenger/Chat)
               · Orders & customers (Orders · Customers · Customer check · Approvals · Sales dashboard · Expenses)
               · Facebook · Ads · Messages · Team
SUPPORT · POLICY · PLAN (Support · Contact · Policies · My plan with all 3 plans)

## MAIN ADMIN (MD YOUSUF KHAN, MD IMTIAZ KHAN)
Everything Business has, plus: PC only: ROSE HOME · PC (PC status · Live work · Files · Writer · Safety · My recipes) · SHOP DASHBOARD
👑 ADMIN button (top corner) → 18 bars:
  Money: Income · Payments to approve · Prices & AI keys
  Customers & shops: Customers · Shops · Orders · ALL MESSAGES · Visitors & analysis
  myrosebd.com site: Site studio · Site settings · Other sites
  Team & send: Team · Send to users
  App & health: Health & problems · App releases · Admin guide
  Ads: Tracking & Pixels · Campaigns

## ⚠ DUPLICATES / PROBLEMS FOUND (Dec 15 2026) — fix only after the owner's OK
1. Two ☀ light/dark buttons on Settings (header + next to "ROSE") — all users.
2. Settings › App update = the ROSE UP TO DATE card — all users.
3. Privacy controls › Microphone permission = Phone control › Microphone — all users.
4. Privacy controls › Privacy policy & terms = Support › Policies — all users.
5. About & guide and How to set up are both "how to use" — Personal, Student.
6. Scan & learn is a study tool but sits in Personal › My day.
7. Student: Workspace (Notes · Practice tests · Study routine · Writer · Tasks) has no menu bar; two routine and two quiz systems.
8. Privacy controls › API key security says keys are "never stored in ROSE databases" — Business shop keys are kept
   (encrypted, Vault) for the agents, so the sentence must be corrected.
