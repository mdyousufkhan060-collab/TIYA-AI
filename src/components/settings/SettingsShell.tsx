import { AccountCard } from '../ui/AccountCard';
import React from 'react';
import { BarInfo } from './BarInfo';
import { helpForTitle } from '../../utils/barHelp';
import { usePanelLight } from '../../hooks/usePanelLight';
import {
  Bot,
  Activity,
  BarChart3,
  Bell,
  BookOpen,
  Briefcase,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Code2,
  Crown,
  FileText,
  Gift,
  HelpCircle,
  KeyRound,
  Languages,
  LayoutDashboard,
  ListChecks,
  Lock,
  LogIn,
  Mail,
  MessageSquare,
  Mic,
  Package,
  Percent,
  Plug,
  Quote,
  Receipt,
  ScrollText,
  Server,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Store,
  ShoppingBag,
  Eye,
  UserCog,
  MonitorCog,
  Trash2,
  Truck,
  User,
  Users,
  Video,
  Wallet,
  Wrench,
  Flag,
  ClipboardCheck,
  BadgeCheck,
  Youtube,
  Globe,
  AtSign,
  ToggleRight,
  Star,
  MessageSquareText,
} from 'lucide-react';

/** Small logo for each bar, picked from its title (shown next to the number). */
const BAR_ICONS: Array<[RegExp, React.ElementType, string]> = [
  [/SITE REVIEWS/, Star, '#fbbf24'],
  [/ADMIN SMS/, MessageSquareText, '#22d3ee'],
  [/^AUTO-PILOT$/, Bot, '#ec4899'],
  [/^WEBSITE ADMIN$/, MonitorCog, '#14b8a6'],
  [/^MY SHOP$/, ShoppingBag, '#22c55e'],
  [/^CUSTOMER VIEW$/, Eye, '#38bdf8'],
  [/^MY STAFF$/, UserCog, '#a78bfa'],
  [/SUPPORT ID/, BadgeCheck, '#2dd4bf'],
  [/ALERT/, Bell, '#fbbf24'],
  [/ALL STORES|DEMO STORES|NEW STORE/, Store, '#22d3ee'],
  [/^MYROSEBD\.COM$/, Sparkles, '#2dd4bf'],
  [/^ROSE$/, Sparkles, '#f472b6'],
  [/BUSINESS INFO/, BadgeCheck, '#22c55e'],
  [/MY DETAILS/, User, '#c4b5fd'],
  [/SOCIAL/, AtSign, '#f472b6'],
  [/MY STORE/, Store, '#22c55e'],
  [/DOMAIN/, Globe, '#0891b2'],
  [/WHATSAPP|MESSENGER/, MessageSquare, '#22c55e'],
  [/AI KEY|BILLING/, KeyRound, '#fbbf24'],
  [/WEBSITE BUILDER/, Globe, '#22d3ee'],
  [/WEBSITE ACCESS/, AtSign, '#60a5fa'],
  [/SITE SWITCH/, ToggleRight, '#34d399'],
  [/ABOUT|GUIDE|HOW TO/, BookOpen, '#38bdf8'],
  [/HEALTH/, Activity, '#34d399'],
  [/CONNECTION|API PROVIDER/, Plug, '#a78bfa'],
  [/VOICE|MIC|SPEECH/, Mic, '#f472b6'],
  [/LANGUAGE|DIALECT/, Languages, '#60a5fa'],
  [/PERSONALITY|EMOTION/, Sparkles, '#f9a8d4'],
  [/PHONE/, Smartphone, '#22d3ee'],
  [/CHATS|MEMORY|INBOX/, MessageSquare, '#93c5fd'],
  [/PREMIUM|PLANS|PRICE/, Crown, '#fbbf24'],
  [/WORKSPACE/, Briefcase, '#f59e0b'],
  [/REPORT|FEEDBACK/, Flag, '#fb7185'],
  [/IMTIAZ|CHECKLIST|TASK LIST/, ClipboardCheck, '#2dd4bf'],
  [/STORE READINESS|POLICY/, BadgeCheck, '#22c55e'],
  [/TUTORIAL|YOUTUBE/, Youtube, '#ef4444'],
  [/ADMIN GUIDE|GUIDE/, BookOpen, '#38bdf8'],
  [/PRIVACY|SECURITY/, ShieldCheck, '#34d399'],
  [/BUSINESS/, Store, '#f59e0b'],
  [/DEVELOPER TOOLS/, Wrench, '#94a3b8'],
  [/ACCOUNT|PROFILE|DEVELOPER/, User, '#c4b5fd'],
  [/DASHBOARD|OVERVIEW/, LayoutDashboard, '#a78bfa'],
  [/USERS|CUSTOMER|TEAM/, Users, '#60a5fa'],
  [/GIVE PREMIUM|GIFT/, Gift, '#f472b6'],
  [/PAYMENT|INCOME|EXPENSE/, Wallet, '#34d399'],
  [/LOGIN/, LogIn, '#93c5fd'],
  [/NOTIFY|NOTIFICATION/, Bell, '#fbbf24'],
  [/MOTIVATION/, Quote, '#f9a8d4'],
  [/DEVELOPER TOOLS|TOOLS/, Wrench, '#94a3b8'],
  [/LOG|ACTIVITY/, ScrollText, '#94a3b8'],
  [/DELETE/, Trash2, '#fb7185'],
  [/PRODUCT/, Package, '#a78bfa'],
  [/ORDER/, ShoppingCart, '#60a5fa'],
  [/APPROVAL/, ClipboardList, '#fbbf24'],
  [/DISCOUNT/, Percent, '#f472b6'],
  [/FAQ/, HelpCircle, '#38bdf8'],
  [/COURIER|DELIVERY/, Truck, '#fb923c'],
  [/AI REPLY|REPLY/, KeyRound, '#2dd4bf'],
  [/TASK/, ListChecks, '#34d399'],
  [/CONTENT|VIDEO/, Video, '#f472b6'],
  [/WRITER/, FileText, '#e879f9'],
  [/NOTES/, FileText, '#93c5fd'],
  [/ROUTINE/, CalendarDays, '#60a5fa'],
  [/TEST/, BarChart3, '#a78bfa'],
  [/MODE/, Sparkles, '#2dd4bf'],
  [/EMAIL/, Mail, '#93c5fd'],
  [/RECEIPT|INVOICE/, Receipt, '#34d399'],
  [/SERVER|SYSTEM/, Server, '#94a3b8'],
  [/CODE/, Code2, '#94a3b8'],
];

