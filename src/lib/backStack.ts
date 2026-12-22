/**
 * 🔒 Dec 12 2026 10:40 (owner: "যে বার থেকে ঢুকবে, ব্যাক চাপলে সেই বারে ফিরবে, একবারে বাইরে যাবে না — সব জায়গায়") — own file. LOCKED.
 * ONE back rule for the whole app: every screen that can go back registers what "back" means for it. The phone's back
 * button (Android app, phone browser) and the browser's back arrow run the deepest one: the open bar in a shop admin
 * before the ROSE page around it, a ROSE sub-page before its page, a page before the menu. Only from ROSE home does
 * the phone's back leave the app, as before.
 * How: while anything is registered, one extra history entry is kept; pressing back uses it up, we run the deepest
 * handler and put the entry back if there is still somewhere to go.
 */
import { useEffect, useRef } from 'react';

type Entry = { id: number; prio: number; run: () => void };
const stack: Entry[] = [];
let seq = 0;
let guard = false; // our extra history entry is in place
let skipPop = 0; // pops we caused ourselves (removing the entry when nothing is left)

const top = () => stack.slice().sort((a, b) => a.prio - b.prio || a.id - b.id)[stack.length - 1];

function sync() {
  if (typeof window === 'undefined') return;
  if (stack.length && !guard) {
    try { window.history.pushState({ roseBack: true }, ''); guard = true; } catch { /* ignore */ }
  } else if (!stack.length && guard) {
    guard = false;
    skipPop += 1;
    try { window.history.back(); } catch { skipPop -= 1; }
  }
}

let syncT: ReturnType<typeof setTimeout> | null = null;
const syncSoon = () => { if (syncT) clearTimeout(syncT); syncT = setTimeout(() => { syncT = null; sync(); }, 60); };

if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    if (skipPop > 0) { skipPop -= 1; return; }
    if (!guard) return; // not ours (e.g. a page's own address change)
    guard = false;
    const t = top();
    if (t) { try { t.run(); } catch { /* ignore */ } }
    syncSoon(); // the handler may leave more to go back to → entry comes back
  });
}

/** While `active`, the phone / browser back button runs `onBack`. Higher `prio` wins (deeper screens use higher). */
export function useBackHandler(active: boolean, onBack: () => void, prio = 0): void {
  const fn = useRef(onBack);
  fn.current = onBack;
  useEffect(() => {
    if (!active) return undefined;
    const e: Entry = { id: ++seq, prio, run: () => fn.current() };
    stack.push(e);
    syncSoon();
    return () => {
      const i = stack.indexOf(e);
      if (i >= 0) stack.splice(i, 1);
      syncSoon();
    };
  }, [active, prio]);
}

/** 🔒 Dec 22 2026: an on-screen Back can ask the deepest screen above `prio` to go back first (e.g. a step inside a page).
 *  Returns true when such a screen handled it. */
export function runDeeperBack(prio: number): boolean {
  const t = top();
  if (!t || t.prio <= prio) return false;
  try { t.run(); } catch { /* ignore */ }
  return true;
}
