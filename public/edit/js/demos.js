import { inState, comboState, textAnim, newState } from './animlib.js';
// MY ROSE BD Editing — moving tile previews: our demo girl shows each transition / animation / effect
// (like CapCut's character), so people see the motion before choosing. Pure CSS, loops, very light.
import { WOMAN_CUT, MAN_CUT } from './models.js'; // Dec 24 2026: owner's two people
const G = WOMAN_CUT;
const P = 2.4; // seconds per loop

const css = `
.dm{position:absolute;inset:0;overflow:hidden;background:linear-gradient(160deg,#ffd6e3,#ff7aa2)}
.dm .L{position:absolute;inset:0;display:flex;align-items:flex-end;justify-content:center}
.dm .L img{height:92%;display:block}
.dm .A{background:linear-gradient(160deg,#ffe1ea,#ff6f98)}
.dm .B{background:linear-gradient(160deg,#d6f4ff,#3aa6ff)}
.dm .ov{position:absolute;inset:0;pointer-events:none}
.dm .fx{position:absolute;font-size:12px;pointer-events:none}
.tiles button .sw.dmw{position:relative;padding:0;overflow:hidden}
@property --dmh{syntax:'<percentage>';inherits:false;initial-value:0%}
/* ---------- transitions: A → B ---------- */
@keyframes t-fade{0%,30%{opacity:0}60%,100%{opacity:1}}
@keyframes t-dip{0%,25%{opacity:0}45%{opacity:1}65%,100%{opacity:0}}
@keyframes t-hide{0%,45%{opacity:0}46%,100%{opacity:1}}
@keyframes t-blurA{0%,25%{filter:blur(0)}50%,100%{filter:blur(6px)}}
@keyframes t-blurB{0%,45%{opacity:0;filter:blur(6px)}75%,100%{opacity:1;filter:blur(0)}}
@keyframes t-sl{0%,30%{transform:translateX(100%)}60%,100%{transform:none}}
@keyframes t-sr{0%,30%{transform:translateX(-100%)}60%,100%{transform:none}}
@keyframes t-su{0%,30%{transform:translateY(100%)}60%,100%{transform:none}}
@keyframes t-sd{0%,30%{transform:translateY(-100%)}60%,100%{transform:none}}
@keyframes t-zoomA{0%,25%{transform:scale(1);opacity:1}55%,100%{transform:scale(1.8);opacity:0}}
@keyframes t-zoomB{0%,35%{transform:scale(1.8);opacity:0}65%,100%{transform:scale(1);opacity:1}}
@keyframes t-zoomoutB{0%,35%{transform:scale(.3);opacity:0}65%,100%{transform:scale(1);opacity:1}}
@keyframes t-spinA{0%,25%{transform:none;opacity:1}55%,100%{transform:rotate(180deg) scale(.3);opacity:0}}
@keyframes t-spinB{0%,35%{transform:rotate(-180deg) scale(.3);opacity:0}65%,100%{transform:none;opacity:1}}
@keyframes t-wipe{0%,30%{clip-path:inset(0 100% 0 0)}60%,100%{clip-path:inset(0 0 0 0)}}
@keyframes t-wipeL{0%,30%{clip-path:inset(0 0 0 100%)}60%,100%{clip-path:inset(0 0 0 0)}}
@keyframes t-wipeU{0%,30%{clip-path:inset(100% 0 0 0)}60%,100%{clip-path:inset(0 0 0 0)}}
@keyframes t-circle{0%,30%{clip-path:circle(0% at 50% 50%)}62%,100%{clip-path:circle(75% at 50% 50%)}}
@keyframes t-diamond{0%,30%{clip-path:polygon(50% 50%,50% 50%,50% 50%,50% 50%)}62%,100%{clip-path:polygon(50% -60%,160% 50%,50% 160%,-60% 50%)}}
@keyframes t-heart{0%,30%{clip-path:polygon(50% 45%,50% 45%,50% 45%,50% 45%,50% 45%,50% 45%,50% 45%,50% 45%)}62%,100%{clip-path:polygon(50% 20%,85% -30%,150% 25%,50% 160%,-50% 25%,15% -30%,50% 20%,50% 20%)}}
@keyframes t-blinds{0%,30%{--dmh:0%}62%,100%{--dmh:20%}}
@keyframes t-glA{0%,30%{transform:none;filter:none}34%{transform:translateX(-8%);filter:hue-rotate(90deg)}38%{transform:translateX(8%)}42%{transform:none}}
@keyframes t-glB{0%,44%{opacity:0}45%{opacity:1;transform:translateX(6%);filter:hue-rotate(-90deg)}50%{transform:translateX(-6%)}55%,100%{transform:none;filter:none;opacity:1}}
@keyframes t-fz{0%,35%{transform:scale(1.5);opacity:0}45%{opacity:1}65%,100%{transform:scale(1);opacity:1}}
/* ---------- in / out / combo ---------- */
@keyframes a-fade{0%,15%{opacity:0}45%,100%{opacity:1}}
@keyframes a-zin{0%,15%{transform:scale(.2);opacity:0}45%,100%{transform:scale(1);opacity:1}}
@keyframes a-zout{0%,15%{transform:scale(1.8);opacity:0}45%,100%{transform:scale(1);opacity:1}}
@keyframes a-sl{0%,15%{transform:translateX(110%)}45%,100%{transform:none}}
@keyframes a-sr{0%,15%{transform:translateX(-110%)}45%,100%{transform:none}}
@keyframes a-su{0%,15%{transform:translateY(110%)}45%,100%{transform:none}}
@keyframes a-sd{0%,15%{transform:translateY(-110%)}45%,100%{transform:none}}
@keyframes a-spin{0%,15%{transform:rotate(-270deg) scale(.2);opacity:0}50%,100%{transform:none;opacity:1}}
@keyframes a-pop{0%,15%{transform:scale(0)}35%{transform:scale(1.18)}45%,100%{transform:scale(1)}}
@keyframes o-fade{0%,45%{opacity:1}80%,100%{opacity:0}}
@keyframes o-zin{0%,45%{transform:none;opacity:1}80%,100%{transform:scale(1.8);opacity:0}}
@keyframes o-zout{0%,45%{transform:none;opacity:1}80%,100%{transform:scale(.2);opacity:0}}
@keyframes o-sl{0%,45%{transform:none}80%,100%{transform:translateX(-110%)}}
@keyframes o-sr{0%,45%{transform:none}80%,100%{transform:translateX(110%)}}
@keyframes o-su{0%,45%{transform:none}80%,100%{transform:translateY(-110%)}}
@keyframes o-sd{0%,45%{transform:none}80%,100%{transform:translateY(110%)}}
@keyframes o-spin{0%,45%{transform:none;opacity:1}80%,100%{transform:rotate(270deg) scale(.2);opacity:0}}
@keyframes o-pop{0%,45%{transform:scale(1)}55%{transform:scale(1.18)}75%,100%{transform:scale(0)}}
@keyframes c-rock{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg)}}
@keyframes c-bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-14%)}}
@keyframes c-breathe{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}
@keyframes c-swing{0%,100%{transform:rotate(-14deg)}50%{transform:rotate(14deg)}}
@keyframes c-float{0%,100%{transform:translate(0,0)}25%{transform:translate(5%,-6%)}75%{transform:translate(-5%,-3%)}}
@keyframes c-wobble{0%,100%{transform:skewX(0)}25%{transform:skewX(9deg)}75%{transform:skewX(-9deg)}}
@keyframes a-type{0%,10%{clip-path:inset(0 100% 0 0)}60%,100%{clip-path:inset(0 0 0 0)}}
/* ---------- effects ---------- */
@keyframes e-slowzoom{0%{transform:scale(1)}100%{transform:scale(1.3)}}
@keyframes e-zoomout{0%{transform:scale(1.3)}100%{transform:scale(1)}}
@keyframes e-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
@keyframes e-beat{0%,40%,100%{transform:scale(1)}10%,50%{transform:scale(1.14)}}
@keyframes e-shake{0%,100%{transform:translate(0)}20%{transform:translate(-4%,2%)}40%{transform:translate(4%,-2%)}60%{transform:translate(-3%,-3%)}80%{transform:translate(3%,3%)}}
@keyframes e-flash{0%,30%,100%{opacity:0}10%{opacity:.95}40%{opacity:.8}}
@keyframes e-glow{0%,100%{filter:drop-shadow(0 0 2px #ff3d7f)}50%{filter:drop-shadow(0 0 10px #ff3d7f) brightness(1.15)}}
@keyframes e-neon{0%,100%{filter:saturate(1.8) drop-shadow(0 0 4px #22d3ee)}50%{filter:saturate(2) drop-shadow(0 0 10px #a855f7)}}
@keyframes e-twinkle{0%,100%{opacity:0;transform:scale(.4)}50%{opacity:1;transform:scale(1.2)}}
@keyframes e-fall{0%{transform:translateY(-20%)}100%{transform:translateY(520%)}}
@keyframes e-rise{0%{transform:translateY(520%);opacity:1}100%{transform:translateY(-30%);opacity:0}}
@keyframes e-glitch{0%,100%{transform:none;filter:none}20%{transform:translateX(-6%);filter:hue-rotate(90deg)}24%{transform:translateX(5%)}28%{transform:none;filter:none}70%{transform:translateX(4%);filter:hue-rotate(-60deg)}74%{transform:none;filter:none}}
@keyframes e-rgb{0%,100%{filter:drop-shadow(3px 0 0 rgba(255,0,60,.8)) drop-shadow(-3px 0 0 rgba(0,200,255,.8))}50%{filter:drop-shadow(6px 0 0 rgba(255,0,60,.8)) drop-shadow(-6px 0 0 rgba(0,200,255,.8))}}
@keyframes e-flicker{0%,100%{opacity:1}45%{opacity:.75}50%{opacity:1}80%{opacity:.85}}
@keyframes e-bw{0%,49%{filter:none}50%,100%{filter:grayscale(1) contrast(1.2)}}
@keyframes e-blurin{0%{filter:blur(8px)}60%,100%{filter:blur(0)}}
@keyframes e-dream{0%,100%{filter:blur(1.5px) brightness(1.1) saturate(1.2)}50%{filter:blur(3px) brightness(1.25) saturate(1.3)}}
`;
let injected = false;
function inject() { if (injected) return; injected = true; const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); }
const girl = `<img src="${G}" alt="">`, man = `<img src="${MAN_CUT}" alt="">`;
const anim = (name, dur = P, extra = '') => `animation:${name} ${dur}s ease-in-out infinite ${extra}`;