/** colour and icon of a bar from its title (admin-style bars) */
export function barLook(title: string): { Icon: React.ElementType | null; color: string } {
  const t = title.toUpperCase();
  const hit = BAR_ICONS.find(([re]) => re.test(t));
  return hit ? { Icon: hit[1], color: hit[2] } : { Icon: null, color: '#2dd4bf' };
}

/** LOCKED (Nov 30): a coloured group title over bars, the same as the Admin groups */
export const BarGroup: React.FC<{ title: string; color: string; count?: number; children: React.ReactNode }> = ({ title, color, count, children }) => (
  <section>
    <div className="rose-grp" style={{ ['--g' as string]: color }}>
      <span className="rg-tag">{title}</span>
      <span className="rg-line" />
      {count !== undefined && <span className="rg-n">{String(count).padStart(2, '0')}</span>}
    </div>
    <div className="flex flex-col gap-1.5">{children}</div>
  </section>
);

export function barIcon(title: string): React.ReactNode {
  const t = title.toUpperCase();
  const hit = BAR_ICONS.find(([re]) => re.test(t));
  if (!hit) return null;
  const [, Icon, color] = hit;
  return (
    <span
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] text-white"
      style={{
        background: `linear-gradient(135deg, ${color}, ${color}99)`,
        boxShadow: `0 4px 14px -4px ${color}, inset 0 1px 0 rgba(255,255,255,0.35)`,
      }}
    >
      <Icon className="h-[17px] w-[17px] drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)]" strokeWidth={2.2} />
    </span>
  );
}

interface SettingsShellProps {
  title: string;
  onBack: () => void;
  rightAction?: React.ReactNode;
  children: React.ReactNode;
}

