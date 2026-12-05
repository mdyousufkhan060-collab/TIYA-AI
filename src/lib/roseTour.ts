/**
 * ROSE TOUR (everyone, phone and PC): ROSE shows myrosebd.com, our 12 demo shops and customers' shops INSIDE ROSE, in a
 * full-screen viewer, so she never leaves the app and can scroll, read, tap and go back by herself while she keeps talking.
 * All pages are on www.myrosebd.com (same site), so ROSE can read and move them directly; no Android permission needed.
 * LOCKED (owner, Nov 29 2026 8:40 AM). Do not change unless the owner asks.
 */
const DEMOS = ['foodbazaar', 'fashionhub', 'sotadari', 'shopshotoi', 'homenest', 'medicare', 'printpack', 'glowbeauty', 'gadgetzone', 'noorislamic', 'boighor', 'cakehouse', 'tour'];
const RISKY = /order now|add to cart|buy|pay|checkout|confirm|submit|sign in|log ?in|place order|অর্ডার|কিনুন|কিনে|পেমেন্ট|কনফার্ম|সাবমিট|লগইন/i;

let box: HTMLDivElement | null = null;
let frame: HTMLIFrameElement | null = null;
let titleEl: HTMLSpanElement | null = null;
let items: HTMLElement[] = [];

const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

/** a myrosebd.com link → the same-site page ROSE can show inside, or '' when it is not a tour page */
export function tourPath(url: string): string {
  let u: URL;
  try {
    u = new URL(url.trim());
  } catch {
    return '';
  }
  const host = u.hostname.toLowerCase();
  if (!/(^|\.)myrosebd\.com$/.test(host)) return '';
  const sub = host.replace(/\.?myrosebd\.com$/, '');
  if (sub === '' || sub === 'www' || sub === 'go') {
    if (u.pathname === '/' || u.pathname === '') return '/?tour=1';
    if (/^\/demos\/?(index\.html)?$/.test(u.pathname)) return '/demos/';
    if (/^\/demos\/store\.html/.test(u.pathname) || /^\/shop\//.test(u.pathname)) return u.pathname + u.search;
    return '';
  }
  if (DEMOS.includes(sub)) return `/demos/store.html?s=${sub}`;
  if (/^[a-z0-9-]+$/.test(sub) && !['app', 'api', 'admin', 'mail', 'webmail'].includes(sub)) return `/shop/${sub}`;
  return '';
}

export function tourOpen(): boolean {
  return Boolean(box && frame);
}

function doc(): Document | null {
  try {
    return frame?.contentDocument || null;
  } catch {
    return null;
  }
}

function win(): Window | null {
  try {
    return frame?.contentWindow || null;
  } catch {
    return null;
  }
}

function visible(el: Element, h: number): boolean {
  const r = el.getBoundingClientRect();
  if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > h) return false;
  const st = el.ownerDocument.defaultView?.getComputedStyle(el);
  return !st || (st.visibility !== 'hidden' && st.display !== 'none' && Number(st.opacity || 1) > 0.05);
}

/** the words on the screen now, top to bottom, short */
function readNow(): string {
  const d = doc();
  const w = win();
  if (!d || !w || !d.body) return 'পাতাটা এখনও খুলছে।';
  const h = w.innerHeight;
  const seen = new Set<string>();
  const out: string[] = [];
  const walker = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT);
  let n: Node | null;
  while ((n = walker.nextNode()) && out.join(' | ').length < 1400) {
    const t = (n.textContent || '').replace(/\s+/g, ' ').trim();
    const el = n.parentElement;
    if (!t || t.length < 2 || !el || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(el.tagName) || !visible(el, h) || seen.has(t)) continue;
    seen.add(t);
    out.push(t.slice(0, 120));
  }
  const y = Math.round(w.scrollY || d.scrollingElement?.scrollTop || 0);
  const max = Math.max(0, (d.scrollingElement?.scrollHeight || 0) - h);
  const where = y <= 5 ? 'পাতার শুরু' : y >= max - 5 ? 'পাতার শেষ' : `পাতার ${Math.round((y / Math.max(1, max)) * 100)}%`;
  return `[${where}] ${out.join(' | ') || '(এখানে লেখা নেই, ছবি)'}`;
}

function clickables(): HTMLElement[] {
  const d = doc();
  const w = win();
  if (!d || !w) return [];
  const h = w.innerHeight;
  const all = Array.from(d.querySelectorAll<HTMLElement>('a,button,[role=button],[onclick],.card,.pc,.cat,summary,label'));
  return all.filter((el) => visible(el, h) && (el.innerText || el.getAttribute('aria-label') || '').trim()).slice(0, 40);
}

function ensureBox() {
  if (box) return;
  box = document.createElement('div');
  box.setAttribute('data-testid', 'rose-tour');
  box.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#fff;display:flex;flex-direction:column;';
  const bar = document.createElement('div');
  bar.style.cssText = 'display:flex;align-items:center;gap:10px;padding:10px 12px;background:#be185d;color:#fff;font:600 14px system-ui,sans-serif;padding-top:max(10px,env(safe-area-inset-top));';
  bar.innerHTML = '<span style="font-weight:800;letter-spacing:3px">ROSE TOUR</span>';
  titleEl = document.createElement('span');
  titleEl.style.cssText = 'flex:1;opacity:.85;font-weight:500;overflow:hidden;white-space:nowrap;text-overflow:ellipsis';
  const x = document.createElement('button');
  x.textContent = '✕';
  x.setAttribute('aria-label', 'Close tour');
  x.style.cssText = 'border:0;background:rgba(255,255,255,.2);color:#fff;font-size:18px;width:36px;height:36px;border-radius:50%;cursor:pointer';
  x.onclick = () => tourClose();
  bar.append(titleEl, x);
  frame = document.createElement('iframe');
  frame.style.cssText = 'flex:1;width:100%;border:0;background:#fff';
  frame.title = 'ROSE TOUR';
  box.append(bar, frame);
  document.body.appendChild(box);
}

