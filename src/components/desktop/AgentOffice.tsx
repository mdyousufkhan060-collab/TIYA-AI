/**
 * LOCKED (owner OK, Dec 10 2026 · "glass cabins" mockup): the team office on the PC dashboard.
 * Replaces the old banner + 4 numbers + Analytics. MIRA, ARIN, ZAYAN and NAIRA each sit in their own
 * glass cabin. When ROSE gives one of them a task (agent_tasks status queued/working/checking), that
 * agent stands up, walks out of the cabin door, along the corridor and into the TASK ROOM, always
 * facing the way they walk (never walking backwards). When the task is finished they come back the
 * same way, facing forward, and sit down again.
 * Small window → 2×2 cabins; big window → 4 cabins in one row. It switches by itself (ResizeObserver).
 * Own file: nothing else depends on it. Change only when the owner asks.
 */
import React, { useEffect, useRef } from 'react';
import { AGENTS, type AgentTask } from '../../lib/agents';

type Pt = [number, number];
type Cabin = { x: number; y: number; w: number; h: number; door: 'side' | 'back'; left: boolean };
type Layout = { W: number; H: number; wallH: number; door: Pt; cabins: Cabin[]; out: Pt[][]; seat: Pt[] };

const BUSY = new Set(['queued', 'working', 'checking']);
const TEAM = AGENTS.filter((a) => a.id !== 'rose');
const HAIR = ['#4B1528', '#2C2C2A', '#2C2C2A', '#412402'];
const SKIN = '#F0C8A8';

/** big window: 4 cabins in a row, doors in the back wall, corridor along the top */
function wideLayout(): Layout {
  const W = 760, H = 336, wallH = 112, cy = 154, ch = 174, mid = W / 2, walkY = 133;
  const xs = [10, 182.5, 405, 577.5], cw = 172.5;
  const cabins: Cabin[] = xs.map((x, i) => ({ x, y: cy, w: cw, h: ch, door: 'back', left: i < 2 }));
  const seat: Pt[] = cabins.map((c) => [c.x + c.w / 2, c.y + 84]);
  const out = cabins.map((c, i) => {
    const dx = c.x + c.w / 2 + (c.left ? 52 : -52);
    return [[dx, seat[i][1]], [dx, walkY], [mid + (c.left ? -9 : 9), walkY], [mid, 100]] as Pt[];
  });
  return { W, H, wallH, door: [mid, 100], cabins, out, seat };
}

/** small window: 2×2 cabins, doors on the corridor side, corridor down the middle */
function narrowLayout(): Layout {
  const W = 360, H = 424, wallH = 112, mid = 180, topY = 128;
  const cabins: Cabin[] = [
    { x: 8, y: 144, w: 150, h: 128, door: 'side', left: true },
    { x: 202, y: 144, w: 150, h: 128, door: 'side', left: false },
    { x: 8, y: 286, w: 150, h: 128, door: 'side', left: true },
    { x: 202, y: 286, w: 150, h: 128, door: 'side', left: false },
  ];
  const seat: Pt[] = cabins.map((c) => [c.x + c.w / 2, c.y + 62]);
  const out = cabins.map((c, i) => {
    const dy = c.y + c.h - 30, lane = mid + (c.left ? -8 : 8);
    return [[seat[i][0], dy], [c.left ? 150 : 210, dy], [lane, dy], [lane, topY], [mid, 100]] as Pt[];
  });
  return { W, H, wallH, door: [mid, 100], cabins, out, seat };
}