export const SettingsShell: React.FC<SettingsShellProps> = ({
  title,
  onBack,
  rightAction,
  children,
}) => {
  const [light] = usePanelLight();
  return (
    <div className={`flex min-h-0 flex-1 flex-col ${light ? 'adm-light bg-[#05070B]' : ''}`}>
      <header className="flex shrink-0 items-center justify-between border-b border-slate-200 px-2 pt-[env(safe-area-inset-top)] [min-height:calc(3rem+env(safe-area-inset-top))] dark:border-white/[0.08]">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          data-testid="settings-back-button"
          className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl px-2 text-teal-600 transition-colors hover:bg-slate-100 dark:text-teal-400 dark:hover:bg-white/[0.06]"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <h1 className="font-display truncate px-2 text-xs font-semibold tracking-wider text-slate-900 uppercase dark:text-[#F4F5F7]">
          {title}
        </h1>

        <div className="flex min-w-[40px] justify-end pr-1">{rightAction}</div>
      </header>

      <div className="one-layer tiya-scroll rose-grid-bg flex-1 overflow-y-auto px-3.5 py-3">
        {/* LOCKED (Nov 30): ℹ️ এই বারে কী করবেন (BarInfo.tsx, text in utils/barHelp.ts) */}
        <BarInfo id={`t.${title}`} help={helpForTitle(title)} />
        {children}
        {/* LOCKED (owner, Nov 30 7:36 PM): the Gmail account card under the bars of every inner page (AccountCard.tsx) */}
        <AccountCard />
      </div>
    </div>
  );
};

interface SettingsBarProps {
  badge?: string | React.ReactNode;
  title: string;
  value?: string;
  locked?: boolean;
  onClick: () => void;
  testId?: string;
  hideChevron?: boolean;
  tone?: 'default' | 'danger' | 'accent';
  /** a small picture in place of the bar's icon */
  iconSrc?: string;
}

export const SettingsBar: React.FC<SettingsBarProps> = ({
  badge,
  title,
  value,
  locked = false,
  onClick,
  testId,
  hideChevron = false,
  tone = 'default',
  iconSrc,
}) => {
  // LOCKED (owner, Nov 30 — approved demo AllBars-demo): the Admin bar look for every ROSE bar (styles: .rose-bar)
  const look = barLook(title);
  const color = tone === 'danger' ? '#fb7185' : look.color;
  const Icon = look.Icon;
  return (
    <button
      type="button"
      onClick={onClick}
      data-testid={testId}
      className={`rose-bar ${tone === 'accent' ? 'on' : ''}`}
      style={{ ['--c' as string]: color }}
    >
      <i className="rb-c1" />
      <i className="rb-c2" />
      {badge !== undefined && <span className="rb-no">{badge}</span>}
      <span className="rb-ic">{iconSrc ? <img src={iconSrc} alt="" /> : Icon ? <Icon size={18} strokeWidth={2} /> : <ChevronRight size={16} />}</span>
      <span className="rb-t">{title}</span>
      {value && <span className="rb-v">{value}</span>}
      {locked ? <Lock className="h-3.5 w-3.5 shrink-0 text-amber-500/80" aria-label="Locked" /> : !hideChevron && <ChevronRight size={18} className="rb-ch" />}
    </button>
  );
};

/** LOCKED (owner, Nov 30 — approved demo Sidebar-demo): an information row (name + value, no click) in the same bar look */
export const InfoRow: React.FC<{ n?: number | string; label: string; value: React.ReactNode; color?: string; valueColor?: string; testId?: string }> = ({ n, label, value, color, valueColor, testId }) => {
  const c = color || barLook(label).color;
  return (
    <div className="rose-bar" data-testid={testId} style={{ ['--c' as string]: c }}>
      <i className="rb-c1" />
      <i className="rb-c2" />
      {n !== undefined && <span className="rb-no">{typeof n === 'number' ? String(n).padStart(2, '0') : n}</span>}
      <span className="rb-t">{label}</span>
      <span className="rb-v" style={{ fontSize: 12, color: valueColor || c, maxWidth: 220 }}>{value}</span>
    </div>
  );
};

interface SettingsToggleBarProps {
  badge?: string | React.ReactNode;
  title: string;
  value?: string;
  checked: boolean;
  onToggle: () => void;
  ariaLabel?: string;
  testId?: string;
}

export const SettingsToggleBar: React.FC<SettingsToggleBarProps> = ({
  badge,
  title,
  value,
  checked,
  onToggle,
  ariaLabel,
  testId,
}) => {
  return (
    <div className="rose-bar" style={{ ['--c' as string]: barLook(title).color }}>
      <i className="rb-c1" />
      <i className="rb-c2" />
      {badge !== undefined && <span className="rb-no">{badge}</span>}
      <span className="rb-t">{title}</span>

      {value && (
        <span className="max-w-[90px] shrink-0 truncate text-[10px] font-medium text-slate-400 dark:text-slate-500">
          {value}
        </span>
      )}

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={ariaLabel || `Toggle ${title}`}
        data-testid={testId}
        onClick={onToggle}
        className={`relative h-6 w-10 shrink-0 rounded-full transition-colors ${
          checked ? 'bg-teal-600' : 'bg-slate-300 dark:bg-white/15'
        }`}
      >
        <span
          className={`block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
};

interface SettingsSelectBarProps {
  badge?: string;
  title: string;
  /** small grey text on the right, e.g. native language name */
  value?: string;
  selected: boolean;
  disabled?: boolean;
  onSelect: () => void;
  testId?: string;
}

/** Same look as SettingsBar, used for "pick one" lists (personality, language...). */
export const SettingsSelectBar: React.FC<SettingsSelectBarProps> = ({
  badge,
  title,
  value,
  selected,
  disabled = false,
  onSelect,
  testId,
}) => (
  <button
    type="button"
    onClick={onSelect}
    disabled={disabled}
    aria-pressed={selected}
    data-testid={testId}
    className={`rose-bar ${selected ? 'on' : ''}`}
    style={{ ['--c' as string]: '#2dd4bf' }}
  >
    <i className="rb-c1" />
    <i className="rb-c2" />
    {badge !== undefined && <span className="rb-no">{badge}</span>}
    <span className="rb-t">{title}</span>
    {value && (
      <span className="max-w-[115px] shrink-0 truncate text-[10.5px] font-semibold text-teal-700 dark:font-medium dark:text-slate-500">
        {value}
      </span>
    )}
    {disabled ? (
      <Lock className="h-3.5 w-3.5 shrink-0 text-amber-500/80" aria-label="Locked" />
    ) : selected ? (
      <Check className="h-4 w-4 shrink-0 text-teal-500 dark:text-teal-400" />
    ) : (
      <span className="h-4 w-4 shrink-0 rounded-full border border-slate-300 dark:border-white/20" aria-hidden="true" />
    )}
  </button>
);