async function settled(ms = 1400): Promise<string> {
  await wait(ms);
  if (titleEl) titleEl.textContent = doc()?.title || '';
  return readNow();
}

/** open a page inside ROSE; resolves with what is on top */
export async function tourGo(path: string): Promise<string> {
  ensureBox();
  await new Promise<void>((res) => {
    const f = frame!;
    const done = () => {
      f.removeEventListener('load', done);
      res();
    };
    f.addEventListener('load', done);
    f.src = path;
    window.setTimeout(res, 8000);
  });
  return settled(1500);
}

export function tourClose(): string {
  box?.remove();
  box = null;
  frame = null;
  items = [];
  return 'ট্যুর বন্ধ করে ROSE-এ ফিরে এলাম।';
}

export async function tourScroll(dir: 'down' | 'up'): Promise<string> {
  const w = win();
  const d = doc();
  if (!w || !d) return 'কিছু খোলা নেই।';
  const before = Math.round(w.scrollY);
  w.scrollBy({ top: (dir === 'down' ? 1 : -1) * Math.round(w.innerHeight * 0.8), behavior: 'smooth' });
  const now = await settled(900);
  if (Math.round(w.scrollY) === before) return (dir === 'down' ? 'পাতার শেষে চলে এসেছি। ' : 'পাতার একদম উপরে আছি। ') + now;
  return 'সরিয়ে দিলাম। ' + now;
}

export async function tourBack(): Promise<string> {
  const w = win();
  if (!w) return 'কিছু খোলা নেই।';
  try {
    w.history.back();
  } catch {
    /* ignore */
  }
  return 'পেছনে গেলাম। ' + (await settled(1500));
}

export function tourItems(): string {
  items = clickables();
  if (!items.length) return 'এখানে চাপার মতো কিছু দেখছি না। ' + readNow();
  return 'পর্দায় যা চাপা যায়: ' + items.map((el, i) => `${i + 1}. ${(el.innerText || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 50)}`).join(' | ');
}

async function press(el: HTMLElement, label: string): Promise<string> {
  if (RISKY.test(label)) return `"${label}" নিজে থেকে চাপি না (অর্ডার / পেমেন্ট / সাইন ইন)। আপনি নিজে চাপুন, অথবা স্পষ্ট করে বলুন।`;
  el.scrollIntoView({ block: 'center' });
  await wait(250);
  el.click();
  return `"${label.slice(0, 40)}" খুললাম। ` + (await settled(1500));
}

export async function tourTap(what: string): Promise<string> {
  const want = what.trim().toLowerCase();
  if (!want) return 'কোনটায় ঢুকবো, নামটা বলুন।';
  const d = doc();
  if (!d) return 'কিছু খোলা নেই।';
  const list = clickables();
  const all = list.length ? list : Array.from(d.querySelectorAll<HTMLElement>('a,button,[onclick],.card,.pc'));
  const text = (el: HTMLElement) => (el.innerText || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim();
  const hit = all.find((el) => text(el).toLowerCase() === want) || all.find((el) => text(el).toLowerCase().includes(want)) ||
    Array.from(d.querySelectorAll<HTMLElement>('a,button,[onclick],.card,.pc')).find((el) => text(el).toLowerCase().includes(want));
  if (!hit) return `"${what}" পর্দায় পাইনি। ` + tourItems();
  return press(hit, text(hit));
}

export async function tourTapItem(n: number): Promise<string> {
  if (!items.length) items = clickables();
  const el = items[n - 1];
  if (!el) return `${n} নম্বর নেই। ` + tourItems();
  return press(el, (el.innerText || '').replace(/\s+/g, ' ').trim());
}

/** one phone-style command while the tour is open; null when it is not a tour command */
export async function tourCommand(app: string): Promise<string | null> {
  if (!tourOpen()) return null;
  const a = app.trim();
  const l = a.toLowerCase();
  if (/^scroll down|নিচে/.test(l)) return tourScroll('down');
  if (/^scroll up|উপরে/.test(l)) return tourScroll('up');
  if (/^(read screen|what is on screen)|স্ক্রিনে কী|পর্দায় কী/.test(l)) return settled(100);
  if (/^(screen items|see screen|look at screen)$/.test(l)) return tourItems();
  if (/^(go )?back$|পেছনে|পিছনে/.test(l)) return tourBack();
  const ti = l.match(/^tap item (\d+)$/);
  if (ti) return tourTapItem(Number(ti[1]));
  const tp = a.match(/^(?:tap|press|click|চাপ দাও|চাপো)\s+(.+)$/i);
  if (tp) return tourTap(tp[1]);
  if (/^(close tour|close|go home|home|close opened)$|হোম|ফিরে এসো|বন্ধ করো/.test(l)) return tourClose();
  return null;
}