const TR = {
  fade: ['', anim('t-fade')], black: ['dip:#000', anim('t-hide')], white: ['dip:#fff', anim('t-hide')], blur: [anim('t-blurA'), anim('t-blurB')],
  slideL: ['', anim('t-sl')], slideR: ['', anim('t-sr')], slideU: ['', anim('t-su')], slideD: ['', anim('t-sd')],
  zoom: [anim('t-zoomA'), anim('t-zoomB')], zoomout: [anim('t-zoomA'), anim('t-zoomoutB')], spin: [anim('t-spinA'), anim('t-spinB')],
  wipe: ['', anim('t-wipe')], wipeL: ['', anim('t-wipeL')], wipeU: ['', anim('t-wipeU')], circle: ['', anim('t-circle')], diamond: ['', anim('t-diamond')], heart: ['', anim('t-heart')],
  blinds: ['', anim('t-blinds') + ';mask:repeating-linear-gradient(#000 0 var(--dmh),transparent var(--dmh) 20%);-webkit-mask:repeating-linear-gradient(#000 0 var(--dmh),transparent var(--dmh) 20%)'],
  glitch: [anim('t-glA'), anim('t-glB')], flashzoom: ['dip:#fff', anim('t-fz')],
};
export function transitionDemo(k) {
  inject(); const d = TR[k]; if (!d) return '';
  let a = d[0], ov = '';
  if (a.startsWith('dip:')) { ov = `<div class="ov" style="background:${a.slice(4)};${anim('t-dip')}"></div>`; a = ''; }
  return `<div class="dm"><div class="L A" style="${a}">${girl}</div><div class="L B" style="${d[1]}">${man}</div>${ov}</div>`;
}
const INA = { fade: 'a-fade', zoomin: 'a-zin', zoomout: 'a-zout', slideL: 'a-sl', slideR: 'a-sr', slideU: 'a-su', slideD: 'a-sd', spin: 'a-spin', pop: 'a-pop', type: 'a-type' };
const OUTA = { fade: 'o-fade', zoomin: 'o-zin', zoomout: 'o-zout', slideL: 'o-sl', slideR: 'o-sr', slideU: 'o-su', slideD: 'o-sd', spin: 'o-spin', pop: 'o-pop' };
// kind: 'in' | 'out' | 'combo'; text = show a word instead of the girl (text animations)
export function animDemo(k, kind, text) {
  inject();
  const name = kind === 'combo' ? 'c-' + k : (kind === 'out' ? OUTA : INA)[k];
  if (!name) return '';
  const body = text ? `<span style="font-weight:800;font-size:15px;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.4);margin-bottom:38%">Hello</span>` : girl;
  const dur = kind === 'combo' ? 1.4 : P;
  return `<div class="dm"><div class="L A" style="background:none;transform-origin:50% 80%;${anim(name, dur)}">${body}</div></div>`;
}
const fxDots = (ch, n, how) => Array.from({ length: n }, (_, i) => `<span class="fx" style="left:${8 + i * (84 / n)}%;top:${how === 'fall' ? -10 : 0}%;${anim('e-' + how, 1.6 + (i % 3) * 0.4, (-i * 0.35) + 's')}">${ch}</span>`).join('');
const EF = {
  slowzoom: ['e-slowzoom', '', 2.4], zoomout: ['e-zoomout', '', 2.4], pulse: ['e-pulse', '', 1], beatzoom: ['e-beat', '', 1.1], shake: ['e-shake', '', 0.5],
  flash: ['', `<div class="ov" style="background:#fff;${anim('e-flash', 1.2)}"></div>`], roseglow: ['e-glow', '', 1.4], neonfx: ['e-neon', '', 1.4],
  sparkle: ['', [12, 50, 78].map((x, i) => `<span class="fx" style="left:${x}%;top:${18 + i * 22}%;font-size:14px;${anim('e-twinkle', 1.2, -i * 0.4 + 's')}">✨</span>`).join('')],
  vignette: ['', '<div class="ov" style="background:radial-gradient(ellipse at center,transparent 45%,rgba(0,0,0,.75))"></div>'],
  snow: ['', fxDots('❄', 6, 'fall')], hearts: ['', fxDots('❤', 5, 'rise')], confetti: ['', Array.from({ length: 8 }, (_, i) => `<span class="fx" style="left:${6 + i * 11}%;top:-10%;color:${['#e11d48', '#facc15', '#22c55e', '#3b82f6', '#a855f7'][i % 5]};${anim('e-fall', 1.4 + (i % 3) * 0.4, (-i * 0.3) + 's')}">■</span>`).join('')], stars: ['', fxDots('⭐', 4, 'rise')],
  glitch: ['e-glitch', '', 1.2], rgb: ['e-rgb', '', 1], vhs: ['e-flicker', '<div class="ov" style="background:repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0 2px,transparent 2px 4px)"></div>', 0.8],
  oldfilm: ['e-flicker', '<div class="ov" style="background:rgba(160,110,40,.35);mix-blend-mode:multiply"></div>', 0.6], bwflash: ['e-bw', '', 1],
  letterbox: ['', '<div class="ov" style="background:linear-gradient(#000 0 14%,transparent 14% 86%,#000 86%)"></div>'],
  dream: ['e-dream', '', 2], blurin: ['e-blurin', '', 2.4],
};
export function effectDemo(k) {
  inject();
  if (k === 'mirror') return `<div class="dm"><div class="L A" style="clip-path:inset(0 50% 0 0)">${girl}</div><div class="L A" style="clip-path:inset(0 0 0 50%);transform:scaleX(-1)">${girl}</div></div>`;
  const d = EF[k]; if (!d) return '';
  const [a, ov, dur] = d;
  return `<div class="dm"><div class="L A" style="${a ? anim(a, dur || P) + ';transform-origin:50% 60%' : ''}">${girl}</div>${ov || ''}</div>`;
}

