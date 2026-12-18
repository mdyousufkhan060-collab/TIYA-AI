/**
 * 🔒 Dec 18 2026 (owner MD YOUSUF KHAN OK, Logos-fast-connect-mockup: "অরজিনাল যে অফিসের লোগো গুলো"): ONE place for the
 * companies' own logos (public/brand/social/*.png, public/brand/google.svg). Every page that shows WhatsApp, Facebook,
 * Messenger, Instagram, YouTube, TikTok or Google uses this, never a letter or symbol. Website chat and Email have no
 * company logo, so they keep a neat coloured tile. If a file ever fails to load, the tile shows instead. Own file.
 */
import React, { useState } from 'react';

export type BrandKey = 'whatsapp' | 'facebook' | 'messenger' | 'instagram' | 'youtube' | 'tiktok' | 'google' | 'website' | 'email';

const SRC: Partial<Record<BrandKey, string>> = {
  whatsapp: '/brand/social/whatsapp.png',
  facebook: '/brand/social/facebook.png',
  messenger: '/brand/social/messenger.png',
  instagram: '/brand/social/instagram.png',
  youtube: '/brand/social/youtube.png',
  tiktok: '/brand/social/tiktok.png',
  google: '/brand/google.svg',
};
const TILE: Record<BrandKey, [string, string]> = {
  whatsapp: ['#25d366', '✆'], facebook: ['#1877f2', 'f'], messenger: ['#8b5cf6', 'ϟ'], instagram: ['#e1306c', '◎'],
  youtube: ['#ff0033', '▶'], tiktok: ['#111827', '♪'], google: ['#4285f4', 'G'], website: ['#0d9488', '◍'], email: ['#f59e0b', '✉'],
};
export const BRAND_NAME: Record<BrandKey, string> = {
  whatsapp: 'WhatsApp', facebook: 'Facebook', messenger: 'Messenger', instagram: 'Instagram', youtube: 'YouTube',
  tiktok: 'TikTok', google: 'Google', website: 'Website', email: 'Email',
};

/** the logo as a round picture (size px). `ring` adds a thin border, e.g. on a coloured header. */
export const BrandLogo: React.FC<{ k: BrandKey | string; size?: number; ring?: string; className?: string; style?: React.CSSProperties }> = ({ k, size = 24, ring, className, style }) => {
  const key = (k === 'facebook_comment' ? 'facebook' : k) as BrandKey;
  const [bad, setBad] = useState(false);
  const src = SRC[key];
  const box: React.CSSProperties = { width: size, height: size, borderRadius: '50%', flex: 'none', border: ring ? `2px solid ${ring}` : undefined, ...style };
  if (src && !bad) {
    return <img src={src} alt={BRAND_NAME[key] || ''} width={size} height={size} loading="lazy" draggable={false} onError={() => setBad(true)}
      className={className} style={{ ...box, objectFit: 'contain', background: key === 'google' ? '#fff' : undefined, padding: key === 'google' ? Math.round(size * 0.12) : undefined, boxSizing: 'border-box' }} />;
  }
  const [bg, g] = TILE[key] || ['#64748b', '•'];
  return <span aria-label={BRAND_NAME[key] || ''} className={className} style={{ ...box, display: 'inline-grid', placeItems: 'center', background: bg, color: '#fff', fontWeight: 900, fontSize: Math.round(size * 0.48), lineHeight: 1 }}>{g}</span>;
};
