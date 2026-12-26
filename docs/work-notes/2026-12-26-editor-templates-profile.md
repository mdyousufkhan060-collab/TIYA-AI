# Editor: templates and profile like the big editor's
Owner, Dec 26 2026 16:31: look at its Templates and profile, make ours like it. Looked at on his PC (Templates page, filter, one template; that app has no profile page on a PC) and in his phone recording of 12:38. The design is the one of the 12:41 mockup.

## What is where
- Phone › TEMPLATES: one template fills the screen, swipe up. Right: follow, like, comment, save, share. Top: AutoCut, Search (opens the list with kinds and Filter: Clips, Duration). js/tvview.js ("dock"), js/tvpage.js
- Computer › TEMPLATES: headline, kinds in one line, Filter, 5 in a row; mouse on one = length, ☆, Use template. One template: player left, facts + comments + Use template right. js/tvview.js
- Computer: the home menu is a column at the left with his card and New video. css/tv2.css, side() in mepage.js
- ME: photo, name, Following · Liked · Saved · Comments; Profile page with Liked / Saved / Following, Edit profile (name, one line). js/meprofile.js
- ME › Reported comments: only the owner (is_admin). Keep it / Remove / Remove and block writer.
- js/tvsocial.js: login of the website, numbers, comments, Send to, Report. Share link: /edit/?t=t001#templates

## Database (supabase/migrations/20261226_editor_templates_social.sql)
9 closed tables ed_* (RLS on, no rule, no rights); doors = functions ed_*. Without a login only ed_state, ed_comment_list, ed_use. A user id or e-mail never leaves the database.
Limits: 300 letters, one comment in 6 s, 60 a day, no links, rude words (Bangla, English, Hindi) refused, same text twice refused, 3 reporters = hidden until the owner looks, 20 reports a day. Names like MY ROSE BD / ROSE Shop / admin cannot be taken.
"Used by" counts one person once for a template; without a login the address is only kept scrambled.
**A new template in tvdata.js needs its id in table ed_tpl too**, or likes and comments on it do not work.

## Not built
Other people posting their own templates (his decision: who may post, and where the files are kept).
## Test
Doors tried in a rolled-back transaction as nobody, and as two users: all refused / allowed as they should. Screens with a pretend server, phone 386 and PC 1456, light and dark: no errors. Not tested: a real login on a real phone.
