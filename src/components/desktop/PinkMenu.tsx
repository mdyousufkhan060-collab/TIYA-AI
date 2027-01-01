/**
 * LOCKED (owner MD YOUSUF KHAN OK, Dec 3 2026 3:00 PM, approved pink demo): the MY ROSE panel look, phone and PC.
 * Dark navy cards, pink icons and pink values, no 01/02 numbers, no long line on the side. Groups:
 *   MY SHOP (shop owners: opens the store admin, OPEN SHOP ↗ opens the live shop) · HOME (business: dashboard + today's
 *   shop numbers) · PC (PC only) · ROSE (always open, for Personal / Student / Business) · BUSINESS · ADMIN ·
 *   SUPPORT · POLICY · PLAN. A bar that holds bars opens them right under it, the same size. Same bars and actions as
 *   buildMenuTree (PcMenu.tsx) — only the look changed. Own file.
 */
import { holdPlace } from '../../lib/keepPlace';
import { innerOpen, innerToggle } from '../../lib/menuOpen';
import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronRight, ChevronUp, ExternalLink, Home, Star, Store } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { PcNode } from './PcMenu';
import { shopSite } from '../../lib/shopSite'; // Jan 1 2027: the address that really opens

const CSS = `
.pk{display:flex;flex-direction:column;gap:10px;color:#e5e7eb}
.pk-cd{background:#141a2b;border:1px solid #1f2740;border-radius:16px;overflow:hidden}
.pk-sh{display:flex;align-items:center;gap:9px;padding:11px 14px 7px;font-weight:700;font-size:15px;color:#fff;width:100%;text-align:left}
.pk-sh .pk-hi{color:#ec4899;display:flex}
.pk-sh .pk-hi svg{stroke:#ec4899}
.pk-r{display:flex;align-items:center;gap:11px;width:100%;padding:11px 14px;border-top:1px solid #1f2740;text-align:left;font-size:14px;color:#e5e7eb;background:none}
.pk-r:hover{background:#18203a}
.pk-r .pk-i{display:flex;width:20px;justify-content:center;flex-shrink:0}
.pk-r .pk-i svg{stroke:#cbd5e1;width:18px;height:18px}
.pk-r .pk-n{flex:none;min-width:22px;font-size:11px;font-weight:800;color:#f9a8d4;background:#2a1830;border-radius:6px;padding:1px 5px;text-align:center;font-variant-numeric:tabular-nums}
.pk-r b{flex:1;font-weight:500;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pk-r em{font-style:normal;color:#ec4899;font-size:12px;font-weight:700;letter-spacing:.02em;white-space:nowrap}
.pk-r .pk-ch{color:#94a3b8;flex-shrink:0}
.pk-r.on{background:#1b2340}.pk-r.on b{color:#fff}.pk-r.on .pk-ch{color:#ec4899}
.pk-r.d1{background:#10172b;padding-left:30px}.pk-r.d2{background:#0d1324;padding-left:46px}
.pk-st{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;padding:4px 14px 13px}
.pk-st div{background:#1b2340;border-radius:11px;padding:8px 10px}
.pk-st small{display:block;color:#94a3b8;font-size:11px}.pk-st span{color:#fff;font-weight:700;font-size:15px}
.pk-open{display:inline-flex;align-items:center;gap:4px;border:1px solid #ec4899;color:#f9a8d4;border-radius:99px;padding:3px 9px;font-size:11px;font-weight:700;white-space:nowrap}
.pk-custom{border-top:1px solid #1f2740;padding:8px}
`;

/** "ABOUT & GUIDE" → "About & guide" (names like ROSE, PC, AI, FAQ, WhatsApp stay as they are) */
export function niceTitle(t: string) {
  let s = t.toLowerCase()
    .replace(/\brose\b/g, 'ROSE').replace(/\bpc\b/g, 'PC').replace(/\bai\b/g, 'AI').replace(/\bdns\b/g, 'DNS')
    .replace(/\bfaq\b/g, 'FAQ').replace(/\bwhatsapp\b/g, 'WhatsApp').replace(/\byes\b/g, 'YES').replace(/\bno\b/g, 'NO');
  s = s.replace(/(^|· )([a-z])/g, (_m, a: string, b: string) => a + b.toUpperCase());
  s = s.replace(/^ROSE & you$/, 'ROSE & You'); // Dec 19 2026 (owner): 3.2 ROSE & You
  return s;
}

type Shop = { id: string; name: string; slug: string; custom_domain?: string | null; domain_ready?: boolean | null };
type Stats = { orders: number; sales: number; fresh: number };

