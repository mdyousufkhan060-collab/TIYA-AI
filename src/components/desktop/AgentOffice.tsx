/**
 * LOCKED (owner OK, Dec 10 2026 · "glass cabins", desks v2 at 11:52): the team office on the PC dashboard.
 * Replaces the old banner + 4 numbers + Analytics. MIRA, ARIN, ZAYAN and NAIRA each sit in their own
 * glass cabin, FACING THEIR CABIN DOOR, with a visitor chair across the desk so another agent can come in,
 * stand at the desk and sit down to talk. No name plates on the glass (owner: not needed); the name sits
 * small in the cabin's top strip.
 * Driven by real agent_tasks:
 *   queued/working  → the agent walks out of the cabin, along the corridor into the TASK ROOM.
 *   checking        → the agent brings the work to NAIRA: walks into NAIRA's cabin and sits in her visitor
 *                     chair while NAIRA checks it; then walks home.
 *   anything else   → back at the desk.
 * Walkers always face the way they walk (never backwards). Small window → 2×2 cabins, big window → 4 in a row
 * (ResizeObserver). Pauses when hidden. Own file: nothing else depends on it. Change only when the owner asks.
 * 🔒 v3 Dec 10 2026 16:05 (owner OK on rose_office_real_walk_mockup: "মানুষ যেভাবে হাঁটে — সোজা, আবার ঘুরে"):
 *   - between tasks they live like people: now and then one walks the corridor to the WATER CORNER at its end, or
 *     visits a colleague's cabin and sits in the visitor chair for a chat, then walks home (straight lines, turns at
 *     corners, stops, sits). A real task always wins: the walker turns round at once.
 *   - the room got a water corner with plants at each corridor end, ceiling lights and wall art.
 *   - when ROSE gives an agent a job, the agent's big orb flashes over the office ("MIRA · READY") in her colour.
 */
import React, { useEffect, useRef } from 'react';
import { AGENTS, type AgentTask } from '../../lib/agents';
import { usePanelLight } from '../../hooks/usePanelLight';
import { mono } from './monoTheme';
// 🔒 Dec 19 2026 (owner): the office follows ☀ / 🌙 — white with white, black with black (monoTheme.ts)
let officeLight = false;
const OP = () => mono(officeLight);

type Pt = [number, number];
type Where = 'seat' | 'room' | 'visit' | 'cooler';
type Cabin = { x: number; y: number; w: number; h: number; left: boolean };
type Layout = {
  wide: boolean; W: number; H: number; wallH: number; door: Pt; p0: Pt; cabins: Cabin[];
  seat: Pt[]; vis: Pt[]; desk: number[]; hall: Pt[]; doorPt: Pt[];
  interior: Pt[][]; seatIn: Pt[][]; visitIn: Pt[][]; visitOut: Pt[][];
  corridor: (from: Pt, to: Pt) => Pt[]; toRoom: (from: Pt) => Pt[];
  cooler: Pt[];
};

const TEAM = AGENTS.filter((a) => a.id !== 'rose');
const IDLE_WALKS = false; // owner Dec 10 16:13: walking only for real work
const NAIRA = TEAM.findIndex((a) => a.id === 'naira');
const HAIR = ['#4B1528', '#2C2C2A', '#2C2C2A', '#412402'];
const SKIN = '#F0C8A8';

/** big window: 4 cabins in a row, doors in the back wall (top), corridor along the top */
function wideLayout(): Layout {
  const W = 760, H = 340, wallH = 112, walk = 131, mid = W / 2, cy = 150, ch = 180, cw = 172.5;
  const cabins: Cabin[] = [10, 182.5, 405, 577.5].map((x, i) => ({ x, y: cy, w: cw, h: ch, left: i < 2 }));
  const sx = cabins.map((c) => c.x + c.w / 2);
  const dx = cabins.map((c, i) => sx[i] + (c.left ? 62 : -62));
  const seat: Pt[] = cabins.map((c, i) => [sx[i], c.y + 132]);
  const vis: Pt[] = cabins.map((c, i) => [sx[i], c.y + 66]);
  const desk = cabins.map((c) => c.y + 96);
  const hall: Pt[] = dx.map((x) => [x, walk]);
  const doorPt: Pt[] = cabins.map((c, i) => [dx[i], c.y + 12]);
  return {
    wide: true, W, H, wallH, door: [mid, 100], p0: [mid, walk], cabins, seat, vis, desk, hall, doorPt,
    interior: cabins.map((c, i) => [[dx[i], seat[i][1]], [dx[i], c.y + 12], hall[i]]),
    seatIn: cabins.map((c, i) => [[dx[i], c.y + 12], [dx[i], seat[i][1]], seat[i]]),
    visitIn: cabins.map((c, i) => [[dx[i], c.y + 12], [dx[i], vis[i][1]], vis[i]]),
    visitOut: cabins.map((c, i) => [[dx[i], vis[i][1]], [dx[i], c.y + 12], hall[i]]),
    corridor: (_f, t) => [t],
    toRoom: (f) => [[f[0] < mid ? mid - 9 : mid + 9, walk], [mid, 100]],
    cooler: [[22, walk], [W - 22, walk]],
  };
}