// ---------- moving tiles for the 1000-animation library (same maths as the video) ----------
const tfOf = s => `translate(${(s.dx * 100).toFixed(1)}%,${(s.dy * 100).toFixed(1)}%) rotate(${s.rot.toFixed(1)}deg) scale(${(s.scale * s.sx).toFixed(3)},${(s.scale * s.sy).toFixed(3)}) skewX(${s.skew.toFixed(1)}deg)`;
function frames(kind, id, delay = 0) {
  const out = [], N = 36;
  for (let i = 0; i <= N; i++) {
    const f = i / N, s = newState();
    if (kind === 'combo') comboState(id, f * 2.5, s);
    else {
      // loop: wait · move (0.25 → 0.75) · rest
      let p = (f - 0.18 - delay) / 0.5;
      if (kind === 'out') { p = 1 - (f - 0.25 - delay) / 0.5; }
      inState(id, Math.max(0, Math.min(1, p)), s);
    }
    out.push({ offset: f, transform: tfOf(s), opacity: Math.max(0, Math.min(1, s.alpha)), filter: s.blur > 0.01 ? `blur(${(s.blur * 6).toFixed(1)}px)` : 'blur(0px)' });
  }
  return out;
}
export function libDemo(kind, id, isText) {
  inject();
  const t = isText && textAnim(id);
  if (t) {
    const word = 'Hello';
    return `<div class="dm"><div class="L A" style="background:none;align-items:center">${Array.from(word).map((ch, i) => `<span class="lbt" data-k="in" data-id="${t.base}" data-d="${(t.mode === 'W' ? 0 : i * t.stagger * 0.4).toFixed(3)}" style="display:inline-block;font-weight:800;font-size:17px;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.45)">${ch}</span>`).join('')}</div></div>`;
  }
  return `<div class="dm"><div class="L A lbt" data-k="${kind}" data-id="${id}" style="background:none;transform-origin:50% 75%">${isText ? '<span style="font-weight:800;font-size:16px;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.45);margin-bottom:38%">Hello</span>' : girl}</div></div>`;
}
let io = null;
export function startLibDemos(root) {
  if (!('IntersectionObserver' in window)) return;
  io = io || new IntersectionObserver(es => {
    for (const e of es) {
      const el = e.target;
      if (e.isIntersecting && !el._an) { try { el._an = el.animate(frames(el.dataset.k, el.dataset.id, +(el.dataset.d || 0)), { duration: el.dataset.k === 'combo' ? 2500 : 2400, iterations: Infinity }); } catch (x) {} }
      else if (!e.isIntersecting && el._an) { el._an.cancel(); el._an = null; }
    }
  }, { rootMargin: '60px' });
  root.querySelectorAll('.lbt').forEach(el => io.observe(el));
}
