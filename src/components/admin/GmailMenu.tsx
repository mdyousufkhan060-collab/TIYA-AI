/**
 * 🔒 Dec 31 2026 22:06 (owner: "ডিলিট আর কি আসে স্পষ্ট বোঝা যায় না"): the ☰ list on a Gmail's page (main admin › Customers). It had no background of
 * its own, so the words lay over the page. Now: solid white in ☀, solid dark in 🌙, big rows with lines, DELETE GMAIL apart in red; a tap outside closes it.
 * The colours are set as "important" on the box itself, so no admin style can make it see-through again. What each row does is unchanged. Own file.
 */
import React from 'react';

export type MenuRow = { icon: React.ReactNode; label: string; onClick: () => void; danger?: boolean; testId?: string };
const paint = (el: HTMLElement | null, css: Record<string, string>) => { if (el) for (const k of Object.keys(css)) el.style.setProperty(k, css[k], 'important'); };

export const GmailMenu: React.FC<{ rows: MenuRow[]; onClose: () => void }> = ({ rows, onClose }) => {
  const look = (el: HTMLElement | null) => (el?.closest('.adm-light') ? { bg: '#ffffff', text: '#111118', line: '#dcdce3', red: '#c8102e' } : { bg: '#23252d', text: '#ffffff', line: '#454852', red: '#ff8a8f' });
  return (
    <>
      <div aria-hidden="true" onClick={onClose} ref={(el) => paint(el, { position: 'fixed', inset: '0', 'z-index': '59', background: 'rgba(0,0,0,.45)' })} />
      <div role="menu" data-testid="gmail-menu" ref={(el) => { const l = look(el); paint(el, { position: 'absolute', top: '46px', right: '0', 'z-index': '60', width: 'min(300px, 82vw)', background: l.bg, border: `1px solid ${l.line}`, 'box-shadow': '0 14px 40px rgba(0,0,0,.5)', overflow: 'hidden' }); }}>
        {rows.map((r, i) => (
          <button key={r.label} type="button" role="menuitem" data-testid={r.testId} onClick={r.onClick}
            ref={(el) => { const l = look(el); paint(el, { display: 'flex', width: '100%', 'align-items': 'center', gap: '12px', 'min-height': '52px', padding: '0 16px', margin: '0', border: '0', 'border-top': i ? `${r.danger ? 4 : 1}px solid ${l.line}` : '0', background: l.bg, color: r.danger ? l.red : l.text, 'font-size': '15px', 'font-weight': '700', 'text-align': 'left' }); }}>
            {r.icon}<span ref={(el) => { const l = look(el); paint(el, { color: r.danger ? l.red : l.text }); }}>{r.label}</span>
          </button>
        ))}
      </div>
    </>
  );
};