/** small window: 2×2 cabins, doors in the side wall facing the corridor, corridor down the middle */
function narrowLayout(): Layout {
  const W = 360, H = 444, wallH = 112, mid = 180, topY = 128;
  const cabins: Cabin[] = [
    { x: 8, y: 144, w: 150, h: 140, left: true },
    { x: 202, y: 144, w: 150, h: 140, left: false },
    { x: 8, y: 298, w: 150, h: 140, left: true },
    { x: 202, y: 298, w: 150, h: 140, left: false },
  ];
  const sx = cabins.map((c) => c.x + c.w / 2);
  const din = cabins.map((c) => (c.left ? c.x + c.w - 14 : c.x + 14));
  const lane = cabins.map((c) => (c.left ? mid - 8 : mid + 8));
  const mY = cabins.map((c) => c.y + 48);
  const seat: Pt[] = cabins.map((c, i) => [sx[i], c.y + 112]);
  const vis: Pt[] = cabins.map((c, i) => [sx[i], c.y + 52]);
  const desk = cabins.map((c) => c.y + 78);
  const hall: Pt[] = cabins.map((_, i) => [lane[i], mY[i]]);
  const doorPt: Pt[] = cabins.map((c) => [c.left ? c.x + c.w : c.x, c.y + 48]);
  return {
    wide: false, W, H, wallH, door: [mid, 100], p0: [mid, topY], cabins, seat, vis, desk, hall, doorPt,
    interior: cabins.map((_, i) => [[din[i], seat[i][1]], [din[i], mY[i]], hall[i]]),
    seatIn: cabins.map((_, i) => [[din[i], mY[i]], [din[i], seat[i][1]], seat[i]]),
    visitIn: cabins.map((_, i) => [[din[i], vis[i][1]], vis[i]]),
    visitOut: cabins.map((_, i) => [[din[i], vis[i][1]], hall[i]]),
    corridor: (f, t) => (f[0] !== t[0] ? [[t[0], f[1]], t] : [t]),
    toRoom: (f) => [[f[0], topY], [mid, 100]],
    cooler: [[mid - 8, H - 10], [mid + 8, H - 10]],
  };
}

type Walker = { x: number; y: number; dir: 'front' | 'back' | 'left' | 'right'; sit: boolean; ph: number; al: number; at: Where; to: Where; path: Pt[]; title: string;
  /** cabin being visited (visit) or corridor end (cooler) */ tgt: number; nextTgt: number; idle: number; stay: number };

function rr(cx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  cx.beginPath();
  cx.moveTo(x + r, y);
  cx.arcTo(x + w, y, x + w, y + h, r);
  cx.arcTo(x + w, y + h, x, y + h, r);
  cx.arcTo(x, y + h, x, y, r);
  cx.arcTo(x, y, x + w, y, r);
  cx.closePath();
}

