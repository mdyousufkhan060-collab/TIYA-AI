/**
 * PC LEFT MENU · BUSINESS — LOCKED (owner MD YOUSUF KHAN, Dec 2 2026 1:00 AM).
 * Business unfolds under itself: 4 bars; a bar unfolds its sub-bars under it; a sub-bar opens its page BIG on the right
 * (only the page, never the bars again). Same bars and names as the phone WORKSPACE (bizMenu.ts).
 */
import React, { useState } from 'react';
import { SettingsBar } from '../settings/SettingsShell';
import { BIZ_MENU, bizSubpage } from '../workspace/bizMenu';

export const PcBizMenu: React.FC<{ current: string | null; onOpen: (subpage: string) => void }> = ({ current, onOpen }) => {
  const [open, setOpen] = useState<string>(() => BIZ_MENU.find((g) => g.subs?.some((s) => bizSubpage(s.views) === current))?.key || '');
  return (
    <div className="flex flex-col gap-1.5">
      {BIZ_MENU.map((g, i) => {
        const isOpen = open === g.key;
        const single = !g.subs && g.views ? bizSubpage(g.views) : null;
        return (
          <div key={g.key}>
            <SettingsBar
              badge={String(i + 1).padStart(2, '0')}
              title={g.title}
              value={g.subs ? undefined : g.value}
              tone={isOpen || (single && current === single) ? 'accent' : 'default'}
              onClick={() => (single ? onOpen(single) : setOpen(isOpen ? '' : g.key))}
              testId={`pc-biz-${g.key}`}
            />
            {isOpen && g.subs && (
              <div className="ml-3 flex flex-col gap-1.5 border-l border-white/25 pl-2">
                {g.subs.map((s, j) => {
                  const sp = bizSubpage(s.views);
                  return (
                    <SettingsBar
                      key={s.key}
                      badge={`${i + 1}.${j + 1}`}
                      title={s.title}
                      tone={current === sp ? 'accent' : 'default'}
                      onClick={() => onOpen(sp)}
                      testId={`pc-biz-${g.key}-${s.key}`}
                    />
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
