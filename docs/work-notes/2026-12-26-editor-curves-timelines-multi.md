# Editor: what a full edit in the big PC editor showed was missing
Owner, Dec 26 2026 15:53: "do a whole edit on my computer, see what is missing in mine, put it in, same structure".
Looked at on his PC (10.0): every tab and side list, clip / text / keyframe right-click menus, the clip and text panels, player menu, timeline tabs, Menu, Settings, Export.

## Built (all free, on the device)
| What | Where | File |
|---|---|---|
| Curves between two keyframes: 13 ready ones + own shape, for one or all keyframes | PC: right click a ◇ (Ease in, Ease out, Easing, Linear, Show all presets, Copy, Delete). Phone: Graphs (seen when a clip has 2 keyframes) | keycurve.js (numbers), curvepanel.js, hooks in keyframes.js |
| ‹ ◇ › previous / next keyframe | clip panel rows with ◇ | pui.js |
| Several timelines in one project, tabs | PC: + › New timeline, File › New timeline | timelines.js |
| Rulers, Grid 3×3, Center lines, Safe zone · Histogram, Waveform, RGB parade, Vectorscope | PC: Player menu | guides.js |
| Save preset / Presets | PC: right click a clip | lookpresets.js |
| Export selected clips | PC: right click | exportsel.js |
| Layout › Vertical | PC: Layout | desk.js, deskmore.css |
| Select several, All, Copy, Cut, Paste, Duplicate, Group, Ungroup, Copy look, Paste look | phone bottom bar | multi.js (work is in deskops.js) |
| A group moves together; an overlay can be carried into the main track | phone timeline, press and hold | holdmove.js |

## Data (never rename)
`kf[i].e = [x1,y1,x2,y2]` on the first keyframe of the pair (none = linear) · `P.lines=[{id,n,d}]`, `P.line`: the open timeline is in the project itself, the others wait in `d`; `usedMedia` counts them, so their files are never deleted.
After changing `e` always call `kfForget()` first, or a new keyframe is made from the old place (found in the test).

## Stays SOON (needs a paid AI service)
AI video, AI extend, AI remix, AI expand, AI avatar, Lip sync, Eye contact, Generate media, AI text FX, Speech to song. Not built: stock video library and cloud sync (need storage), multi-camera, colour labels.

## Test
/tmp scripts with Chrome, phone 386 px and PC 1456 px: curve values, own shape, undo, new timeline and back, selected export (1080×1920, 3.0 s), group move, paste, overlay to main; no page errors. Not tested on a real phone.
Undo: `git revert` of this commit; old projects open as before (the new fields are extra).