function useMyShop(on: boolean) {
  const [shop, setShop] = useState<Shop | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  useEffect(() => {
    if (!on) return;
    let gone = false;
    void (async () => {
      const { data: u } = await supabase.auth.getUser();
      const id = u.user?.id;
      if (!id) return;
      const { data: s } = await supabase.from('stores').select('id,name,slug,custom_domain,domain_ready').eq('owner_id', id).order('created_at').limit(1).maybeSingle();
      if (gone || !s) return;
      setShop(s as Shop);
      const day = new Date(); day.setHours(0, 0, 0, 0);
      const { data: o } = await supabase.from('store_orders').select('total,status,created_at').eq('store_id', (s as Shop).id).gte('created_at', day.toISOString()).limit(2000);
      const list = ((o as Array<{ total: number | null; status: string | null }>) || []).filter((x) => x.status !== 'cancelled');
      if (!gone) setStats({ orders: list.length, sales: list.reduce((a, x) => a + Number(x.total || 0), 0), fresh: list.filter((x) => (x.status || 'new') === 'new').length });
    })();
    return () => { gone = true; };
  }, [on]);
  return { shop, stats };
}

function Row({ n, no, depth, activeKey, values, open, onTap }: { n: PcNode; no: string; depth: number; activeKey: string; values: Record<string, string | undefined>; open?: boolean; onTap: () => void }) {
  const holds = Boolean(n.children?.length || n.custom);
  const v = values[n.key] ?? n.note;
  return (
    <button type="button" onClick={onTap} data-testid={`pcm-${n.key}`} title={n.title} className={`pk-r d${Math.min(depth, 2)} ${activeKey === n.key || open ? 'on' : ''}`}>
      {depth === 0 && <span className="pk-i">{n.icon}</span>}
      {/* Dec 3 2026 4:22 PM (owner): the number again — icon · small number · name */}
      <span className="pk-n">{no}</span>
      <b>{niceTitle(n.title)}</b>
      {v && <em>{v}</em>}
      {holds ? (open ? <ChevronUp size={16} className="pk-ch" /> : <ChevronDown size={16} className="pk-ch" />) : <ChevronRight size={16} className="pk-ch" />}
    </button>
  );
}

/** rows of one group; a row that holds rows opens them right under it (one open at a time on each level) */
function Rows({ items, depth, activeKey, values, path, setPath }: { items: PcNode[]; depth: number; activeKey: string; values: Record<string, string | undefined>; path: string[]; setPath: (p: string[]) => void }) {
  return (
    <>
      {items.map((n) => {
        if (n.line) return <div key={n.key} className="px-3 py-1.5" style={{ borderTop: '1px solid #1f2740' }}>{n.line}</div>;
        const holds = Boolean(n.children?.length || n.custom);
        const inner = depth >= 1 && Boolean(n.children?.length) && !n.custom; // 🔒 Dec 17 2026 (owner): inner bars open by themselves
        const open = inner ? innerOpen(path, n.key) : path[depth] === n.key;
        const no = String(items.filter((x) => !x.line).indexOf(n) + 1).padStart(2, '0');
        const tap = () => {
          if (inner) setPath(innerToggle(path, n.key));
          else if (holds) setPath(open ? path.slice(0, depth) : [...path.slice(0, depth), n.key]);
          else n.onPick?.();
        };
        return (
          <React.Fragment key={n.key}>
            <Row n={n} no={no} depth={depth} activeKey={activeKey} values={values} open={open} onTap={tap} />
            {open && n.custom && <div className="pk-custom adm-nav">{n.custom}</div>}
            {open && n.children && <Rows items={n.children} depth={depth + 1} activeKey={activeKey} values={values} path={path} setPath={setPath} />}
          </React.Fragment>
        );
      })}
    </>
  );
}

const HOME_KEYS = ['pc:dashboard', 'ws:shop_analytics'];