export const AgentOffice: React.FC<{ tasks: AgentTask[]; onOpenTeam?: () => void }> = ({ tasks, onOpenTeam }) => {
  const [light] = usePanelLight();
  officeLight = light;
  const boxRef = useRef<HTMLDivElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const tasksRef = useRef(tasks);
  tasksRef.current = tasks;

  useEffect(() => {
    const box = boxRef.current, cv = cvRef.current;
    if (!box || !cv) return;
    const cx = cv.getContext('2d');
    if (!cx) return;
    let L: Layout = narrowLayout();
    let walkers: Walker[] = [];
    let doorOpen = 0;
    let cabDoor = [0, 0, 0, 0];
    let bubble = '', bubT = 0;
    let hud = { i: -1, t: 0 };
    let visible = true, raf = 0, last = 0;
    const rose = new Image();
    rose.src = AGENTS[0].photo;

    const seatAll = () => {
      walkers = TEAM.map((_, i) => ({ x: L.seat[i][0], y: L.seat[i][1], dir: 'back', sit: true, ph: 0, al: 1, at: 'seat', to: 'seat', path: [], title: '', tgt: NAIRA, nextTgt: NAIRA, idle: 160 + i * 220 + Math.random() * 200, stay: 0 }));
    };
    const resize = () => {
      const w = box.clientWidth || 360;
      const next = w >= 620 ? wideLayout() : narrowLayout();
      const changed = next.wide !== L.wide || !walkers.length;
      L = next;
      const scale = w / L.W, dpr = window.devicePixelRatio || 1;
      cv.style.height = `${Math.round(L.H * scale)}px`;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(L.H * scale * dpr);
      cx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
      if (changed) seatAll(); // layout switched: everyone back to their own seat in the new room
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(box);
    const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; });
    io.observe(box);

    const sc = (y: number) => (L.wide ? 0.86 : 0.72) * (0.9 + (y - 100) * 0.0012);

    /** the route from where a walker is now to where it should be */
    const plan = (w: Walker, i: number, to: Where, tgt = NAIRA) => {
      const pts: Pt[] = [];
      let at: Pt;
      if (w.at === 'seat') { pts.push(...L.interior[i]); at = L.hall[i]; }
      else if (w.at === 'visit') { pts.push(...L.visitOut[w.tgt]); at = L.hall[w.tgt]; }
      else if (w.at === 'cooler') { at = [w.x, w.y]; }
      else { at = L.p0; pts.push(at); }
      if (to === 'room') pts.push(...L.toRoom(at));
      else if (to === 'seat') pts.push(...L.corridor(at, L.hall[i]), ...L.seatIn[i]);
      else if (to === 'cooler') pts.push(...L.corridor(at, L.cooler[tgt]));
      else pts.push(...L.corridor(at, L.hall[tgt]), ...L.visitIn[tgt]);
      w.nextTgt = tgt;
      if (w.at === 'room') { w.al = 0; w.x = L.door[0]; w.y = L.door[1]; }
      w.path = pts.map((p) => [p[0], p[1]] as Pt);
      w.to = to; w.sit = false;
    };

    const syncTasks = () => {
      const list = tasksRef.current || [];
      TEAM.forEach((a, i) => {
        const w = walkers[i];
        if (!w || w.path.length) return; // finish the walk first
        const mine = list.find((t) => t.agent === a.id && ['queued', 'working', 'checking'].includes(t.status));
        let want: Where = 'seat';
        if (mine && (mine.status === 'queued' || mine.status === 'working')) want = 'room';
        else if (mine && mine.status === 'checking' && i !== NAIRA) want = 'visit';
        // between tasks: a little walk now and then (water corner / a colleague's cabin), then home
        // 🔒 Dec 10 2026 16:13 (owner: "অযথা হাঁটাহাঁটি না"): NO idle walks — they move only for real work (IDLE_WALKS off)
        if (!mine && IDLE_WALKS) {
          if (w.at === 'seat') {
            if (--w.idle > 0) return;
            w.idle = 600 + Math.random() * 900;
            const busy = new Set(walkers.filter((o) => o !== w && (o.at === 'visit' || o.to === 'visit')).map((o) => o.nextTgt));
            const others = TEAM.map((_, k) => k).filter((k) => k !== i && !busy.has(k) && walkers[k]?.at === 'seat');
            if (others.length && Math.random() < 0.55) {
              const k = others[Math.floor(Math.random() * others.length)];
              bubble = `${a.name} → ${TEAM[k].name}: একটু কথা বলতে যাচ্ছে`; bubT = 160;
              w.stay = 260 + Math.random() * 260; plan(w, i, 'visit', k); return;
            }
            const end = L.cooler.length > 1 ? (w.x < L.W / 2 ? 0 : 1) : 0;
            bubble = `${a.name}: পানি খেতে যাচ্ছে`; bubT = 140;
            w.stay = 120 + Math.random() * 160; plan(w, i, 'cooler', end); return;
          }
          if ((w.at === 'visit' || w.at === 'cooler') && --w.stay > 0) return;
        }
        if (want === w.at && !(want === 'visit' && w.tgt !== NAIRA)) return;
        if (want === 'room') { bubble = `ROSE → ${a.name}: ${mine?.title || ''}`; w.title = mine?.title || ''; hud = { i, t: 110 }; }
        else if (want === 'visit') bubble = `${a.name} → NAIRA: done, please check`;
        else {
          const t = list.find((x) => x.agent === a.id && x.status === 'done');
          bubble = `${a.name}: done ✓${t?.check_score ? ` · NAIRA ${t.check_score}/10` : ''}`;
        }
        bubT = 220;
        plan(w, i, want, NAIRA);
      });
    };

    const person = (w: Walker, i: number) => {
      const a = TEAM[i], s = sc(w.y), d = w.dir, side = d === 'left' || d === 'right', sw = w.sit ? 0 : Math.sin(w.ph) * 7;
      cx.save(); cx.globalAlpha = w.al; cx.translate(w.x, w.y); cx.scale(s, s);
      if (!w.sit) {
        cx.fillStyle = 'rgba(0,0,0,.25)'; cx.beginPath(); cx.ellipse(0, 2, 13, 4, 0, 0, 7); cx.fill();
        if (side) {
          [1, -1].forEach((m) => { cx.save(); cx.rotate(m * sw * 0.035); cx.fillStyle = '#2C2C2A'; cx.fillRect(-3, -22, 6, 21); cx.fillStyle = '#F1EFE8'; cx.fillRect(d === 'right' ? -3 : -5, -2, 8, 3); cx.restore(); });
        } else {
          const l = Math.max(0, sw) * 0.5, r = Math.max(0, -sw) * 0.5;
          cx.fillStyle = '#2C2C2A'; cx.fillRect(-8, -22 + l, 6, 21 - l); cx.fillRect(2, -22 + r, 6, 21 - r);
          cx.fillStyle = '#F1EFE8'; cx.fillRect(-9, -2, 8, 3); cx.fillRect(1, -2, 8, 3);
        }
      }
      const by = w.sit ? -12 : -22;
      cx.fillStyle = a.color; rr(cx, -11, by - 27, 22, 29, 8); cx.fill();
      if (d === 'front') { cx.fillStyle = 'rgba(255,255,255,.35)'; cx.fillRect(-2, by - 25, 4, 10); }
      cx.fillStyle = a.color;
      if (side) { cx.save(); cx.translate(0, by - 23); cx.rotate(-sw * 0.06); cx.fillRect(-3, 0, 6, 20); cx.fillStyle = SKIN; cx.fillRect(-3, 19, 6, 4); cx.restore(); }
      else if (!w.sit) { cx.fillRect(-15, by - 23 + sw * 0.3, 5, 18); cx.fillRect(10, by - 23 - sw * 0.3, 5, 18); cx.fillStyle = SKIN; cx.fillRect(-15, by - 6 + sw * 0.3, 5, 4); cx.fillRect(10, by - 6 - sw * 0.3, 5, 4); }
      else { cx.fillRect(-15, by - 23, 5, 14); cx.fillRect(10, by - 23, 5, 14); }
      const hy = by - 39;
      cx.fillStyle = SKIN; cx.beginPath(); cx.arc(0, hy, 11, 0, 7); cx.fill();
      cx.fillStyle = HAIR[i];
      if (d === 'back') { cx.beginPath(); cx.arc(0, hy, 11.6, 0, 7); cx.fill(); cx.fillRect(-11, hy, 22, 9); }
      else {
        cx.beginPath(); cx.arc(0, hy - 3, 11.6, Math.PI, 0); cx.fill();
        if (d === 'front') {
          cx.fillStyle = '#2C2C2A'; cx.fillRect(-5, hy - 1, 2.5, 3.5); cx.fillRect(3, hy - 1, 2.5, 3.5);
          cx.fillStyle = '#ED93B1'; cx.fillRect(-8, hy + 3, 3, 2); cx.fillRect(5, hy + 3, 3, 2);
          cx.fillStyle = '#993556'; cx.fillRect(-3, hy + 5, 6, 1.6);
        } else {
          const k = d === 'right' ? 1 : -1;
          cx.fillStyle = '#2C2C2A'; cx.fillRect(k * 5 - 1, hy - 1, 2.5, 3.5);
          cx.fillStyle = HAIR[i]; cx.fillRect(k > 0 ? -11.6 : 4.6, hy - 8, 7, 14);
        }
      }
      cx.restore();
    };

    /** the agent's own chair: seen from behind, its back is in front of her */
    const ownChair = (i: number) => {
      const [x, y] = L.seat[i], s = sc(y);
      cx.save(); cx.translate(x, y); cx.scale(s, s);
      cx.fillStyle = '#2C2C2A'; cx.fillRect(-2, 2, 4, 8); cx.fillRect(-12, 9, 24, 3);
      cx.fillStyle = '#444441'; rr(cx, -16, -22, 32, 22, 7); cx.fill();
      cx.fillStyle = TEAM[i].color; cx.globalAlpha = 0.55; rr(cx, -12, -18, 24, 4, 2); cx.fill(); cx.globalAlpha = 1;
      cx.restore();
    };

    /** the visitor chair across the desk, facing the agent */
    const visitorChair = (i: number) => {
      const [x, y] = L.vis[i], s = sc(y);
      cx.save(); cx.translate(x, y); cx.scale(s, s);
      cx.fillStyle = '#5F5E5A'; rr(cx, -14, -52, 28, 34, 7); cx.fill();
      cx.fillStyle = '#888780'; rr(cx, -15, -18, 30, 8, 3); cx.fill();
      cx.fillStyle = '#444441'; cx.fillRect(-12, -10, 3, 10); cx.fillRect(9, -10, 3, 10);
      cx.restore();
    };

    /** desk between the visitor chair and the agent: the monitor faces the agent, so we see its screen */
    const desk = (i: number) => {
      const a = TEAM[i], x = L.seat[i][0], y = L.desk[i], s = sc(y), w = walkers[i];
      const on = !!w && w.at === 'seat' && !w.path.length;
      cx.save(); cx.translate(x, y); cx.scale(s, s);
      cx.fillStyle = '#B4B2A9'; cx.fillRect(-52, 0, 104, 6);
      cx.fillStyle = '#D3D1C7'; cx.beginPath(); cx.moveTo(-48, -14); cx.lineTo(48, -14); cx.lineTo(52, 0); cx.lineTo(-52, 0); cx.closePath(); cx.fill();
      cx.fillStyle = '#888780'; cx.fillRect(-48, 6, 5, 20); cx.fillRect(43, 6, 5, 20);
      cx.fillStyle = '#2C2C2A'; cx.fillRect(-3, -20, 6, 8); cx.fillRect(-11, -14, 22, 3);
      cx.fillStyle = '#1f1f1f'; rr(cx, -26, -46, 52, 30, 3); cx.fill();
      cx.fillStyle = on ? OP().screen : OP().inner; cx.fillRect(-23, -43, 46, 24);
      if (on) {
        cx.fillStyle = a.color; cx.fillRect(-19, -39, 18, 3); cx.globalAlpha = 0.6; cx.fillRect(-19, -33, 30, 2); cx.fillRect(-19, -28, 24, 2); cx.fillRect(-19, -23, 14, 2); cx.globalAlpha = 1;
      }
      cx.fillStyle = '#444441'; rr(cx, -16, -7, 32, 5, 1); cx.fill();
      cx.fillStyle = '#F1EFE8'; cx.fillRect(30, -11, 8, 8); cx.fillStyle = a.color; cx.fillRect(30, -9, 8, 2);
      cx.fillStyle = '#639922'; cx.beginPath(); cx.arc(-38, -16, 7, 0, 7); cx.arc(-33, -20, 5, 0, 7); cx.fill();
      cx.fillStyle = '#854F0B'; cx.fillRect(-41, -11, 8, 6);
      cx.save(); cx.rotate(-0.12); cx.fillStyle = '#F1EFE8'; cx.fillRect(18, -8, 10, 6); cx.restore();
      cx.restore();
    };

    const cabinBase = (i: number) => {
      const c = L.cabins[i], a = TEAM[i], dd = cabDoor[i];
      cx.fillStyle = a.color; cx.globalAlpha = 0.07; cx.fillRect(c.x, c.y, c.w, c.h); cx.globalAlpha = 1;
      cx.fillStyle = a.color; cx.globalAlpha = 0.12; rr(cx, c.x + 16, L.vis[i][1] - 12, c.w - 32, L.seat[i][1] - L.vis[i][1] + 10, 10); cx.fill(); cx.globalAlpha = 1;
      cx.fillStyle = OP().tagBg; cx.fillRect(c.x, c.y, c.w, 22); cx.fillStyle = OP().frame; cx.fillRect(c.x, c.y + 20, c.w, 3);
      const nx = L.wide ? (c.left ? c.x + 8 : c.x + c.w - 62) : c.left ? c.x + 8 : c.x + c.w - 62;
      cx.fillStyle = a.color; rr(cx, nx, c.y + 5, 54, 12, 3); cx.fill();
      cx.fillStyle = '#0b0b18'; cx.font = '800 9px sans-serif'; cx.textAlign = 'center'; cx.fillText(a.name, nx + 27, c.y + 14);
      // 🔒 Dec 11 2026 (owner): Bangla name small beside the name tag
      cx.fillStyle = OP().tagInk; cx.font = '700 9px sans-serif'; cx.textAlign = c.left ? 'left' : 'right'; cx.fillText(a.nameBn, c.left ? nx + 58 : nx - 4, c.y + 14);
      cx.strokeStyle = OP().glassLine; cx.lineWidth = 2;
      if (L.wide) {
        const dx = L.doorPt[i][0];
        cx.fillStyle = OP().inner; cx.fillRect(dx - 16, c.y, 32, 22);
        cx.fillStyle = OP().part; cx.fillRect(dx - 16, c.y, 32 * (1 - dd * 0.85), 22);
        cx.beginPath(); cx.moveTo(c.x, c.y); cx.lineTo(c.x, c.y + c.h); cx.moveTo(c.x + c.w, c.y); cx.lineTo(c.x + c.w, c.y + c.h); cx.stroke();
      } else {
        const wx = c.left ? c.x + c.w : c.x, dt = c.y + 30, db = c.y + 66;
        cx.beginPath(); cx.moveTo(wx, c.y); cx.lineTo(wx, dt); cx.moveTo(wx, db); cx.lineTo(wx, c.y + c.h); cx.stroke();
        cx.fillStyle = OP().glass; cx.fillRect(wx - (c.left ? 4 : 0), c.y, 4, c.h);
        const o = dd * 32; cx.fillStyle = OP().part; cx.fillRect(wx - (c.left ? 4 : 0), dt + o, 4, db - dt - o);
        cx.beginPath(); cx.moveTo(c.left ? c.x : c.x + c.w, c.y); cx.lineTo(c.left ? c.x : c.x + c.w, c.y + c.h); cx.stroke();
      }
    };

    const glassFront = (i: number) => {
      const c = L.cabins[i], y = c.y + c.h;
      cx.fillStyle = OP().glass; cx.strokeStyle = OP().glassLine; cx.lineWidth = 1.5;
      cx.fillRect(c.x, y - 12, c.w, 12); cx.strokeRect(c.x, y - 12, c.w, 12);
    };

    const room = () => {
      const W = L.W, H = L.H, mid = L.door[0];
      cx.fillStyle = OP().floor; cx.fillRect(0, 0, W, H);
      cx.strokeStyle = OP().grid; cx.lineWidth = 1;
      for (let y = L.wallH + 12; y < H; y += 20) { cx.beginPath(); cx.moveTo(0, y); cx.lineTo(W, y); cx.stroke(); }
      cx.fillStyle = OP().strip; cx.fillRect(0, L.wallH, W, L.wide ? 38 : 32);
      if (L.wide) cx.fillRect(mid - 25, L.wallH, 50, H); else cx.fillRect(mid - 20, L.wallH, 40, H);
      cx.fillStyle = OP().wall; cx.fillRect(0, 0, W, L.wallH); cx.fillStyle = OP().frame; cx.fillRect(0, L.wallH - 4, W, 4);
      cx.fillStyle = OP().frame; cx.fillRect(mid - 34, 28, 68, 84); cx.fillStyle = OP().inner; cx.fillRect(mid - 28, 34, 56, 78);
      cx.save(); cx.translate(mid - 28, 34); cx.transform(1 - doorOpen * 0.78, doorOpen * 0.14, 0, 1, 0, 0);
      cx.fillStyle = OP().part; cx.fillRect(0, 0, 56, 78); cx.fillStyle = OP().ink; cx.fillRect(44, 40, 5, 5); cx.restore();
      cx.fillStyle = OP().ink; cx.font = '800 11px sans-serif'; cx.textAlign = 'center'; cx.fillText('TASK ROOM', mid, 21);
      const sw = L.wide ? 170 : 112, sx = L.wide ? mid - 80 - sw : 14;
      cx.fillStyle = OP().frame; cx.fillRect(sx, 24, sw, 64); cx.fillStyle = OP().inner; cx.fillRect(sx + 5, 29, sw - 10, 54);
      const today = new Date().toDateString();
      const doneToday = (tasksRef.current || []).filter((t) => t.status === 'done' && new Date(t.updated_at || t.created_at).toDateString() === today).length;
      cx.textAlign = 'left'; cx.fillStyle = OP().ink; cx.font = '700 11px sans-serif'; cx.fillText('Tasks today', sx + 11, 44);
      cx.font = '800 18px sans-serif'; cx.fillStyle = OP().ink; cx.fillText(String(doneToday), sx + 11, 70);
      TEAM.forEach((a, i) => { const w = walkers[i]; cx.fillStyle = w && w.at === 'seat' && !w.path.length ? a.color : '#5F5E5A'; cx.beginPath(); cx.arc(sx + 58 + i * 13, 64, 4.5, 0, 7); cx.fill(); });
      const rx = L.wide ? mid + 80 : 234;
      cx.fillStyle = OP().frame; cx.fillRect(rx, 24, sw, 64); cx.fillStyle = OP().inner; cx.fillRect(rx + 5, 29, sw - 10, 54);
      const pcx = rx + sw / 2;
      cx.save(); cx.beginPath(); cx.arc(pcx, 50, 13, 0, 7); cx.closePath(); cx.clip();
      if (rose.complete && rose.naturalWidth) cx.drawImage(rose, pcx - 13, 37, 26, 26); else { cx.fillStyle = AGENTS[0].color; cx.fillRect(pcx - 13, 37, 26, 26); }
      cx.restore(); cx.strokeStyle = AGENTS[0].color; cx.lineWidth = 2; cx.beginPath(); cx.arc(pcx, 50, 13, 0, 7); cx.stroke();
      cx.fillStyle = OP().ink; cx.textAlign = 'center'; cx.font = '800 11px sans-serif'; cx.fillText('ROSE', pcx, 78);
      cx.fillStyle = '#639922'; cx.beginPath(); cx.arc(mid - 44, 100, 8, 0, 7); cx.arc(mid + 44, 100, 8, 0, 7); cx.fill();
      // v3: ceiling lights along the wall, a picture, and the WATER CORNER at each corridor end
      for (let lx = 40; lx < W; lx += L.wide ? 120 : 90) { cx.fillStyle = 'rgba(255,233,168,.9)'; cx.fillRect(lx - 8, 4, 16, 3); cx.fillStyle = 'rgba(255,233,168,.07)'; cx.beginPath(); cx.moveTo(lx - 8, 7); cx.lineTo(lx + 8, 7); cx.lineTo(lx + 26, 34); cx.lineTo(lx - 26, 34); cx.closePath(); cx.fill(); }
      if (L.wide) { cx.fillStyle = OP().frame; cx.fillRect(16, 30, 54, 40); cx.fillStyle = '#0f766e'; cx.fillRect(20, 34, 46, 32); cx.fillStyle = '#fbbf24'; cx.beginPath(); cx.arc(52, 42, 5, 0, 7); cx.fill(); cx.fillStyle = '#134e4a'; cx.beginPath(); cx.moveTo(20, 66); cx.lineTo(36, 48); cx.lineTo(50, 66); cx.closePath(); cx.fill(); }
      L.cooler.forEach(([qx, qy], k) => {
        const ox = L.wide ? (k === 0 ? qx - 14 : qx + 14) : qx + (k === 0 ? -26 : 26), oy = L.wide ? qy - 18 : qy - 14;
        cx.fillStyle = '#cbd5e1'; rr(cx, ox - 6, oy - 4, 12, 20, 3); cx.fill();
        cx.fillStyle = '#7dd3fc'; rr(cx, ox - 5, oy - 16, 10, 13, 4); cx.fill();
        cx.fillStyle = '#16a34a'; cx.beginPath(); cx.arc(ox + (k === 0 ? 12 : -12), oy + 2, 6, 0, 7); cx.arc(ox + (k === 0 ? 14 : -14), oy - 5, 4, 0, 7); cx.fill();
        cx.fillStyle = '#854F0B'; cx.fillRect(ox + (k === 0 ? 8 : -16), oy + 7, 8, 7);
      });
    };

    const drawBubble = () => {
      if (bubT <= 0) return;
      cx.globalAlpha = Math.min(1, bubT / 30);
      cx.font = '700 11px sans-serif';
      let t = bubble; while (cx.measureText(t).width > L.W - 40 && t.length > 4) t = t.slice(0, -2);
      if (t !== bubble) t += '…';
      cx.fillStyle = OP().ink; rr(cx, 10, L.wallH + 5, L.W - 20, 22, 6); cx.fill();
      cx.fillStyle = OP().wall; cx.textAlign = 'center'; cx.fillText(t, L.W / 2, L.wallH + 20);
      cx.globalAlpha = 1;
    };

    const step = (w: Walker) => {
      if (!w.path.length) return;
      if (w.al < 1 && !(w.to === 'room' && w.path.length === 1)) w.al = Math.min(1, w.al + 0.05);
      const [tx, ty] = w.path[0], dx = tx - w.x, dy = ty - w.y, dist = Math.hypot(dx, dy), v = 1.2;
      if (dist > 0.01) w.dir = Math.abs(dy) > Math.abs(dx) ? (dy < 0 ? 'back' : 'front') : dx > 0 ? 'right' : 'left';
      w.ph += 0.27;
      if (dist < v) {
        w.x = tx; w.y = ty; w.path.shift();
        if (!w.path.length) {
          w.at = w.to; w.tgt = w.nextTgt;
          if (w.at === 'room') w.al = 0;
          else if (w.at === 'cooler') { w.sit = false; w.dir = L.wide ? (w.tgt === 0 ? 'left' : 'right') : 'front'; w.al = 1; }
          else { w.sit = true; w.dir = w.at === 'visit' ? 'front' : 'back'; w.al = 1; }
        }
      } else { w.x += (dx / dist) * v; w.y += (dy / dist) * v; }
      if (w.to === 'room' && w.path.length === 1 && Math.hypot(L.door[0] - w.x, L.door[1] - w.y) < 16) w.al = Math.max(0, w.al - 0.07);
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden || now - last < 30) return;
      last = now;
      syncTasks();
      walkers.forEach(step);
      const moving = (w: Walker) => w.path.length > 0;
      const near = walkers.some((w) => moving(w) && (w.to === 'room' || w.at === 'room') && Math.hypot(w.x - L.door[0], w.y - L.door[1]) < 34); // v3: only someone going in or out opens it
      doorOpen += ((near ? 1 : 0) - doorOpen) * 0.12;
      cabDoor = cabDoor.map((v, i) => {
        const p = L.doorPt[i];
        const n = walkers.some((w) => moving(w) && Math.hypot(w.x - p[0], w.y - p[1]) < 30);
        return v + ((n ? 1 : 0) - v) * 0.15;
      });
      if (bubT > 0) bubT--;
      room();
      L.cabins.forEach((_, i) => cabinBase(i));
      drawBubble(); // under the people, so a walker is never hidden by it
      const items: Array<{ y: number; f: () => void }> = [];
      walkers.forEach((w, i) => {
        items.push({ y: L.vis[i][1] - 3, f: () => visitorChair(i) });
        items.push({ y: L.desk[i], f: () => desk(i) });
        items.push({ y: L.seat[i][1] + 2, f: () => ownChair(i) });
        if (!(w.at === 'room' && !w.path.length)) items.push({ y: w.y + 0.5, f: () => person(w, i) });
        items.push({ y: L.cabins[i].y + L.cabins[i].h + 1, f: () => glassFront(i) });
      });
      // a seated agent is drawn before her own chair back (seen from behind)
      items.sort((p, q) => p.y - q.y).forEach((o) => o.f());
      // v3: ROSE gave a job → the agent's big orb in her colour over the office for a moment
      if (hud.t > 0 && hud.i >= 0) {
        hud.t--;
        const a = TEAM[hud.i], k = Math.min(1, hud.t / 25, (110 - hud.t) / 12), cxm = L.W / 2, cym = L.H / 2, r = 48 + (110 - hud.t) * 0.12;
        cx.save(); cx.globalAlpha = 0.75 * k; cx.fillStyle = OP().overlay; cx.fillRect(0, 0, L.W, L.H);
        cx.globalAlpha = k;
        const g = cx.createRadialGradient(cxm, cym - 10, 4, cxm, cym - 10, r);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, a.color); g.addColorStop(1, 'rgba(0,0,0,0)');
        cx.fillStyle = g; cx.beginPath(); cx.arc(cxm, cym - 10, r, 0, 7); cx.fill();
        cx.strokeStyle = a.color; cx.lineWidth = 2; cx.setLineDash([6, 6]); cx.lineDashOffset = hud.t; cx.beginPath(); cx.arc(cxm, cym - 10, r + 10, 0, 7); cx.stroke(); cx.setLineDash([]);
        cx.fillStyle = OP().ink; cx.font = '800 22px sans-serif'; cx.textAlign = 'center'; cx.fillText(a.name, cxm, cym + r + 18);
        cx.fillStyle = a.color; cx.font = '700 11px sans-serif'; cx.fillText('✓ READY · ' + (walkers[hud.i]?.title || a.role).slice(0, 40), cxm, cym + r + 36);
        cx.restore();
      }
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, []);

  return (
    <div ref={boxRef} className="relative w-full overflow-hidden border" style={{ borderColor: OP().line, background: OP().floor }}>
      <canvas ref={cvRef} className="block w-full cursor-pointer" onClick={onOpenTeam} aria-label="ROSE team office: MIRA, ARIN, ZAYAN and NAIRA at their desks" />
    </div>
  );
};

export default AgentOffice;
