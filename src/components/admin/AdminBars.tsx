/**
 * 🔒 Dec 30 2026 10:32 (owner: "উপরে বার তৈরি করো এক সিরিয়ালে লম্বা করে … চাপ দিলে শুধু ওই তথ্যটাই আসবে"): ONE look for every main admin page that has
 * several parts. The parts stand as bars in one row on top (icon · name · number); only the chosen part is shown under them. The chosen bar is remembered
 * while the app is open, so coming back from another page lands on the same bar. Used by AdminMerged, AdminStacked, 5.1 Team and 2.1 Customers.
 */
import React, { useState } from 'react';
import { Activity, BarChart3, Bell, Bot, Box, Brain, Clapperboard, ClipboardList, Code2, CreditCard, Eye, FileText, Gift, GraduationCap, Globe, HeartPulse, Image, Inbox, Info, KeyRound, Link2, ListChecks, LogIn, Megaphone, MessageCircle, MessageSquare, Phone, Quote, Rocket, Settings, SquareCheck, Star, Store, Target, Trash2, User, Users, UsersRound, Wallet, Wrench } from 'lucide-react';
import { BrandLogo } from '../brand/BrandLogo';
import '../../styles/admin-board.css';

export type Bar = { t: string; el?: React.ReactNode; s?: string; n?: number | string | null; hot?: boolean; logo?: string };

const IC: Record<string, React.ComponentType<{ size?: number }>> = {
  INCOME: Wallet, 'TO APPROVE': SquareCheck, BILLS: FileText, 'CREDIT PACKAGES': CreditCard, 'PAYMENT NUMBERS': Phone, 'AI MODELS': Bot, 'AI KEY & BILLING': KeyRound, 'GIFT CODES': Gift, 'LIFETIME GIFT': Star,
  ALL: UsersRound, BUSINESS: Wallet, PERSONAL: User, STUDENT: GraduationCap, SHOPS: Store, 'WEBSITE PLANS': Globe, LOGINS: LogIn, 'DELETE REQUESTS': Trash2,
  'ALL GMAIL': UsersRound, 'PAYMENTS TO CHECK': SquareCheck, 'PLAN PRICES': CreditCard, '1-YEAR OFFER': Gift, 'AUTO PAYMENT': MessageSquare,
  'ALL STORES': Store, ALERTS: Bell, 'AUTO-PILOT': Bot, 'DEMO STORES': Box, 'SUPPORT ID': KeyRound, 'OPEN SHOP ADMIN': KeyRound, 'SITE STUDIO': Image, 'ALL SHOP REVIEWS': Star,
  INBOX: Inbox, 'MY ROSE BD · CONNECT': Link2, "SHOPS' INBOXES": MessageSquare, 'MYROSEBD.COM CHATS': MessageCircle, 'LIVE NOW': Activity, 'SHOP VISITORS': Eye, 'MYROSEBD.COM': Globe,
  CAMPAIGNS: Megaphone, LEADS: Users, 'OTHER SITES': Link2, SWITCHES: Settings, 'BUSINESS INFO': Info, 'CONTACT PAGE': Phone, 'SHOPS BANNER': Image, REVIEWS: Star, DEVELOPERS: Code2, 'SETUP CODE': Code2,
  OVERVIEW: Info, ROSE: Star, WEBSITE: Globe, 'AI KEY': KeyRound, PAYMENTS: Wallet, MESSAGE: MessageCircle, CONNECTIONS: Link2,
  'SHOPS · WEBSITE PLANS': Store, 'ROSE PREMIUM · AI CREDITS': Star, 'ROSE BUSINESS · 1 YEAR': Wallet, KEYS: KeyRound, 'COST & PROFIT': BarChart3, 'ROSE LIVE FILES': FileText,
  'WHERE IT CAME FROM': Target, 'TOP CUSTOMERS': Users, 'EVERY YEAR': BarChart3, 'EVERY PAYMENT': ClipboardList,
  PLAN: CreditCard, INVOICES: FileText, 'GIVE PLAN': Gift, // a shop's own page (2.2)
  ACTIVITY: Activity, 'NEEDS YOU': Bell, SCORES: BarChart3, IDEAS: Star, 'MIRA CHECK': SquareCheck, 'STUDY BRAIN': Brain, 'IMTIAZ LIST': ListChecks, 'NOTIFY ALL': Bell, 'ADMIN SMS': MessageSquare, MOTIVATION: Quote, 'TUTORIAL VIDEOS': Clapperboard,
  'AI HEALTH': HeartPulse, REPORTS: ClipboardList, 'DEVELOPER TOOLS': Wrench, 'BETA & UPDATE': Rocket, 'STORE READINESS': ListChecks, ANALYSIS: BarChart3, PIXEL: Target,
};
const LOGO: Record<string, string> = { FACEBOOK: 'facebook', TIKTOK: 'tiktok', GOOGLE: 'google' };
const kept: Record<string, string> = {};

export const AdminBars: React.FC<{ id: string; bars: Bar[]; start?: number; /** a second row inside a page: thinner */ small?: boolean; /** the page itself shows the chosen part (a Gmail's page) */ value?: string; onPick?: (t: string) => void }> = ({ id, bars, start, small, value, onPick }) => {
  const [on, setOn] = useState<string>(() => (start ? bars[start]?.t : bars.some((b) => b.t === kept[id]) ? kept[id] : bars[0]?.t) || '');
  const cur = bars.find((b) => b.t === (value ?? on)) || bars[0];
  return (
    <div className={`abb ${small ? 'abb-sm' : ''}`} data-testid={`bars-${id}`}>
      <div className="abb-row" role="tablist" style={{ '--n': bars.length } as React.CSSProperties}>
        {bars.map((b) => {
          const name = b.t.toUpperCase(), I = IC[name] || Box;
          return (
            <button key={b.t} type="button" role="tab" aria-selected={b === cur} className={b === cur ? 'on' : ''} onClick={() => { if (onPick) return onPick(b.t); kept[id] = b.t; setOn(b.t); }} title={b.s || b.t}>
              <span className="abb-ic">{b.logo || LOGO[name] ? <BrandLogo k={b.logo || LOGO[name]} size={26} /> : <I size={20} />}</span>
              <span className="abb-t">{name}</span>
              {b.n != null && b.n !== '' && <i className={b.hot && Number(b.n) > 0 ? 'hot' : ''}>{b.n}</i>}
            </button>
          );
        })}
      </div>
      {cur?.s && <p className="abb-note">{cur.s}</p>}
      {!onPick && <div key={cur?.t} className="abb-body">{cur?.el}</div>}
    </div>
  );
};