export function PinkMenu({ tree, activeKey = '', values = {}, shopOwner = false, showHome = false, onShop }: {
  tree: PcNode[];
  activeKey?: string;
  values?: Record<string, string | undefined>;
  shopOwner?: boolean;
  /** business users: the HOME card on top */
  showHome?: boolean;
  /** shop owners: open the store admin */
  onShop?: () => void;
}) {
  // Dec 3 2026 4:22 PM (owner: Back from an admin / settings page jumped away): the open bars and the scroll place are
  // kept for this visit, so Back returns to the same spot
  const [path, setPathRaw] = useState<string[]>(() => { try { return JSON.parse(sessionStorage.getItem('rose_pk_path') || '[]'); } catch { return []; } });
  const setPath = (p: string[]) => { setPathRaw(p); try { sessionStorage.setItem('rose_pk_path', JSON.stringify(p)); } catch { /* ignore */ } };
  const boxRef = React.useRef<HTMLDivElement>(null);
  const scroller = () => { let e: HTMLElement | null = boxRef.current; while (e && !(e.scrollHeight > e.clientHeight && /auto|scroll/.test(getComputedStyle(e).overflowY))) e = e.parentElement; return e; };
  useEffect(() => {
    const y = Number(sessionStorage.getItem('rose_pk_y') || 0);
    if (!y) return;
    let stop = () => {}; // 🔒 Jan 1 2027: held until the menu is long enough (keepPlace.ts)
    const t = setTimeout(() => { stop = holdPlace(scroller(), y); }, 60);
    return () => { clearTimeout(t); stop(); };
  }, []);
  const keepY = () => { const sc = scroller(); try { sessionStorage.setItem('rose_pk_y', String(sc?.scrollTop || 0)); } catch { /* ignore */ } };
  const { shop } = useMyShop(shopOwner || showHome);
  const home = tree.filter((n) => HOME_KEYS.includes(n.key));
  const pc = tree.find((n) => n.key === 'pc');
  const rose = tree.filter((n) => !HOME_KEYS.includes(n.key) && !n.children && !n.custom && !n.line);
  const folders = tree.filter((n) => n.key !== 'pc' && (n.children || n.custom));
  // 🔒 Dec 4 2026 11:01 (owner OK, menu_demo): SHOP DASHBOARD lives in MY SHOP; HOME holds only ROSE HOME (no open number box)
  const inShop = shopOwner && onShop ? home.filter((n) => n.key === 'ws:shop_analytics') : [];
  const home2 = home.filter((n) => !inShop.includes(n));
  const homeIn = showHome ? home2 : [];
  const pcRows = [...(showHome ? [] : home2), ...(pc?.children || [])];
  const shopUrl = shop ? 'https://' + (shop.custom_domain && shop.domain_ready ? shop.custom_domain : `${shopSite(shop)}`) : '';
  const head = (icon: React.ReactNode, title: string, right?: React.ReactNode, onClick?: () => void) => (
    <div className="pk-sh" role={onClick ? 'button' : undefined} onClick={onClick} style={onClick ? { cursor: 'pointer' } : undefined}>
      <span className="pk-hi">{icon}</span><span className="flex-1">{title}</span>{right}
    </div>
  );
  const groupTitle = (n: PcNode) => (n.key === 'biz' ? 'Business' : n.key === 'admin' ? 'Admin' : niceTitle(n.title));
  return (
    <div className="pk" ref={boxRef} onClickCapture={keepY}>
      <style>{CSS}</style>
      {shopOwner && onShop && (
        <div className="pk-cd" data-testid="pk-myshop">
          {head(<Store size={18} />, 'My shop',
            shopUrl ? <a className="pk-open" href={shopUrl} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>Open shop <ExternalLink size={11} /></a> : undefined)}
          <button type="button" className="pk-r" onClick={onShop}>
            <span className="pk-i"><Store size={18} /></span><span className="pk-n">01</span><b>{shop?.name || 'Store admin'}</b><em>ADMIN</em><ChevronRight size={16} className="pk-ch" />
          </button>
          {inShop.map((n, i) => <Row key={n.key} n={n} no={String(i + 2).padStart(2, '0')} depth={0} activeKey={activeKey} values={values} onTap={() => n.onPick?.()} />)}
        </div>
      )}
      {showHome && homeIn.length > 0 && (
        <div className="pk-cd" data-testid="pk-home">
          {head(<Home size={18} />, 'Home')}
          <Rows items={homeIn} depth={0} activeKey={activeKey} values={values} path={path} setPath={setPath} />
        </div>
      )}
      <div className="pk-cd">
        {head(<Star size={18} />, 'ROSE')}
        <Rows items={rose} depth={0} activeKey={activeKey} values={values} path={path} setPath={setPath} />
      </div>
      {pcRows.length > 0 && (
        <div className="pk-cd">
          {head(pc?.icon || <Star size={18} />, 'PC')}
          <Rows items={pcRows} depth={0} activeKey={activeKey} values={values} path={path} setPath={setPath} />
        </div>
      )}
      {folders.map((f) => {
        const adminClosed = f.custom && path[0] !== f.key;
        return (
          <div className="pk-cd" key={f.key}>
            {f.custom ? (
              <>
                {head(f.icon, groupTitle(f), <span className="pk-ch" style={{ color: '#94a3b8' }}>{adminClosed ? <ChevronDown size={16} /> : <ChevronUp size={16} />}</span>, () => setPath(adminClosed ? [f.key] : []))}
                {!adminClosed && <div className="pk-custom adm-nav">{f.custom}</div>}
              </>
            ) : (
              <>
                {head(f.icon, groupTitle(f))}
                <Rows items={f.children || []} depth={0} activeKey={activeKey} values={values} path={path} setPath={setPath} />
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
