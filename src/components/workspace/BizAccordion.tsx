/**
 * BUSINESS WORKSPACE · COMPACT BARS — LOCKED (owner MD YOUSUF KHAN, Dec 2 2026 12:26 AM).
 * Owner: "every bar opens small, under its own bar — never spread over the whole PC screen".
 * 4 bars (MY BUSINESS · ROSE AUTO · REPORTS · WRITER). A bar opens its sub-bars as a small block right under it;
 * a sub-bar opens its page right under itself. Tap again = close. One narrow column on PC and phone alike.
 * Nothing was deleted: pages that did the same job now sit together under one sub-bar.
 * Change only when the owner asks.
 */
import React, { useState } from 'react';
import { SettingsBar } from '../settings/SettingsShell';

export type AccSub<V extends string> = { key: string; title: string; value?: string; views: V[]; labels?: string[] };
export type AccItem<V extends string> = { key: string; title: string; value?: string; subs?: AccSub<V>[]; views?: V[] };

export function BizAccordion<V extends string>({
  items,
  render,
  startBadge = 1,
}: {
  items: AccItem<V>[];
  render: (v: V) => React.ReactNode;
  startBadge?: number;
}) {
  const [open, setOpen] = useState<string>('');
  const [sub, setSub] = useState<string>('');

  const pages = (views: V[], labels?: string[]) => (
    <div className="mt-1.5 space-y-4 rounded-xl border border-white/10 bg-black/20 p-3">
      {views.map((v, i) => (
        <div key={v}>
          {views.length > 1 && labels?.[i] && <p className="mb-2 text-[11px] font-extrabold tracking-[0.14em] text-teal-300">{labels[i]}</p>}
          {render(v)}
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-1.5">
      {items.map((it, i) => {
        const isOpen = open === it.key;
        const badge = String(i + startBadge).padStart(2, '0');
        return (
          <div key={it.key}>
            <SettingsBar
              badge={badge}
              title={it.title}
              value={it.value}
              tone={isOpen ? 'accent' : 'default'}
              onClick={() => {
                setOpen(isOpen ? '' : it.key);
                setSub('');
              }}
              testId={`acc-${it.key}`}
            />
            {isOpen && it.subs && (
              <div className="ml-3 mt-1.5 space-y-1.5 border-l-2 border-pink-400/40 pl-3">
                {it.subs.map((s, j) => {
                  const subOpen = sub === s.key;
                  return (
                    <div key={s.key}>
                      <SettingsBar
                        badge={`${i + startBadge}.${j + 1}`}
                        title={s.title}
                        value={s.value}
                        tone={subOpen ? 'accent' : 'default'}
                        onClick={() => setSub(subOpen ? '' : s.key)}
                        testId={`acc-${it.key}-${s.key}`}
                      />
                      {subOpen && pages(s.views, s.labels)}
                    </div>
                  );
                })}
              </div>
            )}
            {isOpen && !it.subs && it.views && <div className="ml-3 border-l-2 border-pink-400/40 pl-3">{pages(it.views)}</div>}
          </div>
        );
      })}
    </div>
  );
}
