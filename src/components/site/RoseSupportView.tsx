/**
 * LOCKED (owner, Nov 29 2026 4:30 PM): the ONE ROSE SUPPORT page (approved mockup RoseSupport-demo-4).
 * Shown the SAME everywhere: ROSE → ROSE SUPPORT card, Admin → MYROSEBD.COM card, myrosebd.com/rose-support (demos page
 * card) and myrosebd.com/developers (website "THE DEVELOPERS"). Soft pink page, white cards, slightly round corners.
 *  - top: the developers' banner, "ROSE SUPPORT · We are here to help", then CALL US (line 1, call only, blue) and
 *    WHATSAPP US (line 2, WhatsApp only, green) — owner's rule
 *  - email · website · address
 *  - THE DEVELOPERS: round photo, NAME IN CAPITALS, title, small buttons (WhatsApp / email, else website)
 * Support numbers and address: utils/roseContact.ts. Developers: table developers (Admin → 20 DEVELOPERS).
 * One change there shows in ROSE and on the website at once. Its own file, so nothing else changes it.
 */
import React from 'react';
import { ROSE_CONTACT as C, bdIntl } from '../../utils/roseContact';
import { useDevelopers } from './DevelopersPage';
import { loadBeta } from '../beta/BetaShared';

const ACC = ['#db2777', '#0d9488', '#2563eb', '#d97706'];
const digits = (s: string) => s.replace(/[^\d]/g, '');
const site = (u: string) => (/^https?:\/\//i.test(u) ? u : `https://${u}`);

export const RoseSupportView: React.FC = () => {
  const [group, setGroup] = React.useState('');
  React.useEffect(() => {
    void loadBeta().then((b) => setGroup(b.group)).catch(() => null);
  }, []);
  const devs = useDevelopers();
  const callNo = C.phones[0];
  const waNo = C.phones[1] || C.phones[0];
  const mail = C.emails.find((e) => !e.endsWith('gmail.com')) || C.emails[0];
  const card: React.CSSProperties = { background: '#fff', borderRadius: 14, boxShadow: '0 2px 10px rgba(190,24,93,.07)' };
  const big = (bg: string): React.CSSProperties => ({ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderRadius: 12, color: '#fff', marginTop: 10, textAlign: 'left', background: bg, textDecoration: 'none' });
  const bigIc: React.CSSProperties = { width: 38, height: 38, borderRadius: 10, background: 'rgba(255,255,255,.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 };
  const row = (last: boolean): React.CSSProperties => ({ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 0', borderBottom: last ? 0 : '1px solid #fce7f3', textDecoration: 'none', color: '#0f172a' });
  const rowIc = (b: string): React.CSSProperties => ({ width: 32, height: 32, borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', background: b, fontSize: 14, flexShrink: 0 });
  const small: React.CSSProperties = { display: 'block', fontSize: 9.5, fontWeight: 700, letterSpacing: '.1em', color: '#94a3b8' };
  return (
    <div data-testid="rose-support-view" style={{ background: '#fdf2f8', color: '#0f172a', fontFamily: 'Inter, "Hind Siliguri", system-ui, sans-serif', padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ ...card, overflow: 'hidden', boxShadow: '0 10px 30px rgba(190,24,93,.12)' }}>
        <img src="/team/banner.jpg" alt="ROSE web developers" style={{ width: '100%', height: 'clamp(150px, 28vw, 260px)', objectFit: 'cover', objectPosition: 'center 30%', display: 'block' }} />
        <div style={{ padding: '14px 16px 16px', textAlign: 'center' }}>
          <span style={{ display: 'inline-block', fontSize: 9.5, fontWeight: 800, letterSpacing: '.2em', color: '#be185d', background: '#fce7f3', padding: '4px 10px', borderRadius: 99 }}>ROSE SUPPORT</span>
          <h2 style={{ margin: '8px 0 2px', fontSize: 21, fontWeight: 900 }}>We are here to help</h2>
          <p style={{ margin: 0, fontSize: 12, color: '#64748b' }}>ROSE · your store · plans · payments</p>
          <div style={{ maxWidth: 520, margin: '0 auto' }}>
            <a href={`tel:${callNo}`} data-testid="support-call" style={big('linear-gradient(135deg,#2563eb,#1d4ed8)')}>
              <span style={bigIc}>📞</span>
              <span><span style={{ display: 'block', fontSize: 10, fontWeight: 800, letterSpacing: '.15em', opacity: 0.85 }}>CALL US</span><b style={{ fontSize: 17, letterSpacing: '.03em' }}>{callNo}</b></span>
              <span style={{ marginLeft: 'auto', fontSize: 20 }}>›</span>
            </a>
            <a href={`https://wa.me/${bdIntl(waNo)}`} target="_blank" rel="noreferrer" data-testid="support-whatsapp" style={big('linear-gradient(135deg,#22c55e,#15803d)')}>
              <span style={bigIc}>💬</span>
              <span><span style={{ display: 'block', fontSize: 10, fontWeight: 800, letterSpacing: '.15em', opacity: 0.85 }}>WHATSAPP US</span><b style={{ fontSize: 17, letterSpacing: '.03em' }}>{waNo}</b></span>
              <span style={{ marginLeft: 'auto', fontSize: 20 }}>›</span>
            </a>
          </div>
        </div>
      </div>

      <div style={{ ...card, padding: '4px 14px' }}>
        <a href={`mailto:${mail}`} style={row(false)}><span style={rowIc('#fee2e2')}>✉️</span><span><small style={small}>EMAIL</small><b style={{ fontSize: 13.5 }}>{mail}</b></span></a>
        <a href={`mailto:${C.supportEmail}`} style={row(false)}><span style={rowIc('#dcfce7')}>✉️</span><span><small style={small}>SUPPORT GMAIL</small><b style={{ fontSize: 13.5 }}>{C.supportEmail}</b></span></a>
        <a href={C.url} target="_blank" rel="noreferrer" style={row(false)}><span style={rowIc('#ccfbf1')}>🌐</span><span><small style={small}>WEBSITE</small><b style={{ fontSize: 13.5 }}>{C.site}</b></span></a>
        <div style={row(true)}><span style={rowIc('#fef3c7')}>📍</span><span><small style={small}>ADDRESS</small><b style={{ fontSize: 13.5 }}>{C.address}</b></span></div>
      </div>

      <p style={{ margin: '4px 4px -4px', fontSize: 10, fontWeight: 800, letterSpacing: '.2em', color: '#be185d' }}>THE DEVELOPERS</p>
      {(devs || []).map((d, i) => {
        const c = ACC[i % ACC.length];
        const btns: Array<[string, string, string]> = [];
        if (d.whatsapp) btns.push(['💬', '#22c55e', `https://wa.me/${digits(d.whatsapp)}`]);
        if (d.email) btns.push(['✉', '#ea4335', `mailto:${d.email}`]);
        if (!btns.length && d.website) btns.push(['🌐', '#0f172a', site(d.website)]);
        // Nov 30 (owner): a developer with only a website (MD IMTIAZ KHAN → imtiazcreative.com): the WHOLE card opens it
        const cardLink = !d.whatsapp && !d.email && d.website ? site(d.website) : '';
        return (
          <div key={d.id} id={d.slug || d.id} onClick={cardLink ? () => window.open(cardLink, '_blank', 'noopener') : undefined} role={cardLink ? 'link' : undefined} style={{ ...card, display: 'flex', alignItems: 'center', gap: 12, padding: 12, cursor: cardLink ? 'pointer' : undefined }}>
            <img src={d.photo_url || '/tiya-avatar.png'} alt={d.full_name} style={{ width: 62, height: 62, borderRadius: '50%', objectFit: 'cover', objectPosition: 'top', border: `3px solid ${c}`, flexShrink: 0 }} />
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: 15, fontWeight: 900 }}>{(d.full_name || '').toUpperCase()}</div>
              <div style={{ fontSize: 9.5, fontWeight: 800, letterSpacing: '.08em', color: c }}>{(d.title || 'Web Developer').toUpperCase()}</div>
            </div>
            <div style={{ display: 'flex', gap: 5, flexShrink: 0 }}>
              {btns.map(([ic, bg, href]) => (
                <a key={href} href={href} onClick={(e) => e.stopPropagation()} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" style={{ width: 34, height: 34, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 14, background: bg, textDecoration: 'none' }}>
                  {ic}
                </a>
              ))}
            </div>
          </div>
        );
      })}
      {!devs && <p style={{ textAlign: 'center', fontSize: 12, color: '#94a3b8' }}>Loading…</p>}
      {/* LOCKED (owner, Nov 30 — approved Beta-mockup): the Messenger tester group, only when its link is set in Admin › 24 BETA & UPDATE */}
      {group && (
        <a href={group} target="_blank" rel="noreferrer" style={{ display: 'block', textAlign: 'center', background: '#2563eb', color: '#fff', borderRadius: 12, padding: '13px 10px', fontWeight: 800, fontSize: 12.5, letterSpacing: '.06em', textDecoration: 'none' }}>
          👥 JOIN ROSE BETA TESTERS (MESSENGER) ›
        </a>
      )}
    </div>
  );
};
