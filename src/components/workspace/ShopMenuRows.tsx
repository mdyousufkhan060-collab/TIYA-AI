/**
 * 🔒 Dec 20 2026 14:42 (owner OK, shop_menu_rose_rows): the top and bottom of the SHOP ADMIN ☰ menu in ROSE's Dec 19 row
 * design (SettingsRow.tsx) — shop card, address + LIVE, Search, back to ROSE, Upgrade to Pro and Exit admin are plain
 * square rows inside one card, like the bars. Same in the demo admin, customers' own admin and the admin inside ROSE.
 * Only the look; what each row opens is unchanged. Own file.
 */
import React from 'react';
import { ChevronRight, Crown, Globe, LogOut, Search } from 'lucide-react';
import { NavCard, NavRow, PlainIcon, navPal, NAV_RED } from '../nav/SettingsRow';

/** the menu's own background: white in light, black in dark (no navy) */
export const shopMenuBg = (light: boolean) => (light ? '#ffffff' : '#121214');

export const ShopMenuTop: React.FC<{
  light: boolean; name: string; logo?: string; logoUrl?: string; mail?: string; plan?: string; addr: string; live: boolean; onShop: () => void; onSite: () => void;
}> = ({ light, name, logo, logoUrl, mail, plan, addr, live, onShop, onSite }) => {
  const p = navPal(light);
  const cv = <ChevronRight size={17} />;
  return (
    <NavCard light={light} testId="menu-shop-card-box">
      <NavRow dense light={light} testId="menu-shop-card" no="" title={name} onClick={onShop} right={cv}
        icon={logoUrl
          ? <img src={logoUrl} alt="" referrerPolicy="no-referrer" style={{ width: 24, height: 24, objectFit: 'contain', background: '#fff', border: `1px solid ${p.line}` }} />
          : <span style={{ width: 24, height: 24, display: 'grid', placeItems: 'center', background: '#fff', border: `1px solid ${p.line}`, fontSize: 18 }}>{logo || '🛍️'}</span>}
        sub={<>{mail && <span className="block truncate">{mail}</span>}{plan && <b className="block truncate" style={{ color: NAV_RED }}>{plan}</b>}</>} />
      <NavRow dense light={light} testId="menu-shop-site" no="" title={addr} onClick={onSite} right={cv} icon={<PlainIcon light={light}><Globe /></PlainIcon>}
        sub={<b style={{ color: live ? '#16a34a' : '#d97706' }}>● {live ? 'LIVE' : 'DRAFT'}</b>} />
    </NavCard>
  );
};

export const ShopMenuSearch: React.FC<{ light: boolean; value: string; onChange: (v: string) => void }> = ({ light, value, onChange }) => {
  const p = navPal(light);
  return (
    <label style={{ display: 'flex', flexShrink: 0, alignItems: 'center', gap: 8, height: 36, margin: '6px 0', padding: '0 12px', background: p.card, border: `1px solid ${p.line}`, color: p.sub }}>
      <Search size={16} />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder="Search menu…" data-testid="menu-search" className="menu-search-in"
        style={{ flex: 1, minWidth: 0, background: 'transparent', border: 0, outline: 'none', color: p.text, fontSize: 13.5 }} />
    </label>
  );
};

/** inside ROSE only: back to ROSE home, as one row */
export const ShopMenuRose: React.FC<{ light: boolean; onClick: () => void }> = ({ light, onClick }) => (
  <div style={{ marginTop: 8, flexShrink: 0 }}>
    <NavCard light={light}>
      <NavRow dense light={light} testId="menu-back-rose" no="" title="ROSE" sub="Back to ROSE home" onClick={onClick} right={<ChevronRight size={17} />}
        icon={<PlainIcon light={light}><img src="/icons/shop-admin-192.png?v=1" alt="" /></PlainIcon>} />
    </NavCard>
  </div>
);

export const ShopMenuEnd: React.FC<{ light: boolean; onPlan?: () => void; onExit: () => void }> = ({ light, onPlan, onExit }) => (
  <div style={{ marginTop: 8, flexShrink: 0 }}>
    <NavCard light={light}>
      {onPlan && <NavRow dense light={light} testId="menu-upgrade" no="" title="Upgrade to Pro" sub="unlock more features" onClick={onPlan} right={<ChevronRight size={17} />} icon={<PlainIcon light={light}><Crown /></PlainIcon>} />}
      <NavRow dense light={light} testId="admin-exit" no="" title="Exit admin" onClick={onExit} right={<ChevronRight size={17} />} icon={<PlainIcon light={light}><LogOut /></PlainIcon>} />
    </NavCard>
  </div>
);
