/**
 * 🔒 Jan 1 2027 18:50 (owner: "একটা বারে ঢুকি, ব্যাকে গেলে আমাকে আবার প্রথমে নিয়ে যায়, এটা ঠিক করো") — own file. LOCKED.
 * Back lands on the exact place a page was left, not on its top. A page opened anew starts at its top.
 * The list may still be loading when we come back, so the place is set again until the page is long enough and quiet; the first touch of the person ends it.
 */
import { useLayoutEffect, useRef, type MutableRefObject, type RefObject } from 'react';

/** Puts `el` at `y` and holds it there while the page is still filling. Returns a stop. */
export function holdPlace(el: HTMLElement | null, y: number): () => void {
  if (!el) return () => undefined;
  el.scrollTop = y;
  if (!y) return () => undefined;
  const t0 = Date.now(); let there = 0;
  const evs = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
  const stop = () => { window.clearInterval(t); evs.forEach((e) => window.removeEventListener(e, stop, true)); };
  const t = window.setInterval(() => {
    if (!el.isConnected) return stop();
    if (Math.abs(el.scrollTop - y) > 1) el.scrollTop = y;
    if (!there && el.scrollHeight - el.clientHeight >= y) there = Date.now();
    if ((there && Date.now() - there > 1500) || Date.now() - t0 > 8000) stop();
  }, 50);
  evs.forEach((e) => window.addEventListener(e, stop, { capture: true, passive: true }));
  return stop;
}

/** `view`: the open page. `backing`: true while the change of page is a Back (to `home` is always one). */
export function useKeepPlace(ref: RefObject<HTMLElement | null>, view: string, backing: MutableRefObject<boolean>, home = 'hub'): void {
  const places = useRef<Record<string, number>>({});
  const was = useRef(view);
  const now = useRef(0); // where the page stands; read at the press, because the next page is already in place when we are told
  useLayoutEffect(() => {
    const keep = () => { now.current = ref.current?.scrollTop || 0; };
    const evs = ['pointerdown', 'click', 'keydown'];
    evs.forEach((e) => window.addEventListener(e, keep, true));
    return () => evs.forEach((e) => window.removeEventListener(e, keep, true));
  }, [ref]);
  useLayoutEffect(() => {
    const from = was.current;
    if (from === view) return undefined;
    was.current = view;
    const back = backing.current || view === home || from === 'user_detail';
    if (!back) places.current[from] = now.current;
    return holdPlace(ref.current, back ? places.current[view] || 0 : 0);
  }, [view, ref, backing, home]);
}