type Walker = {
  x: number; y: number; dir: 'front' | 'back' | 'left' | 'right'; sit: boolean; ph: number; al: number;
  state: 'idle' | 'out' | 'room' | 'back'; path: Pt[]; title: string;
};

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
    let scale = 1;
    let walkers: Walker[] = [];
    let doorOpen = 0;
    let cabDoor = [0, 0, 0, 0];
    let bubble = '', bubT = 0;
    let visible = true, raf = 0, last = 0;
    const rose = new Image();
    rose.src = AGENTS[0].photo;

    const seatAll = () => {
      walkers = TEAM.map((_, i) => ({ x: L.seat[i][0], y: L.seat[i][1], dir: 'front', sit: true, ph: 0, al: 1, state: 'idle', path: [], title: '' }));
    };
    const resize = () => {
      const w = box.clientWidth || 360;
      const next = w >= 620 ? wideLayout() : narrowLayout();
      const changed = next.W !== L.W || !walkers.length;
      L = next;
      scale = w / L.W;
      const dpr = window.devicePixelRatio || 1;
      cv.style.height = `${Math.round(L.H * scale)}px`;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(L.H * scale * dpr);
      cx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
      if (changed) seatAll(); // layout switched: everyone back to their seat in the new room
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(box);
    const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; });
    io.observe(box);

    const sc = (y: number) => 0.72 + (y - 100) * (L.W > 400 ? 0.0012 : 0.0016);

    const syncTasks = () => {
      const list = tasksRef.current || [];
      TEAM.forEach((a, i) => {
        const w = walkers[i];
        if (!w) return;
        const busy = list.find((t) => t.agent === a.id && BUSY.has(t.status));
        if (busy && w.state === 'idle') {
          w.state = 'out'; w.sit = false; w.title = busy.title; w.path = L.out[i].map((p) => [p[0], p[1]] as Pt);
          bubble = `ROSE → ${a.name}: ${busy.title}`; bubT = 220;
        } else if (!busy && w.state === 'room') {
          w.state = 'back'; w.al = 0;
          w.path = [...L.out[i].slice(0, -1)].reverse().map((p) => [p[0], p[1]] as Pt);
          w.path.push([L.seat[i][0], L.seat[i][1]]);
          const done = list.find((t) => t.agent === a.id && t.status === 'done');
          bubble = `${a.name}: ${done && done.status === 'done' ? 'done ✓ ' + (w.title || done.title) : 'back at the desk'}`; bubT = 220;
        }
      });
    };

    const person = (w: Walker, i: number) => {
      const a = TEAM[i], s = sc(w.y), d = w.dir, side = d === 'left' || d === 'right', sw = w.sit ? 0 : Math.sin(w.ph) * 7;
      cx.save(); cx.globalAlpha = w.al; cx.translate(w.x, w.y); cx.scale(s, s);
      cx.fillStyle = 'rgba(0,0,0,.25)'; cx.beginPath(); cx.ellipse(0, 2, 13, 4, 0, 0, 7); cx.fill();
      if (!w.sit) {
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

    const chair = (i: number) => {
      const [x, y] = L.seat[i], s = sc(y);
      cx.save(); cx.translate(x, y); cx.scale(s, s);
      cx.fillStyle = '#444441'; rr(cx, -15, -58, 30, 40, 8); cx.fill();
      cx.fillStyle = '#5F5E5A'; cx.fillRect(-14, -14, 28, 6); cx.restore();
    };

    const desk = (i: number) => {
      const a = TEAM[i], x = L.seat[i][0], y = L.seat[i][1] + 20, s = sc(y), idle = walkers[i]?.state === 'idle';
      cx.save(); cx.translate(x, y); cx.scale(s, s);
      cx.fillStyle = '#D3D1C7'; cx.fillRect(-44, -6, 88, 8); cx.fillStyle = '#B4B2A9'; cx.fillRect(-44, 2, 88, 4);
      cx.fillStyle = '#888780'; cx.fillRect(-40, 6, 5, 22); cx.fillRect(35, 6, 5, 22);
      cx.fillStyle = '#2C2C2A'; rr(cx, -22, -38, 44, 28, 3); cx.fill();
      cx.fillStyle = '#444441'; cx.fillRect(-3, -10, 6, 5); cx.fillRect(-10, -7, 20, 2);
      cx.fillStyle = idle ? a.color : '#5F5E5A'; cx.beginPath(); cx.arc(0, -24, 4, 0, 7); cx.fill();
      cx.fillStyle = '#F1EFE8'; cx.fillRect(26, -14, 9, 8);
      cx.fillStyle = '#639922'; cx.beginPath(); cx.arc(-34, -14, 6, 0, 7); cx.fill();
      cx.fillStyle = '#854F0B'; cx.fillRect(-37, -10, 6, 4);
      cx.restore();
    };

    const cabinBase = (i: number) => {
      const c = L.cabins[i], a = TEAM[i];
      cx.fillStyle = a.color; cx.globalAlpha = 0.08; cx.fillRect(c.x, c.y, c.w, c.h); cx.globalAlpha = 1;
      cx.fillStyle = '#132a66'; cx.fillRect(c.x, c.y, c.w, 22); cx.fillStyle = '#1e3a8a'; cx.fillRect(c.x, c.y + 20, c.w, 3);
      cx.fillStyle = '#0A1640'; cx.fillRect(c.x + 10, c.y + 4, 30, 13); cx.fillStyle = a.color; cx.fillRect(c.x + 14, c.y + 8, 22, 5);
      cx.strokeStyle = 'rgba(186,230,253,.55)'; cx.lineWidth = 2;
      const dd = cabDoor[i];
      if (c.door === 'back') {
        const dx = c.x + c.w / 2 + (c.left ? 52 : -52);
        cx.fillStyle = '#050b22'; cx.fillRect(dx - 15, c.y, 30, 22);
        cx.fillStyle = '#1e3a8a'; cx.fillRect(dx - 15, c.y, 30 * (1 - dd * 0.8), 22);
        cx.beginPath(); cx.moveTo(c.x, c.y); cx.lineTo(c.x, c.y + c.h); cx.moveTo(c.x + c.w, c.y); cx.lineTo(c.x + c.w, c.y + c.h); cx.stroke();
      } else {
        const dx = c.left ? c.x + c.w : c.x, dt = c.y + c.h - 62;
        cx.beginPath(); cx.moveTo(dx, c.y); cx.lineTo(dx, dt); cx.stroke();
        cx.fillStyle = 'rgba(186,230,253,.16)'; cx.fillRect(dx - (c.left ? 4 : 0), c.y, 4, dt - c.y);
        cx.beginPath(); cx.moveTo(c.left ? c.x : c.x + c.w, c.y); cx.lineTo(c.left ? c.x : c.x + c.w, c.y + c.h); cx.stroke();
        const o = dd * 30; cx.fillStyle = '#1e3a8a'; cx.fillRect(dx - (c.left ? 4 : 0), dt + o, 4, 36 - o);
      }
    };

    const glassFront = (i: number) => {
      const c = L.cabins[i], a = TEAM[i], y = c.y + c.h;
      cx.fillStyle = 'rgba(186,230,253,.13)'; cx.strokeStyle = 'rgba(224,242,254,.7)'; cx.lineWidth = 1.5;
      cx.fillRect(c.x, y - 26, c.w, 26); cx.strokeRect(c.x, y - 26, c.w, 26);
      for (let k = 1; k < 4; k++) { cx.beginPath(); cx.moveTo(c.x + (k * c.w) / 4, y - 26); cx.lineTo(c.x + (k * c.w) / 4, y); cx.stroke(); }
      cx.fillStyle = a.color; rr(cx, c.x + c.w / 2 - 28, y - 20, 56, 14, 4); cx.fill();
      cx.fillStyle = '#0b0b18'; cx.font = '800 11px sans-serif'; cx.textAlign = 'center'; cx.fillText(a.name, c.x + c.w / 2, y - 9);
    };

    const room = () => {
      const W = L.W, H = L.H, mid = L.door[0];
      cx.fillStyle = '#0b1638'; cx.fillRect(0, 0, W, H);
      cx.strokeStyle = 'rgba(148,197,255,.05)'; cx.lineWidth = 1;
      for (let y = L.wallH + 12; y < H; y += 20) { cx.beginPath(); cx.moveTo(0, y); cx.lineTo(W, y); cx.stroke(); }
      cx.fillStyle = '#10204d'; cx.fillRect(0, L.wallH, W, 34);
      if (L.W < 400) cx.fillRect(mid - 20, L.wallH, 40, H);
      else cx.fillRect(mid - 25, L.wallH, 50, H);
      cx.fillStyle = '#0A1640'; cx.fillRect(0, 0, W, L.wallH); cx.fillStyle = '#1e3a8a'; cx.fillRect(0, L.wallH - 4, W, 4);
      // task room door
      cx.fillStyle = '#1e3a8a'; cx.fillRect(mid - 34, 28, 68, 84); cx.fillStyle = '#050b22'; cx.fillRect(mid - 28, 34, 56, 78);
      cx.save(); cx.translate(mid - 28, 34); cx.transform(1 - doorOpen * 0.78, doorOpen * 0.14, 0, 1, 0, 0);
      cx.fillStyle = '#2563eb'; cx.fillRect(0, 0, 56, 78); cx.fillStyle = '#bae6fd'; cx.fillRect(44, 40, 5, 5); cx.restore();
      cx.fillStyle = '#bae6fd'; cx.font = '800 11px sans-serif'; cx.textAlign = 'center'; cx.fillText('TASK ROOM', mid, 21);
      // left screen: today's tasks + who is free
      const sw = L.W < 400 ? 112 : 170, sx = L.W < 400 ? 14 : mid - 80 - sw;
      cx.fillStyle = '#1e3a8a'; cx.fillRect(sx, 24, sw, 64); cx.fillStyle = '#050b22'; cx.fillRect(sx + 5, 29, sw - 10, 54);
      const today = new Date().toDateString();
      const doneToday = (tasksRef.current || []).filter((t) => t.status === 'done' && new Date((t as any).updated_at || (t as any).created_at).toDateString() === today).length;
      cx.textAlign = 'left'; cx.fillStyle = '#bae6fd'; cx.font = '700 11px sans-serif'; cx.fillText('Tasks today', sx + 11, 44);
      cx.font = '800 18px sans-serif'; cx.fillStyle = '#fff'; cx.fillText(String(doneToday), sx + 11, 70);
      TEAM.forEach((a, i) => { cx.fillStyle = walkers[i]?.state === 'idle' ? a.color : '#5F5E5A'; cx.beginPath(); cx.arc(sx + 58 + i * 13, 64, 4.5, 0, 7); cx.fill(); });
      // right screen: ROSE
      const rx = L.W < 400 ? 234 : mid + 80;
      cx.fillStyle = '#1e3a8a'; cx.fillRect(rx, 24, sw, 64); cx.fillStyle = '#050b22'; cx.fillRect(rx + 5, 29, sw - 10, 54);
      const pcx = rx + sw / 2;
      cx.save(); cx.beginPath(); cx.arc(pcx, 50, 13, 0, 7); cx.closePath(); cx.clip();
      if (rose.complete && rose.naturalWidth) cx.drawImage(rose, pcx - 13, 37, 26, 26); else { cx.fillStyle = AGENTS[0].color; cx.fillRect(pcx - 13, 37, 26, 26); }
      cx.restore(); cx.strokeStyle = AGENTS[0].color; cx.lineWidth = 2; cx.beginPath(); cx.arc(pcx, 50, 13, 0, 7); cx.stroke();
      cx.fillStyle = '#bae6fd'; cx.textAlign = 'center'; cx.font = '800 11px sans-serif'; cx.fillText('ROSE', pcx, 78);
      cx.fillStyle = '#639922'; cx.beginPath(); cx.arc(mid - 44, 100, 8, 0, 7); cx.arc(mid + 44, 100, 8, 0, 7); cx.fill();
    };

    const drawBubble = () => {
      if (bubT <= 0) return;
      cx.globalAlpha = Math.min(1, bubT / 30);
      cx.font = '700 11px sans-serif';
      let t = bubble; while (cx.measureText(t).width > L.W - 40 && t.length > 4) t = t.slice(0, -2);
      if (t !== bubble) t += '…';
      cx.fillStyle = '#e0f2fe'; rr(cx, 10, L.wallH + 4, L.W - 20, 22, 6); cx.fill();
      cx.fillStyle = '#0A1640'; cx.textAlign = 'center'; cx.fillText(t, L.W / 2, L.wallH + 19);
      cx.globalAlpha = 1;
    };

    const step = (w: Walker, i: number) => {
      if (w.state === 'room') return;
      if (w.state === 'back' && w.al < 1) w.al = Math.min(1, w.al + 0.05);
      if (!w.path.length) return;
      const [tx, ty] = w.path[0], dx = tx - w.x, dy = ty - w.y, dist = Math.hypot(dx, dy), v = 1.2;
      w.dir = Math.abs(dy) > Math.abs(dx) ? (dy < 0 ? 'back' : 'front') : dx > 0 ? 'right' : 'left';
      w.ph += 0.27;
      if (dist < v) {
        w.x = tx; w.y = ty; w.path.shift();
        if (!w.path.length) {
          if (w.state === 'out') { w.state = 'room'; w.al = 0; }
          else { w.state = 'idle'; w.sit = true; w.dir = 'front'; }
        }
      } else { w.x += (dx / dist) * v; w.y += (dy / dist) * v; }
      if (w.state === 'out' && w.path.length === 1 && Math.hypot(L.door[0] - w.x, L.door[1] - w.y) < 16) w.al = Math.max(0, w.al - 0.07);
      void i;
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden || now - last < 30) return;
      last = now;
      syncTasks();
      walkers.forEach(step);
      const near = walkers.some((w) => w.state !== 'idle' && w.state !== 'room' && Math.hypot(w.x - L.door[0], w.y - L.door[1]) < 34);
      doorOpen += ((near ? 1 : 0) - doorOpen) * 0.12;
      cabDoor = cabDoor.map((v, i) => {
        const w = walkers[i], o = L.out[i]?.[1];
        const n = !!w && !!o && w.state !== 'idle' && w.state !== 'room' && Math.hypot(w.x - o[0], w.y - o[1]) < 30;
        return v + ((n ? 1 : 0) - v) * 0.15;
      });
      if (bubT > 0) bubT--;
      room();
      L.cabins.forEach((_, i) => cabinBase(i));
      drawBubble(); // under the people, so a walker is never hidden by it
      const items: Array<{ y: number; f: () => void }> = [];
      walkers.forEach((w, i) => {
        items.push({ y: L.seat[i][1] - 2, f: () => chair(i) });
        items.push({ y: L.seat[i][1] + 20, f: () => desk(i) });
        if (w.state !== 'room') items.push({ y: w.y, f: () => person(w, i) });
        items.push({ y: L.cabins[i].y + L.cabins[i].h + 1, f: () => glassFront(i) });
      });
      items.sort((p, q) => p.y - q.y).forEach((o) => o.f());
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, []);

  return (
    <div ref={boxRef} className="relative w-full overflow-hidden rounded-[14px] border border-sky-400/20 bg-[#0b1638]">
      <canvas ref={cvRef} className="block w-full cursor-pointer" onClick={onOpenTeam} aria-label="ROSE team office: MIRA, ARIN, ZAYAN and NAIRA at their desks" />
    </div>
  );
};

export default AgentOffice;
