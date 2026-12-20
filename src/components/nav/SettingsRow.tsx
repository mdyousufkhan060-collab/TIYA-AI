import React from 'react';

/**
 * 🔒 Dec 19 2026 19:53 (owner OK, setmock admin/business/personal/student): ChatGPT-style settings rows for EVERY
 * ROSE menu (RoseNav: Personal · Student · Business) and the main admin (AdminNav).
 * - square corners; bars sit as rows inside one card, a thin line between rows
 * - plain clear icon (no coloured tile), small number, name + one small line, › / ⌄ on the right
 * - the bars inside an open bar hang on ONE red line (left, behind the icons), same row size
 * - one ☀ / 🌙: light = all white/grey, dark = all dark
 * Numbers, names, order and what each bar opens are NOT changed here — only the look.
 */
export const NAV_RED = '#E11D48';

export function navPal(light: boolean) {
  return light
    ? { card: '#F4F4F6', line: '#E3E3E8', text: '#121214', sub: '#6B6B75', no: '#8A8A94', on: '#FFE4EA', hold: '#EDEDF1' }
    : { card: '#1C1C1F', line: '#2A2A2F', text: '#F3F3F5', sub: '#9C9CA6', no: '#7C7C86', on: '#3A1520', hold: '#242428' };
}

/** one square card holding rows (the first row has no top line) */
export const NavCard: React.FC<{ light: boolean; children: React.ReactNode; testId?: string }> = ({ light, children, testId }) => {
  const p = navPal(light);
  return (
    <div data-testid={testId} className="overflow-hidden [&>*:first-child]:border-t-0" style={{ background: p.card, border: `1px solid ${p.line}` }}>
      {children}
    </div>
  );
};

export const NavRow: React.FC<{
  light: boolean;
  icon: React.ReactNode;
  no: string;
  title: string;
  sub?: React.ReactNode;
  right?: React.ReactNode;
  onClick: () => void;
  /** this is the page you are on */
  on?: boolean;
  /** this bar holds the page you are on / is open */
  holder?: boolean;
  /** a bar inside an open bar: hangs on the red line */
  kid?: boolean;
  /** last bar inside: the red line stops at its middle */
  lastKid?: boolean;
  testId?: string;
  titleAttr?: string;
  /** Dec 20 2026 (owner, shop admin menu): thinner bar — less height, smaller writing */
  dense?: boolean;
}> = ({ light, icon, no, title, sub, right, onClick, on, holder, kid, lastKid, testId, titleAttr, dense }) => {
  const p = navPal(light);
  return (
    <button type="button" onClick={onClick} data-testid={testId} title={titleAttr} aria-current={on ? 'page' : undefined}
      className={`relative flex w-full items-center gap-3 border-t pr-3.5 text-left ${dense ? 'min-h-[42px] py-1' : 'min-h-[58px] py-2.5'} transition-colors ${kid ? 'pl-[30px]' : 'pl-3.5'}`}
      style={{ borderColor: p.line, background: on ? p.on : holder ? p.hold : 'transparent', color: p.text }}>
      {kid && <span aria-hidden className="pointer-events-none absolute left-[10px] w-[2px]" style={{ background: NAV_RED, top: 0, bottom: lastKid ? '50%' : 0 }} />}
      {kid && <span aria-hidden className="pointer-events-none absolute left-[10px] top-1/2 h-[2px] w-[12px] -translate-y-1/2" style={{ background: NAV_RED }} />}
      <span className={`grid shrink-0 place-items-center leading-none ${dense ? 'h-6 w-6 text-[16px] [&_svg]:!h-[18px] [&_svg]:!w-[18px]' : 'h-7 w-7 text-[19px]'}`} style={{ color: on ? NAV_RED : p.text }}>{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2">
          <span className="min-w-[18px] shrink-0 text-[11px] font-semibold tabular-nums" style={{ color: p.no }}>{no}</span>
          <b className={`block truncate font-semibold leading-tight ${dense ? 'text-[13.5px]' : 'text-[15px]'}`}>{title}</b>
        </span>
        {sub && <small className={`block truncate pl-[26px] ${dense ? 'text-[11.5px] leading-tight' : 'mt-0.5 text-[12.5px]'}`} style={{ color: p.sub }}>{sub}</small>}
      </span>
      <span className="flex shrink-0 items-center gap-1.5" style={{ color: p.sub }}>{right}</span>
    </button>
  );
};

/**
 * ROSE's bar icons are white lucide icons (made for the old coloured tiles). Here they become plain, in the text colour:
 * dark mode keeps them white; light mode turns them near-black. Photos / logos (<img>) keep their own colours.
 */
export const PlainIcon: React.FC<{ light: boolean; children: React.ReactNode }> = ({ light, children }) => {
  if (typeof children === 'string') return <span>{children}</span>; // emoji keeps its colours
  const isImg = React.isValidElement(children) && children.type === 'img';
  if (isImg) return <span className="grid h-7 w-7 place-items-center overflow-hidden rounded-full bg-white">{React.cloneElement(children as React.ReactElement<{ className?: string }>, { className: 'h-6 w-6 object-contain' })}</span>;
  return <span className="grid place-items-center [&_svg]:h-[21px] [&_svg]:w-[21px] [&_svg]:[stroke-width:2.1]" style={{ filter: light ? 'brightness(0) opacity(.88)' : 'none' }}>{children}</span>;
};
