import { ConnectMySite } from '../premium/ConnectSites';
import { fillPrivate } from '../../lib/storePrivate';
import { StoreAdminLink } from '../premium/StoreAdminLink';
import { MetaAdsBox } from './MetaAdsBox';
import { ShopDashboard } from './ShopDashboard';
import { PageInbox } from '../team/PageInbox';
import { BusinessInbox } from './BusinessInbox';
import { BizAccordion, type AccItem } from './BizAccordion';
import { TeamLive } from '../team/TeamLive';
import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Circle, Loader2 } from 'lucide-react';
import { ChannelConnect, CourierConnect } from './BusinessConnect';
import { supabase } from '../../lib/supabase';
import { TeamIdeas } from '../team/TeamIdeas';
import { BarInfo } from '../settings/BarInfo';
import { helpForTitle } from '../../utils/barHelp';
import { BarGroup, SettingsBar, SettingsSelectBar, SettingsShell } from '../settings/SettingsShell';
import { CrudConfig, CrudSection, CrudField, SingleRowForm } from './CrudSection';
import { refreshModeContext } from '../../utils/modeContext';
import { WriterPanel } from '../desktop/WriterPanel';
import { CustomerCheck } from './CustomerCheck';
import { TutorialStrip } from '../TutorialVideos';
import { SiteProfile, StorePanel } from './StorePanel';
import { AdminBrandPage } from '../admin/AdminBrandPage';
import { DomainAccess } from './DomainAccess';
import { NeedsYou } from '../team/NeedsYou'; // 🔒 Dec 30 2026 (owner OK)
import { TeamScores } from '../team/TeamScores';
import { TEAM_TABS, ViewTabs, parseTabs } from './ViewTabs'; // Dec 18 2026 (owner OK): one bar → its pages as tabs

type Mode = 'personal' | 'student' | 'business';

interface WorkspacePageProps {
  userId: string;
  mode: Mode | null;
  isMinor: boolean;
  onBack: () => void;
  /** reload the profile after the mode changes */
  onModeChanged: () => void;
  /** open a section directly (ROSE voice/chat navigation), e.g. "products" */
  subpage?: string | null;
  /** PC (approved demo Nav-A): list of the group on the left, the chosen bar's page on the right */
  pcSplit?: boolean;
  /** admin: every Personal, Student and Business section at once */
  allModes?: boolean;
  /** website owners: 02 MYROSEBD.COM BUSINESS opens ROSE's own Settings bars */
  onOpenRoseSettings?: () => void;
}

// ---------- Personal / Student tables ----------
const TASKS: CrudConfig = {
  table: 'user_tasks',
  title: 'TASKS & REMINDERS',
  titleKey: 'title',
  subKey: 'due_at',
  badgeKey: 'done',
  orderBy: { column: 'created_at', ascending: false },
  emptyText: 'No tasks yet. Tap ADD NEW, or tell ROSE "remind me…".',
  fields: [
    { key: 'title', label: 'TASK', type: 'text', required: true, placeholder: 'e.g. Pay electricity bill' },
    { key: 'notes', label: 'NOTES', type: 'textarea' },
    { key: 'due_at', label: 'DUE', type: 'datetime' },
    { key: 'remind_at', label: 'REMIND AT', type: 'datetime' },
    { key: 'done', label: 'DONE', type: 'bool', defaultValue: false },
  ],
};

const CONTENT: CrudConfig = {
  table: 'content_items',
  title: 'CONTENT STUDIO',
  titleKey: 'title',
  subKey: 'hashtags',
  badgeKey: 'platform',
  emptyText: 'Save video titles, captions, hashtags and scripts here. Ask ROSE in chat to write them.',
  fields: [
    {
      key: 'platform',
      label: 'PLATFORM',
      type: 'select',
      options: ['youtube', 'facebook', 'tiktok', 'instagram', 'other'].map((v) => ({ value: v, label: v.toUpperCase() })),
    },
    { key: 'title', label: 'TITLE', type: 'text', required: true },
    { key: 'caption', label: 'CAPTION', type: 'textarea' },
    { key: 'description', label: 'DESCRIPTION', type: 'textarea' },
    { key: 'hashtags', label: 'HASHTAGS', type: 'text', placeholder: '#tiya #ai' },
    { key: 'script', label: 'SCRIPT', type: 'textarea' },
    {
      key: 'status',
      label: 'STATUS',
      type: 'select',
      defaultValue: 'draft',
      options: ['draft', 'ready', 'published'].map((v) => ({ value: v, label: v.toUpperCase() })),
    },
  ],
};

const NOTES: CrudConfig = {
  table: 'study_notes',
  title: 'NOTES',
  titleKey: 'title',
  subKey: 'subject',
  badgeKey: 'chapter',
  emptyText: 'No notes yet. Ask ROSE to summarise a chapter, then save it here.',
  fields: [
    { key: 'subject', label: 'SUBJECT', type: 'text', placeholder: 'e.g. Physics' },
    { key: 'chapter', label: 'CHAPTER', type: 'text' },
    { key: 'title', label: 'TITLE', type: 'text', required: true },
    { key: 'content', label: 'NOTE', type: 'textarea' },
  ],
};

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const ROUTINE: CrudConfig = {
  table: 'study_routines',
  title: 'STUDY ROUTINE',
  titleKey: 'subject',
  subKey: 'start_time',
  badgeKey: 'day_of_week',
  orderBy: { column: 'day_of_week', ascending: true },
  emptyText: 'Build your weekly study routine.',
  fields: [
    { key: 'day_of_week', label: 'DAY', type: 'select', required: true, options: DAYS.map((d, i) => ({ value: String(i), label: d })) },
    { key: 'subject', label: 'SUBJECT', type: 'text', required: true },
    { key: 'start_time', label: 'START', type: 'time' },
    { key: 'end_time', label: 'END', type: 'time' },
    { key: 'note', label: 'NOTE', type: 'text' },
  ],
};

const TESTS: CrudConfig = {
  table: 'practice_tests',
  title: 'PRACTICE TESTS',
  titleKey: 'title',
  subKey: 'subject',
  badgeKey: 'score',
  emptyText: 'Keep your MCQ / test scores here. Ask ROSE "give me 10 MCQ on …" in chat.',
  fields: [
    { key: 'subject', label: 'SUBJECT', type: 'text' },
    { key: 'title', label: 'TEST NAME', type: 'text', required: true },
    { key: 'score', label: 'SCORE', type: 'number' },
    { key: 'total', label: 'OUT OF', type: 'number' },
  ],
};

// ---------- Business tables ----------
// LOCKED (owner, Nov 30 2026 8:05 AM): every box has a short numbered Bengali hint inside it (the label above stays
// English). The hint is a placeholder, so it disappears by itself as soon as the owner types. The numbers match the
// BUSINESS PROFILE tutorial video.
const BUSINESS_FIELDS: CrudField[] = [
  { key: 'name', label: 'BUSINESS NAME', type: 'text', required: true, placeholder: '১. আপনার দোকান বা ব্যবসার নাম' },
  { key: 'category', label: 'CATEGORY', type: 'text', placeholder: '২. কী ধরনের ব্যবসা (যেমন: কাপড়ের দোকান)' },
  { key: 'description', label: 'DESCRIPTION', type: 'textarea', placeholder: '৩. আপনার ব্যবসা নিয়ে ২–৩ লাইন: কী বিক্রি করেন, কাদের জন্য' },
  { key: 'owner_name', label: 'OWNER FULL NAME', type: 'text', required: true, placeholder: '৪. মালিকের পুরো নাম' },
  { key: 'owner_email', label: 'OWNER EMAIL (GMAIL)', type: 'text', required: true, placeholder: '৫. মালিকের Gmail (এখানে YES / NO মেইল যাবে)' },
  { key: 'phone', label: 'MOBILE NUMBER', type: 'text', required: true, placeholder: '৬. মোবাইল নম্বর (01XXXXXXXXX)' },
  { key: 'whatsapp', label: 'WHATSAPP NUMBER', type: 'text', placeholder: '৭. WhatsApp নম্বর' },
  { key: 'address', label: 'FULL ADDRESS', type: 'textarea', placeholder: '৮. দোকান বা অফিসের পুরো ঠিকানা' },
  { key: 'city', label: 'CITY / DISTRICT', type: 'text', placeholder: '৯. শহর বা জেলা (যেমন: Dhaka)' },
  { key: 'postcode', label: 'POST CODE', type: 'text', placeholder: '১০. পোস্ট কোড (যেমন: 1236)' },
  { key: 'emergency_phone', label: 'EMERGENCY PHONE (WE CALL THIS IF NEEDED)', type: 'text', placeholder: '১১. জরুরি দরকারে যে নম্বরে কল করা যাবে' },
  { key: 'notify_email', label: 'REPORT EMAIL (GMAIL FOR TEAM REPORTS)', type: 'text', placeholder: '১২. রিপোর্ট পাওয়ার Gmail (মালিকেরটাও দিতে পারেন)' },
  { key: 'email_reports', label: 'EMAIL ME TEAM REPORTS', type: 'bool', defaultValue: true },
  { key: 'website', label: 'WEBSITE', type: 'text', placeholder: '১৩. ওয়েবসাইটের লিংক (থাকলে)' },
  { key: 'facebook_page', label: 'FACEBOOK PAGE', type: 'text', placeholder: '১৪. ফেসবুক পেজের লিংক' },
  { key: 'instagram', label: 'INSTAGRAM', type: 'text', placeholder: '১৫. Instagram লিংক (থাকলে)' },
  { key: 'delivery_info', label: 'DELIVERY INFORMATION', type: 'textarea', placeholder: '১৬. ডেলিভারি: কোথায়, কত দিনে, চার্জ কত (ঢাকা / ঢাকার বাইরে)' },
  { key: 'payment_methods', label: 'PAYMENT METHODS', type: 'text', placeholder: '১৭. টাকা নেন কীভাবে (bKash, Nagad, ক্যাশ অন ডেলিভারি)' },
  { key: 'return_policy', label: 'RETURN & REFUND POLICY', type: 'textarea', placeholder: '১৮. ফেরত বা টাকা ফেরতের নিয়ম' },
  { key: 'support_info', label: 'CUSTOMER SUPPORT INFO', type: 'textarea', placeholder: '১৯. গ্রাহক কোথায় যোগাযোগ করবে (নম্বর, ইমেইল, সময়)' },
  { key: 'business_rules', label: 'BUSINESS RULES', type: 'textarea', placeholder: '২০. ROSE ও মিরা কী করবে আর কী করবে না (ছাড়, প্রতিশ্রুতি)' },
  { key: 'communication_style', label: 'REPLY STYLE WITH CUSTOMERS', type: 'text', placeholder: '২১. গ্রাহকের সাথে কীভাবে কথা বলবে (যেমন: ভদ্র, ছোট, বাংলায়)' },
  { key: 'logo_url', label: 'LOGO LINK', type: 'text', placeholder: '২২. লোগোর ছবির লিংক (থাকলে)' },
];

// website owners: the shop's details come from the website; only these two are asked here
const OWNER_CONTACT_FIELDS: CrudField[] = [
  { key: 'emergency_phone', label: 'EMERGENCY PHONE (ROSE ASKS YOU HERE FOR REFUNDS AND BIG DISCOUNTS)', type: 'text' },
  { key: 'notify_email', label: 'REPORT EMAIL (GMAIL FOR APPROVALS AND REPORTS)', type: 'text' },
];

const AI_FIELDS: CrudField[] = [
  { key: 'auto_reply', label: 'AI AUTO REPLY', type: 'bool', defaultValue: false },
  { key: 'whatsapp_auto', label: 'WHATSAPP AUTO REPLY', type: 'bool', defaultValue: false },
  { key: 'messenger_auto', label: 'MESSENGER AUTO REPLY', type: 'bool', defaultValue: false },
  { key: 'email_auto', label: 'EMAIL AUTO REPLY', type: 'bool', defaultValue: false },
  { key: 'business_hours_only', label: 'REPLY ONLY IN BUSINESS HOURS', type: 'bool', defaultValue: false },
  { key: 'welcome_message', label: 'WELCOME MESSAGE', type: 'textarea' },
  { key: 'away_message', label: 'AWAY MESSAGE', type: 'textarea' },
  { key: 'max_discount_percent', label: 'MAX DISCOUNT %', type: 'number', defaultValue: 0 },
  { key: 'discount_needs_approval', label: 'DISCOUNT NEEDS MY APPROVAL', type: 'bool', defaultValue: true },
  { key: 'ai_can_confirm_orders', label: 'AI CAN CONFIRM ORDERS', type: 'bool', defaultValue: false },
  { key: 'human_handover', label: 'HAND OVER TO ME WHEN NEEDED', type: 'bool', defaultValue: true },
  { key: 'restricted_topics', label: 'TOPICS AI MUST NOT DISCUSS', type: 'textarea' },
  { key: 'reply_style', label: 'CUSTOM REPLY STYLE', type: 'text' },
  { key: 'parcel_ask_on', label: 'ROSE ASKS DAILY TO SEND PARCELS', type: 'bool', defaultValue: true },
  {
    key: 'parcel_ask_time',
    label: 'PARCEL ASK TIME',
    type: 'select',
    defaultValue: '16:00',
    options: Array.from({ length: 15 }, (_, i) => {
      const h = i + 8;
      return { value: `${String(h).padStart(2, '0')}:00`, label: `${h % 12 || 12}:00 ${h < 12 ? 'AM' : 'PM'}` };
    }),
  },
  { key: 'parcel_email', label: 'E-MAIL ME THE PARCEL LIST AFTER SENDING', type: 'bool', defaultValue: true },
];

export const PRODUCTS: CrudConfig = {
  table: 'business_products',
  title: 'PRODUCTS & SERVICES',
  titleKey: 'name',
  subKey: 'category',
  badgeKey: 'price',
  orderBy: { column: 'name', ascending: true },
  emptyText: 'Add your products. ROSE uses these prices to answer customers.',
  fields: [
    { key: 'name', label: 'NAME', type: 'text', required: true },
    { key: 'kind', label: 'TYPE', type: 'select', defaultValue: 'product', options: [{ value: 'product', label: 'PRODUCT' }, { value: 'service', label: 'SERVICE' }] },
    { key: 'category', label: 'CATEGORY', type: 'text' },
    { key: 'price', label: 'PRICE (TK)', type: 'number', required: true, defaultValue: 0 },
    { key: 'stock', label: 'STOCK', type: 'number' },
    { key: 'low_stock_alert', label: 'LOW STOCK ALERT AT', type: 'number', defaultValue: 5 },
    { key: 'description', label: 'DESCRIPTION', type: 'textarea' },
    { key: 'image_url', label: 'IMAGE LINK', type: 'text' },
    { key: 'discount_allowed', label: 'DISCOUNT ALLOWED', type: 'bool', defaultValue: true },
    { key: 'is_active', label: 'ACTIVE (SHOW TO CUSTOMERS)', type: 'bool', defaultValue: true },
  ],
};

export const CUSTOMERS: CrudConfig = {
  table: 'business_customers',
  title: 'CUSTOMERS',
  titleKey: 'name',
  subKey: 'phone',
  badgeKey: 'segment',
  emptyText: 'No customers yet.',
  fields: [
    { key: 'name', label: 'NAME', type: 'text', required: true },
    { key: 'phone', label: 'PHONE', type: 'text' },
    { key: 'email', label: 'EMAIL', type: 'text' },
    { key: 'address', label: 'ADDRESS', type: 'textarea' },
    { key: 'segment', label: 'GROUP', type: 'select', options: ['new', 'regular', 'vip'].map((v) => ({ value: v, label: v.toUpperCase() })) },
    { key: 'preferences', label: 'PREFERENCES', type: 'text' },
    { key: 'follow_up_at', label: 'FOLLOW UP', type: 'datetime' },
    { key: 'notes', label: 'NOTES', type: 'textarea' },
  ],
};

export const COURIER_OPTS = [
  { value: 'pathao', label: 'PATHAO' },
  { value: 'steadfast', label: 'STEADFAST' },
  { value: 'redx', label: 'REDX' },
  { value: 'paperfly', label: 'PAPERFLY' },
  { value: 'sundarban', label: 'SUNDARBAN' },
  { value: 'ecourier', label: 'ECOURIER' },
  { value: 'sa_paribahan', label: 'SA PARIBAHAN' },
  { value: 'own', label: 'OWN DELIVERY' },
];

const COURIERS: CrudConfig = {
  table: 'business_couriers',
  title: 'COURIERS',
  titleKey: 'courier',
  subKey: 'account_name',
  badgeKey: 'is_default',
  orderBy: { column: 'created_at', ascending: true },
  emptyText: 'Add the couriers you use. When you APPROVE an order it is marked ready for your default courier.',
  fields: [
    { key: 'courier', label: 'COURIER', type: 'select', required: true, options: COURIER_OPTS },
    { key: 'account_name', label: 'MERCHANT / SHOP NAME', type: 'text' },
    { key: 'merchant_id', label: 'MERCHANT ID', type: 'text' },
    { key: 'pickup_address', label: 'PICKUP ADDRESS', type: 'textarea' },
    { key: 'pickup_phone', label: 'PICKUP PHONE', type: 'text' },
    { key: 'is_default', label: 'DEFAULT COURIER', type: 'bool', defaultValue: false },
  ],
};

const STATUS_OPTS = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'].map((v) => ({ value: v, label: v.toUpperCase() }));
export const ORDERS: CrudConfig = {
  table: 'business_orders',
  title: 'ORDERS',
  titleKey: 'note',
  subKey: 'created_at',
  badgeKey: 'status',
  emptyText: 'No orders yet.',
  fields: [
    { key: 'customer_id', label: 'CUSTOMER', type: 'ref', refTable: 'business_customers', refLabel: 'name' },
    { key: 'note', label: 'ITEMS / DETAILS', type: 'textarea', required: true, placeholder: '2 x Product name, 1 x Product name' },
    { key: 'subtotal', label: 'SUBTOTAL (TK)', type: 'number', defaultValue: 0 },
    { key: 'discount', label: 'DISCOUNT (TK)', type: 'number', defaultValue: 0 },
    { key: 'total', label: 'TOTAL (TK)', type: 'number', required: true },
    { key: 'status', label: 'STATUS', type: 'select', defaultValue: 'pending', options: STATUS_OPTS },
    {
      key: 'payment_status',
      label: 'PAYMENT',
      type: 'select',
      defaultValue: 'unpaid',
      options: ['unpaid', 'paid', 'refunded'].map((v) => ({ value: v, label: v.toUpperCase() })),
    },
    {
      key: 'payment_mode',
      label: 'PAYMENT MODE',
      type: 'select',
      defaultValue: 'cod',
      options: [
        { value: 'cod', label: 'CASH ON DELIVERY' },
        { value: 'advance', label: 'ADVANCE REQUIRED' },
        { value: 'paid', label: 'FULLY PAID' },
      ],
    },
    { key: 'advance_amount', label: 'ADVANCE (TK)', type: 'number', defaultValue: 0 },
    { key: 'delivery_address', label: 'DELIVERY ADDRESS', type: 'textarea' },
    { key: 'courier', label: 'COURIER', type: 'select', options: COURIER_OPTS },
    {
      key: 'courier_status',
      label: 'COURIER STATUS',
      type: 'select',
      defaultValue: 'not_sent',
      options: ['not_sent', 'ready', 'booked', 'picked', 'delivered', 'returned'].map((v) => ({ value: v, label: v.replace('_', ' ').toUpperCase() })),
    },
    { key: 'tracking_code', label: 'TRACKING CODE', type: 'text' },
    {
      key: 'source',
      label: 'SOURCE',
      type: 'select',
      options: ['whatsapp', 'messenger', 'facebook', 'phone', 'shop', 'website', 'other'].map((v) => ({ value: v, label: v.toUpperCase() })),
    },
  ],
};

export const EXPENSES: CrudConfig = {
  table: 'business_expenses',
  title: 'EXPENSES',
  titleKey: 'title',
  subKey: 'spent_on',
  badgeKey: 'amount',
  orderBy: { column: 'spent_on', ascending: false },
  fields: [
    { key: 'title', label: 'EXPENSE', type: 'text', required: true },
    { key: 'amount', label: 'AMOUNT (TK)', type: 'number', required: true, defaultValue: 0 },
    { key: 'category', label: 'CATEGORY', type: 'text' },
    { key: 'spent_on', label: 'DATE', type: 'date' },
  ],
};

const FAQS: CrudConfig = {
  table: 'business_faqs',
  title: 'FAQ',
  titleKey: 'question',
  subKey: 'answer',
  orderBy: { column: 'sort', ascending: true },
  emptyText: 'Add common customer questions. ROSE answers from these.',
  fields: [
    { key: 'question', label: 'QUESTION', type: 'text', required: true },
    { key: 'answer', label: 'ANSWER', type: 'textarea', required: true },
    { key: 'sort', label: 'ORDER', type: 'number', defaultValue: 0 },
  ],
};

const DISCOUNTS: CrudConfig = {
  table: 'business_discount_rules',
  title: 'DISCOUNT RULES',
  titleKey: 'title',
  subKey: 'expires_at',
  badgeKey: 'percent',
  fields: [
    { key: 'title', label: 'OFFER NAME', type: 'text', required: true },
    { key: 'percent', label: 'DISCOUNT %', type: 'number', required: true },
    { key: 'product_id', label: 'ONLY FOR PRODUCT (OPTIONAL)', type: 'ref', refTable: 'business_products', refLabel: 'name' },
    { key: 'customer_id', label: 'ONLY FOR CUSTOMER (OPTIONAL)', type: 'ref', refTable: 'business_customers', refLabel: 'name' },
    { key: 'min_order', label: 'MINIMUM ORDER (TK)', type: 'number' },
    { key: 'needs_approval', label: 'NEEDS MY APPROVAL', type: 'bool', defaultValue: false },
    { key: 'starts_at', label: 'STARTS', type: 'datetime' },
    { key: 'expires_at', label: 'EXPIRES', type: 'datetime' },
    { key: 'is_active', label: 'ACTIVE', type: 'bool', defaultValue: true },
  ],
};

const APPROVALS: CrudConfig = {
  table: 'business_approvals',
  title: 'APPROVAL REQUESTS',
  titleKey: 'message',
  subKey: 'created_at',
  badgeKey: 'status',
  emptyText: 'No requests. When a customer asks for more discount than allowed, it shows here.',
  fields: [
    {
      key: 'kind',
      label: 'TYPE',
      type: 'select',
      required: true,
      options: ['discount', 'refund', 'cancel', 'other'].map((v) => ({ value: v, label: v.toUpperCase() })),
    },
    { key: 'customer_id', label: 'CUSTOMER', type: 'ref', refTable: 'business_customers', refLabel: 'name' },
    { key: 'order_id', label: 'ORDER (APPROVE = CONFIRM + COURIER, REJECT = CANCEL)', type: 'ref', refTable: 'business_orders', refLabel: 'note' },
    { key: 'requested_percent', label: 'REQUESTED DISCOUNT %', type: 'number' },
    { key: 'requested_amount', label: 'REQUESTED AMOUNT (TK)', type: 'number' },
    { key: 'message', label: 'DETAILS', type: 'textarea', required: true },
    {
      key: 'status',
      label: 'DECISION',
      type: 'select',
      defaultValue: 'pending',
      options: [
        { value: 'pending', label: 'PENDING' },
        { value: 'approved', label: 'APPROVE' },
        { value: 'rejected', label: 'REJECT' },
      ],
    },
  ],
};

type View =
  | 'hub'
  | 'rose_hub'
  | 'rose_support'
  | 'viewas'
  | 'profile'
  | 'social'
  | 'store'
  | 'domain'
  | 'mode'
  | 'tasks'
  | 'content'
  | 'notes'
  | 'routine'
  | 'tests'
  | 'biz_profile'
  | 'biz_ai'
  | 'biz_dashboard'
  | 'products'
  | 'customers'
  | 'orders'
  | 'expenses'
  | 'faqs'
  | 'discounts'
  | 'approvals'
  | 'couriers'
  | 'channels'
  | 'writer'
  | 'customer_check'
  | 'biz_guide'
  | 'rose_info'
  | 'grp_biz'
  | 'team'
  | 'page_inbox'
  | 'biz_inbox'
  | 'visitors'
  | 'fb_ads'
  | 'shop_analytics'
  | 'ext_site'
  | 'store_admin'
  | 'team_ideas'
  | 'needs_you'
  | 'team_scores'
  | 'grp_personal'
  | 'grp_student'
  | 'grp_business'
  | 'grp_website';

const TITLES: Record<View, string> = {
  hub: 'WORKSPACE',
  rose_hub: 'MYROSEBD.COM BUSINESS',
  rose_support: 'MYROSEBD.COM',
  viewas: 'MY STAFF',
  profile: 'MY DETAILS',
  mode: 'MODE',
  writer: 'WRITER',
  social: 'SOCIAL POST',
  store: 'MY STORE',
  domain: 'MY DOMAIN',
  customer_check: 'CUSTOMER CHECK',
  biz_guide: 'START HERE · GUIDE',
  rose_info: 'ROSE · BUSINESS INFO',
  grp_biz: 'BUSINESS',
  team: 'TEAM LIVE',
  page_inbox: 'PAGE INBOX · LIVE',
  // Dec 7 2026 19:47 (owner OK, rose_business_inbox_mockup): business WhatsApp · Page messages · website e-mail
  biz_inbox: 'INBOX · WHATSAPP · PAGE · EMAIL',
  visitors: 'VISITORS',
  fb_ads: 'FACEBOOK · ADS',
  shop_analytics: 'SHOP DASHBOARD',
  ext_site: 'CONNECT MY WEBSITE',
  store_admin: 'CONNECT STORE ADMIN',
  team_ideas: 'TEAM IDEAS',
  needs_you: 'NEEDS YOU',
  team_scores: 'SCORES',
  grp_personal: 'PERSONAL',
  grp_student: 'STUDENT',
  grp_business: 'BUSINESS',
  grp_website: 'WEBSITE',
  tasks: TASKS.title,
  content: CONTENT.title,
  notes: NOTES.title,
  routine: ROUTINE.title,
  tests: TESTS.title,
  biz_profile: 'BUSINESS PROFILE',
  biz_ai: 'AI REPLY CONTROL',
  biz_dashboard: 'DASHBOARD',
  products: PRODUCTS.title,
  customers: CUSTOMERS.title,
  orders: ORDERS.title,
  expenses: EXPENSES.title,
  faqs: FAQS.title,
  discounts: DISCOUNTS.title,
  approvals: APPROVALS.title,
  couriers: COURIERS.title,
  channels: 'WHATSAPP · MESSENGER · WEBSITE CHAT',
};

/** Quick numbers on top of the business hub. */
const BusinessGlance: React.FC<{ onOpen: (v: View) => void }> = ({ onOpen }) => {
  const [d, setD] = useState<any>(null);
  useEffect(() => {
    void supabase.rpc('business_dashboard').then(({ data }) => setD(data || null));
  }, []);
  if (!d?.ok) return null;
  const tk = (n: number) => `৳${Number(n || 0).toLocaleString('en-IN')}`;
  const cells: Array<[string, string | number, View, boolean]> = [
    ['SALES TODAY', tk(d.sales_today), 'biz_dashboard', false],
    ['PENDING ORDERS', d.orders_pending ?? 0, 'orders', Number(d.orders_pending) > 0],
    ['WAITING APPROVAL', d.approvals_pending ?? 0, 'approvals', Number(d.approvals_pending) > 0],
    ['LOW STOCK', d.low_stock ?? 0, 'products', Number(d.low_stock) > 0],
  ];
  return (
    <div className="grid grid-cols-2 gap-1.5">
      {cells.map(([l, v, to, warn]) => (
        <button
          key={l}
          type="button"
          onClick={() => onOpen(to)}
          className={`rounded-[4px] border px-3 py-2 text-left ${warn ? 'border-amber-400/50 bg-amber-500/10' : 'border-white/[0.08] bg-[#11151E]'}`}
        >
          <p className="text-[9px] font-bold tracking-wider text-slate-400">{l}</p>
          <p className={`font-mono text-base font-bold ${warn ? 'text-amber-300' : 'text-white'}`}>{v}</p>
        </button>
      ))}
    </div>
  );
};

/** START HERE: what to add, in what order, and what is already done. */
// ROSE · BUSINESS INFO: everything ROSE uses to answer customers and run the business, and what is still missing
const RoseBusinessInfo: React.FC<{ businessId: string | null; userId: string; onOpen: (v: View) => void }> = ({ businessId, userId, onOpen }) => {
  type Row = [View, string, string, boolean, string];
  const [rows, setRows] = useState<Row[] | null>(null);
  useEffect(() => {
    let gone = false;
    void (async () => {
      const count = async (t: string) => {
        if (!businessId) return 0;
        const { count: n } = await supabase.from(t).select('id', { count: 'exact', head: true }).eq('business_id', businessId);
        return n || 0;
      };
      const [{ data: b }, products, faqs, couriers, discounts, ai, channels, { count: stores }, { count: domains }] = await Promise.all([
        businessId ? supabase.from('businesses').select('name,phone,owner_email,address,payment_methods,delivery_info,return_policy,communication_style').eq('id', businessId).maybeSingle() : Promise.resolve({ data: null }),
        count('business_products'),
        count('business_faqs'),
        count('business_couriers'),
        count('business_discount_rules'),
        count('business_ai_settings'),
        count('business_integrations'),
        supabase.from('stores').select('id', { count: 'exact', head: true }).eq('owner_id', userId),
        supabase.from('user_domains').select('id', { count: 'exact', head: true }).eq('user_id', userId),
      ]);
      const p = (b || {}) as Record<string, unknown>;
      const has = (k: string) => {
        const v = p[k];
        return Array.isArray(v) ? v.length > 0 : Boolean(v && String(v).trim());
      };
      const miss = ['name', 'phone', 'address', 'payment_methods', 'delivery_info', 'return_policy'].filter((k) => !has(k));
      const out: Row[] = [
        ['biz_profile', 'SHOP DETAILS', 'Name, phone, address, payment numbers, delivery and return policy.', Boolean(b) && miss.length === 0, !b ? 'MISSING' : miss.length ? `${miss.length} EMPTY` : 'READY'],
        ['products', 'PRODUCTS & PRICES', 'ROSE tells customers prices and stock from here.', products > 0, String(products)],
        ['faqs', 'CUSTOMER FAQ', 'Delivery time, charge, return: ROSE replies from here.', faqs > 0, String(faqs)],
        ['couriers', 'COURIERS', 'Courier names and charges for delivery questions.', couriers > 0, String(couriers)],
        ['discounts', 'DISCOUNT RULES', 'How much discount ROSE may give, and when to ask you.', discounts > 0, String(discounts)],
        ['biz_ai', 'REPLY CONTROL', 'Tone, language, what ROSE must not say.', ai > 0, ai > 0 ? 'READY' : 'SET'],
        ['channels', 'CHAT CHANNELS', 'WhatsApp, Messenger and website chat keys so ROSE can reply there.', channels > 0, channels > 0 ? String(channels) : 'NONE'],
        ['store', 'WEBSITE', 'Your online store: ROSE reads its orders and products.', (stores || 0) > 0, (stores || 0) > 0 ? 'READY' : 'NONE'],
        ['domain', 'OWN DOMAIN', 'yourshop.com with DNS records.', (domains || 0) > 0, (domains || 0) > 0 ? String(domains) : 'NONE'],
      ];
      if (!gone) setRows(out);
    })();
    return () => {
      gone = true;
    };
  }, [businessId, userId]);
  if (!rows)
    return (
      <div className="flex items-center justify-center py-10 text-xs text-slate-500">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading...
      </div>
    );
  const done = rows.filter((x) => x[3]).length;
  const pct = Math.round((done / rows.length) * 100);
  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-teal-500/40 bg-teal-500/[0.07] p-3">
        <div className="flex items-center justify-between">
          <p className="text-xs font-extrabold tracking-wider text-teal-200">ROSE KNOWS {done}/{rows.length}</p>
          <p className="font-mono text-sm font-bold text-teal-300">{pct}%</p>
        </div>
        <div className="mt-2 h-1.5 w-full bg-white/10">
          <div className="h-full bg-gradient-to-r from-teal-400 to-cyan-400" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-2 text-[10.5px] text-slate-300">ROSE answers customers, takes orders and helps you only from what is saved here. Tap a grey line to fill it.</p>
      </div>
      <div className="space-y-1.5">
        {rows.map(([v, t, d, ok, val], i) => (
          <button key={v} type="button" onClick={() => onOpen(v)} className="flex w-full items-start gap-2.5 rounded-xl border border-white/[0.08] bg-[#11151E] px-3 py-2.5 text-left">
            {ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />}
            <span className="min-w-0 flex-1">
              <span className="block text-[11.5px] font-bold text-white">{String(i + 1).padStart(2, '0')} · {t}</span>
              <span className="block text-[10.5px] leading-snug text-slate-400">{d}</span>
            </span>
            <span className={`shrink-0 font-mono text-[10px] font-bold ${ok ? 'text-emerald-300' : 'text-amber-300'}`}>{val}</span>
          </button>
        ))}
      </div>
      <p className="px-1 text-[10.5px] text-slate-500">Voice, language and ROSE's character are in Settings → 03 VOICE & LANGUAGE.</p>
    </div>
  );
};

/** Website owners: what ROSE got from the website, and the little that is still to give */
const RoseSiteInfo: React.FC<{ businessId: string | null; userId: string; onOpen: (v: View) => void }> = ({ businessId, userId, onOpen }) => {
  type Row = [View, string, string, boolean, string];
  const [groups, setGroups] = useState<Array<[string, Row[]]> | null>(null);
  useEffect(() => {
    let gone = false;
    void (async () => {
      const { data: st } = await supabase
        .from('stores')
        .select('id,name,phone,email,published,delivery_inside,pay_methods,pay_numbers,custom_domain,domain_ready')
        .eq('owner_id', userId)
        .limit(1)
        .maybeSingle();
      const s = (st || {}) as Record<string, any>;
      const cnt = async (t: string, col: string, v: string | null) => {
        if (!v) return 0;
        const { count } = await supabase.from(t).select('*', { count: 'exact', head: true }).eq(col, v);
        return count || 0;
      };
      const [products, staff, faqs, ai, channels, { data: b }] = await Promise.all([
        cnt('store_products', 'store_id', s.id || null),
        cnt('store_staff', 'store_id', s.id || null),
        cnt('business_faqs', 'business_id', businessId),
        cnt('business_ai_settings', 'business_id', businessId),
        cnt('business_integrations', 'business_id', businessId),
        businessId ? supabase.from('businesses').select('emergency_phone').eq('id', businessId).maybeSingle() : Promise.resolve({ data: null }),
      ]);
      const pay = Array.isArray(s.pay_methods) && s.pay_methods.length > 0;
      const out: Array<[string, Row[]]> = [
        [
          'BUSINESS',
          [
            ['biz_ai', 'AI REPLY CONTROL', 'Tone, max discount, topics ROSE must not discuss.', ai > 0, ai > 0 ? 'READY' : 'SET'],
            ['faqs', 'CUSTOMER FAQ', 'Only answers the website does not have (optional).', faqs > 0, faqs > 0 ? String(faqs) : 'OPTIONAL'],
            ['channels', 'FACEBOOK · WHATSAPP CHAT', 'So ROSE replies to customers there.', channels > 0, channels > 0 ? String(channels) : 'NONE'],
          ],
        ],
        [
          'WEBSITE (FROM WEBSITE ADMIN)',
          [
            ['store', 'WEBSITE', 'Shop details, logo, phone and address: ROSE reads them.', Boolean(s.published), s.published ? 'LIVE' : 'OFF'],
            ['store', 'PRODUCTS & PRICES', 'ROSE reads prices and stock from the website.', products > 0, String(products)],
            ['store', 'DELIVERY & COURIER', 'Delivery charges and courier.', s.delivery_inside != null, s.delivery_inside != null ? 'READY' : 'MISSING'],
            ['store', 'PAYMENT', 'bKash, Nagad, cash on delivery.', pay, pay ? 'READY' : 'MISSING'],
            ['store', 'OWN DOMAIN', 'yourshop.com (optional).', Boolean(s.custom_domain && s.domain_ready), s.custom_domain ? (s.domain_ready ? 'LIVE' : 'WAITING') : 'NONE'],
          ],
        ],
        [
          'OWNER · ADMIN',
          [
            ['store', 'OWNER', 'Shop phone and Gmail.', Boolean(s.phone), s.phone ? 'READY' : 'MISSING'],
            ['biz_ai', 'EMERGENCY PHONE', 'ROSE asks you here for refunds and big discounts.', Boolean((b as { emergency_phone?: string } | null)?.emergency_phone), (b as { emergency_phone?: string } | null)?.emergency_phone ? 'READY' : 'MISSING'],
            ['viewas', 'STAFF', 'Who may do what.', true, String(staff)],
          ],
        ],
      ];
      if (!gone) setGroups(out);
    })();
    return () => {
      gone = true;
    };
  }, [businessId, userId]);
  if (!groups)
    return (
      <div className="flex items-center justify-center py-10 text-xs text-slate-500">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading...
      </div>
    );
  const all = groups.flatMap((g) => g[1]);
  const done = all.filter((x) => x[3]).length;
  const pct = Math.round((done / all.length) * 100);
  let n = 0;
  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-teal-500/40 bg-teal-500/[0.07] p-3">
        <div className="flex items-center justify-between">
          <p className="text-xs font-extrabold tracking-wider text-teal-200">ROSE KNOWS {done}/{all.length}</p>
          <p className="font-mono text-sm font-bold text-teal-300">{pct}%</p>
        </div>
        <div className="mt-2 h-1.5 w-full bg-white/10">
          <div className="h-full bg-gradient-to-r from-teal-400 to-cyan-400" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-2 text-[10.5px] text-slate-300">ROSE takes your shop's details from the website by herself. Tap a grey line to fill it.</p>
      </div>
      {groups.map(([title, rows]) => (
        <div key={title} className="space-y-1.5">
          <p className="px-1 text-[10px] font-extrabold tracking-[0.15em] text-teal-300">{title}</p>
          {rows.map(([v, t, d, ok, val]) => (
            <button key={t} type="button" onClick={() => onOpen(v)} className="flex w-full items-start gap-2.5 rounded-xl border border-white/[0.08] bg-[#11151E] px-3 py-2.5 text-left">
              {ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />}
              <span className="min-w-0 flex-1">
                <span className="block text-[11.5px] font-bold text-white">{String(++n).padStart(2, '0')} · {t}</span>
                <span className="block text-[10.5px] leading-snug text-slate-400">{d}</span>
              </span>
              <span className={`shrink-0 font-mono text-[10px] font-bold ${ok ? 'text-emerald-300' : 'text-amber-300'}`}>{val}</span>
            </button>
          ))}
        </div>
      ))}
    </div>
  );
};

const BusinessGuide: React.FC<{ businessId: string | null; onOpen: (v: View) => void }> = ({ businessId, onOpen }) => {
  const [c, setC] = useState<Record<string, number> | null>(null);
  useEffect(() => {
    if (!businessId) {
      setC({});
      return;
    }
    const count = (t: string) =>
      supabase.from(t).select('id', { count: 'exact', head: true }).eq('business_id', businessId).then(({ count: n }) => n || 0);
    void Promise.all([
      count('business_products'),
      count('business_faqs'),
      count('business_couriers'),
      count('business_discount_rules'),
      count('business_ai_settings'),
      count('business_orders'),
      count('business_customers'),
    ]).then(([products, faqs, couriers, discounts, ai, orders, customers]) =>
      setC({ products, faqs, couriers, discounts, ai, orders, customers }),
    );
  }, [businessId]);

  if (!c)
    return (
      <div className="flex items-center justify-center py-10 text-xs text-slate-500">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading...
      </div>
    );

  const steps: Array<[View, string, string, boolean, string]> = [
    ['biz_profile', 'BUSINESS PROFILE', 'Shop name, owner, mobile, Gmail, address, payment numbers.', Boolean(businessId), businessId ? 'DONE' : 'START'],
    ['products', 'PRODUCTS & PRICES', 'Every item with price and stock. ROSE answers prices from here.', (c.products || 0) > 0, `${c.products || 0}`],
    ['faqs', 'CUSTOMER FAQ', 'Delivery time, charge, return policy. ROSE replies to customers from here.', (c.faqs || 0) > 0, `${c.faqs || 0}`],
    ['couriers', 'COURIERS', 'Steadfast, Pathao, RedX... with charge inside / outside Dhaka.', (c.couriers || 0) > 0, `${c.couriers || 0}`],
    ['discounts', 'DISCOUNT RULES', 'How much discount ROSE may give, and when to ask you first.', (c.discounts || 0) > 0, `${c.discounts || 0}`],
    ['biz_ai', 'ROSE AI REPLY CONTROL', 'Tone, language, what ROSE may and may not say.', (c.ai || 0) > 0, (c.ai || 0) > 0 ? 'DONE' : 'SET'],
  ];
  const done = steps.filter((s) => s[3]).length;
  const pct = Math.round((done / steps.length) * 100);

  const daily: Array<[View, string, string]> = [
    ['orders', 'ORDERS', 'Add each order, payment (COD / advance), courier and tracking.'],
    ['customers', 'CUSTOMERS', 'Name, phone, address. Saved once, used every time.'],
    ['customer_check', 'CUSTOMER CHECK', 'Type a phone number: see courier history before sending.'],
    ['approvals', 'APPROVALS', 'Discounts or big orders ROSE asked you to approve.'],
    ['expenses', 'EXPENSES', 'Rent, ads, packaging. Profit is worked out for you.'],
    ['biz_dashboard', 'DASHBOARD', 'Sales today, 7 and 30 days, profit, low stock.'],
    ['writer', 'WRITER', 'Posts, captions, invoices, messages. Copy, download or send.'],
  ];

  return (
    <div className="space-y-3">
      <div className="rounded-[4px] border border-teal-500/40 bg-teal-500/[0.07] p-3">
        <div className="flex items-center justify-between">
          <p className="text-xs font-extrabold tracking-wider text-teal-200">SETUP {done}/{steps.length}</p>
          <p className="font-mono text-sm font-bold text-teal-300">{pct}%</p>
        </div>
        <div className="mt-2 h-1.5 w-full bg-white/10">
          <div className="h-full bg-gradient-to-r from-teal-400 to-cyan-400" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-2 text-[10.5px] text-slate-300">Finish these once. After that ROSE can answer your customers and help with orders.</p>
      </div>

      <p className="px-1 text-[10px] font-bold tracking-wider text-slate-400">STEP BY STEP</p>
      <div className="space-y-1.5">
        {steps.map(([v, t, d, ok, val], i) => (
          <button
            key={v}
            type="button"
            disabled={!businessId && v !== 'biz_profile'}
            onClick={() => onOpen(v)}
            className="flex w-full items-start gap-2.5 rounded-[4px] border border-white/[0.08] bg-[#11151E] px-3 py-2.5 text-left disabled:opacity-40"
          >
            {ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />}
            <span className="min-w-0 flex-1">
              <span className="block text-[11.5px] font-bold text-white">{String(i + 1).padStart(2, '0')} · {t}</span>
              <span className="block text-[10.5px] leading-snug text-slate-400">{d}</span>
            </span>
            <span className={`shrink-0 font-mono text-[10px] font-bold ${ok ? 'text-emerald-300' : 'text-amber-300'}`}>{val}</span>
          </button>
        ))}
      </div>

      <p className="px-1 pt-1 text-[10px] font-bold tracking-wider text-slate-400">EVERY DAY</p>
      <div className="space-y-1.5">
        {daily.map(([v, t, d]) => (
          <button
            key={v}
            type="button"
            disabled={!businessId}
            onClick={() => onOpen(v)}
            className="w-full rounded-[4px] border border-white/[0.08] bg-[#11151E] px-3 py-2 text-left disabled:opacity-40"
          >
            <span className="block text-[11.5px] font-bold text-white">{t}</span>
            <span className="block text-[10.5px] text-slate-400">{d}</span>
          </button>
        ))}
      </div>

      <div className="rounded-[4px] border border-fuchsia-400/30 bg-fuchsia-500/[0.06] p-3 text-[10.5px] leading-relaxed text-slate-300">
        <p className="mb-1 text-[11px] font-extrabold tracking-wider text-fuchsia-200">TALK TO ROSE</p>
        "আজকে কত বিক্রি হলো?" · "কোন প্রোডাক্টের স্টক কম?" · "এই নম্বরের কাস্টমারের কুরিয়ার হিস্ট্রি দেখো" · "নতুন পোস্টের ক্যাপশন লেখো"
        <p className="mt-1 text-slate-400">Totals so far: {c.orders || 0} orders · {c.customers || 0} customers.</p>
      </div>
    </div>
  );
};

const BusinessDashboard: React.FC = () => {
  const [d, setD] = useState<any>(null);
  useEffect(() => {
    void supabase.rpc('business_dashboard').then(({ data }) => setD(data || { ok: false }));
  }, []);
  if (!d)
    return (
      <div className="flex items-center justify-center py-10 text-xs text-slate-500">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading...
      </div>
    );
  if (!d.ok) return <p className="py-10 text-center text-xs text-slate-400">Set up your Business Profile first.</p>;
  const tk = (n: number) => `৳${Number(n || 0).toLocaleString('en-IN')}`;
  const tiles: Array<[string, string | number, boolean?]> = [
    ['SALES TODAY', tk(d.sales_today), true],
    ['SALES 7 DAYS', tk(d.sales_week)],
    ['SALES 30 DAYS', tk(d.sales_month), true],
    ['EXPENSES 30 DAYS', tk(d.expense_month)],
    ['PROFIT 30 DAYS', tk(Number(d.sales_month) - Number(d.expense_month)), true],
    ['TOTAL ORDERS', d.orders_total],
    ['PENDING ORDERS', d.orders_pending],
    ['DELIVERED', d.orders_done],
    ['CANCELLED', d.orders_cancelled],
    ['CUSTOMERS', d.customers],
    ['LOW STOCK ITEMS', d.low_stock],
    ['WAITING APPROVAL', d.approvals_pending],
  ];
  return (
    <div className="grid grid-cols-2 gap-2">
      {tiles.map(([l, v, hi]) => (
        <div key={l} className="rounded-[4px] border border-white/[0.08] bg-[#11151E] p-3">
          <p className="text-[9.5px] font-semibold tracking-wider text-slate-400">{l}</p>
          <p className={`mt-1 font-mono text-lg font-bold ${hi ? 'text-teal-300' : 'text-white'}`}>{v}</p>
        </div>
      ))}
    </div>
  );
};

export const WorkspacePage: React.FC<WorkspacePageProps> = ({ userId, mode, isMinor, onBack, onModeChanged, subpage = null, allModes = false, onOpenRoseSettings, pcSplit = false }) => {
  // Dec 18 2026 (owner OK, Business-menu-mockup): "tabs:TITLE|a,b,c" = one menu bar, its pages as tabs on top
  const tabs = (() => { const t = parseTabs(subpage === 'team' ? TEAM_TABS : subpage); return t ? { title: t.title, views: t.views.filter((v) => v in TITLES) as View[] } : null; })();
  const [view, setView] = useState<View>(() => (tabs && tabs.views.length ? tabs.views[0] : subpage && subpage in TITLES ? (subpage as View) : 'hub'));
  // Dec 2 2026 (PC left menu): "multi:a,b,c" = one business sub-bar that shows several pages one under another
  const multi = subpage && subpage.startsWith('multi:') ? (subpage.slice(6).split(',').filter((v) => v in TITLES) as View[]) : null;
  useEffect(() => {
    if (subpage && subpage in TITLES) setView(subpage as View);
    else if (subpage && subpage.startsWith('multi:')) setView('hub');
    else if (tabs && tabs.views.length) setView(tabs.views[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subpage]);
  const [businessId, setBusinessId] = useState<string | null>(null);
  const [bizLoaded, setBizLoaded] = useState(false);
  const [bizInfo, setBizInfo] = useState<{ name: string | null; pay: string | null } | null>(null);
  const [modeBusy, setModeBusy] = useState(false);
  const [modeMsg, setModeMsg] = useState('');
  // Website owners and their staff: the workspace opens with two bars, WEBSITE ADMIN and ROSE
  const [siteOwner, setSiteOwner] = useState(false);
  const [me, setMe] = useState<{ email: string; pic: string }>({ email: '', pic: '' });
  const [roseCard, setRoseCard] = useState(true);
  const [shopUrl, setShopUrl] = useState('');
  const [ownSlug, setOwnSlug] = useState(''); // Dec 1 2026: for 00 INSTALL ADMIN APP
  const [supportId, setSupportId] = useState('');
  const [isOwner, setIsOwner] = useState(false);
  const [staffCount, setStaffCount] = useState(0);
  const [ownStoreId, setOwnStoreId] = useState('');
  const [hasSiteAccess, setHasSiteAccess] = useState(false);
  useEffect(() => {
    let gone = false;
    void supabase.rpc('my_website_access').then(({ data }) => {
      if (!gone) setHasSiteAccess(Boolean(Array.isArray(data) ? data.length : data));
    });
    return () => { gone = true; };
  }, [userId]);
  // LOCKED (owner, Nov 28 7:04 PM): the shop's "Store admin" button ALWAYS opens the website owner's 6-bar page
  // (01 MY DETAILS … 06 MY STAFF) — also for the ROSE admin in MODE ADMIN · ALL (before, that mode skipped the shop
  // check and showed ROSE's own workspace instead). The flag lives only while this page is open.
  const [fromStore] = useState(() => {
    try {
      return window.sessionStorage.getItem('rose_from_store') === '1';
    } catch {
      return false;
    }
  });
  useEffect(
    () => () => {
      try {
        window.sessionStorage.removeItem('rose_from_store');
      } catch {
        /* ignore */
      }
    },
    [],
  );
  useEffect(() => {
    if (allModes && !fromStore) return;
    let gone = false;
    void (async () => {
      const [{ data: own }, { data: staff }, { data: u }, { data: flags }] = await Promise.all([
        supabase.from('stores').select('id,slug,subdomain_ready,custom_domain,domain_ready').eq('owner_id', userId).limit(1).then((x) => fillPrivate(x as never)), // 🔒 Dec 13: Support ID from store_private
        supabase.rpc('my_staff_stores'),
        supabase.auth.getUser(),
        supabase.from('site_settings').select('key,value').eq('key', 'store_admin_rose_card'),
      ]);
      if (gone) return;
      const md = (u.user?.user_metadata || {}) as Record<string, string>;
      setMe({ email: u.user?.email || '', pic: md.avatar_url || md.picture || '' });
      setRoseCard(!((flags as Array<{ value: unknown }>) || []).some((f) => f.value === false));
      setSiteOwner(Boolean((own && own.length) || (Array.isArray(staff) && staff.length)));
      // the customer side of the shop (owner's shop, or the shop a staff member works for)
      type St = { slug: string; subdomain_ready?: boolean; custom_domain?: string | null; domain_ready?: boolean };
      let st = ((own as St[]) || [])[0];
      setSupportId(((own as Array<{ support_code?: string }>) || [])[0]?.support_code || '');
      setIsOwner(Boolean(own && own.length));
      const ownId = ((own as Array<{ id: string }>) || [])[0]?.id;
      setOwnSlug(((own as Array<{ slug: string }>) || [])[0]?.slug || '');
      if (ownId) setOwnStoreId(ownId);
      if (ownId) {
        const { count } = await supabase.from('store_staff').select('email', { count: 'exact', head: true }).eq('store_id', ownId);
        if (!gone) setStaffCount(count || 0);
      }
      if (!st && Array.isArray(staff) && staff.length) {
        const { data: ss } = await supabase.from('stores').select('slug,subdomain_ready,custom_domain,domain_ready').eq('id', (staff[0] as { store_id: string }).store_id).maybeSingle();
        st = (ss as St) || undefined;
      }
      if (!gone && st) setShopUrl(st.custom_domain && st.domain_ready ? `https://${st.custom_domain}` : st.subdomain_ready ? `https://${st.slug}.myrosebd.com` : `https://www.myrosebd.com/shop/${st.slug}`);
    })();
    return () => {
      gone = true;
    };
  }, [userId, allModes, fromStore]);
  // things the WEBSITE ADMIN already has: not shown again inside ROSE
  // Dec 2 2026 12:07 (owner): shop owners — what the shop already has is never asked again here
  const SITE_HIDES = new Set<string>(['store', 'couriers', 'orders', 'customers', 'expenses', 'biz_profile', 'products', 'discounts', 'customer_check', 'approvals', 'biz_dashboard']);

  // Website owners: ROSE takes the shop's details from the website, so there is no BUSINESS PROFILE to fill.
  // The business row is kept in step with the store (name, phone, address, delivery, payment, logo).
  const [storeSynced, setStoreSynced] = useState(false);
  useEffect(() => {
    if (allModes || !isOwner || storeSynced) return;
    let gone = false;
    void (async () => {
      const { data: st } = await supabase
        .from('stores')
        .select('name,phone,whatsapp,email,address,city,logo,logo_url,logo_print_url,delivery_inside,delivery_outside,pay_methods,pay_numbers,slug,subdomain_ready,custom_domain,domain_ready')
        .eq('owner_id', userId)
        .limit(1)
        .maybeSingle();
      if (gone || !st) return;
      const s = st as Record<string, any>;
      const pm = Array.isArray(s.pay_methods) ? (s.pay_methods as string[]).join(', ') : '';
      const nums = s.pay_numbers && typeof s.pay_numbers === 'object' ? Object.entries(s.pay_numbers as Record<string, string>).filter(([, v]) => v).map(([k, v]) => `${k} ${v}`).join(', ') : '';
      const site = s.custom_domain && s.domain_ready ? `https://${s.custom_domain}` : s.subdomain_ready ? `https://${s.slug}.myrosebd.com` : `https://www.myrosebd.com/shop/${s.slug}`;
      const row: Record<string, unknown> = {
        owner_id: userId,
        name: s.name || 'My shop',
        phone: s.phone || null,
        whatsapp: s.whatsapp || null,
        address: s.address || null,
        city: s.city || null,
        website: site,
        logo_url: s.logo_url || s.logo || null,
        delivery_info: s.delivery_inside != null || s.delivery_outside != null ? `Inside city ${s.delivery_inside ?? '-'} Tk, outside ${s.delivery_outside ?? '-'} Tk` : null,
        payment_methods: [pm, nums].filter(Boolean).join(' · ') || null,
      };
      const { data: u } = await supabase.auth.getUser();
      if (u.user?.email) row.owner_email = u.user.email;
      await supabase.from('businesses').upsert(row, { onConflict: 'owner_id' });
      if (!gone) setStoreSynced(true);
    })();
    return () => {
      gone = true;
    };
  }, [allModes, isOwner, storeSynced, userId]);

  const loadBusiness = useCallback(async () => {
    if (mode !== 'business') return;
    const { data } = await supabase.from('businesses').select('id,name,payment_methods').eq('owner_id', userId).maybeSingle();
    setBusinessId(data?.id ?? null);
    setBizInfo(data ? { name: data.name, pay: data.payment_methods } : null);
    setBizLoaded(true);
  }, [mode, userId]);

  useEffect(() => {
    void loadBusiness();
  }, [loadBusiness, storeSynced]);

  const refreshAi = () => void refreshModeContext(allModes ? 'admin' : mode, userId);

  const changeMode = async (m: Mode) => {
    if (m === mode) return;
    setModeBusy(true);
    setModeMsg('');
    const { data, error } = await supabase.rpc('set_account_mode', { p_mode: m, p_dob: null });
    setModeBusy(false);
    if (error) return setModeMsg(error.message);
    if (data && data.ok === false) return setModeMsg(data.error || 'Not allowed.');
    onModeChanged();
    setView('hub');
  };

  // business mode: ROSE's own bars stay on the main list; everything about the shop sits inside 'BUSINESS'
  const BIZ_GRP: View[] = ['biz_profile', 'products', 'faqs', 'couriers', 'discounts', 'orders', 'customers', 'customer_check', 'approvals', 'biz_dashboard', 'expenses', 'domain', 'rose_info'];
  const grouped = mode === 'business' && !allModes;
  // LOCKED (owner, Nov 30 — approved demo): admin (MODE ADMIN · ALL) sees 4 groups instead of one long list
  const ADMIN_GROUPS: Array<[View, Array<[View, string?]>]> = [
    ['grp_personal', [['tasks'], ['content'], ['writer']]],
    ['grp_student', [['notes'], ['routine'], ['tests']]],
    ['grp_business', [['rose_info', 'WHAT ROSE KNOWS'], ['biz_profile', businessId ? 'READY' : 'SET UP'], ['products'], ['faqs'], ['couriers'], ['discounts'], ['biz_ai'], ['orders'], ['customers'], ['customer_check', 'COURIER HISTORY'], ['approvals'], ['biz_dashboard'], ['expenses'], ['channels', 'KEYS'], ['team', 'MIRA · ZAYAN · ARIN · NAIRA'], ['page_inbox', 'COMMENTS · MIRA · YES/NO'], ['visitors', 'WEBSITE · PIXEL'], ['ext_site', 'OTHER WEBSITE · PREMIUM'], ['team_ideas', 'NAIRA · 3 TIMES A DAY']]],
    ['grp_website', [['store', 'WEBSITE'], ['domain', 'DNS · ROSE ACCESS']]],
  ];
  const adminGroupOf = (v: View): View | null => (allModes ? ADMIN_GROUPS.find(([, items]) => items.some(([x]) => x === v))?.[0] || null : null);
  const isAdminGroup = (v: View) => ADMIN_GROUPS.some(([g]) => g === v);
  /** the list a bar belongs to (PC split and back) */
  const parentOf = (v: View): View | null => {
    if (v === 'hub') return null;
    if (allModes) return adminGroupOf(v) || 'hub';
    if (grouped && (BIZ_GRP.includes(v) || v === 'store')) return 'grp_biz';
    return 'hub';
  };
  const isList = (v: View) => v === 'hub' || v === 'grp_biz' || isAdminGroup(v);
  const back = () => {
    if (view === 'hub') return onBack();
    // Dec 7 2026 (owner: Settings › Business › Page inbox, then ‹ showed the old 19-bar BUSINESS list): a page opened
    // straight from a Settings bar goes back to Settings; a page opened inside it goes back to that page first
    const startPage = subpage && subpage in TITLES ? (subpage as View) : null;
    if (startPage && !pcSplit && !isList(startPage)) return view === startPage ? onBack() : setView(startPage);
    if (allModes && !siteOwner && view !== 'rose_support' && view !== 'mode') {
      const g = adminGroupOf(view);
      if (g) return setView(g);
      if (isAdminGroup(view)) return setView('hub');
    }
    if (siteOwner) {
      // 6-bar page ⇄ its own bars; ROSE's business bars (from Settings → WORKSPACE) go back to Settings
      if (view === 'rose_hub') return onBack();
      if (['store', 'rose_support', 'profile', 'viewas'].includes(view)) return setView('hub');
      return setView('rose_hub');
    }
    if (grouped && (BIZ_GRP.includes(view) || (view === 'store' && !siteOwner))) return setView('hub'); // Dec 2: back to the 4 compact bars
    if (view === 'grp_biz') return setView(siteOwner ? 'rose_hub' : 'hub');
    if (siteOwner && !['store', 'rose_hub', 'rose_support', 'profile', 'viewas'].includes(view)) return setView('rose_hub');
    setView('hub');
  };
  // one list, numbered 01, 02, 03… in order; for website owners the hidden bars drop out and the rest close up
  const tidy = (items: React.ReactElement[]): React.ReactElement[] => {
    if (!siteOwner) return items;
    const kept = items.filter((el) => !SITE_HIDES.has(String(el.key)));
    const noEmptyLabels = kept.filter((el, i) => {
      if (!String(el.key).startsWith('l_')) return true;
      const next = kept[i + 1];
      return Boolean(next && !String(next.key).startsWith('l_'));
    });
    let n = 0;
    return noEmptyLabels.map((el) => {
      const b = (el.props as { badge?: unknown }).badge;
      if (typeof b === 'string' && /^\d+$/.test(b) && b !== '00') return React.cloneElement(el as React.ReactElement<{ badge?: string }>, { badge: String(++n).padStart(2, '0') });
      return el;
    });
  };
  const uScope = { user_id: userId };
  const bScope = businessId ? { business_id: businessId } : null;
  const modeLabel = mode ? mode.toUpperCase() : 'NOT SET';

  const bar = (n: string, v: View, extra?: string) => (
    <SettingsBar key={v} badge={n} title={TITLES[v]} value={extra} tone={pcSplit && v === view ? 'accent' : 'default'} onClick={() => setView(v)} testId={`ws-${v}`} />
  );

  // LOCKED (owner, Dec 2 2026 12:26 AM): business workspace = 4 bars; pages doing the same job sit under one sub-bar
  const bizAccItems: AccItem<View>[] = [
    {
      key: 'my_business',
      title: 'MY BUSINESS',
      value: businessId ? 'PROFILE · PRODUCTS · ORDERS' : 'SET UP FIRST',
      subs: [
        { key: 'profile', title: 'PROFILE & WHAT ROSE KNOWS', value: 'FAQ INSIDE', views: ['biz_profile', 'faqs', 'rose_info'], labels: ['BUSINESS PROFILE', 'FAQ', 'WHAT ROSE KNOWS'] },
        { key: 'products', title: 'PRODUCTS', value: 'OFFERS INSIDE', views: ['products', 'discounts'], labels: ['PRODUCTS', 'OFFERS · DISCOUNTS'] },
        { key: 'orders', title: 'ORDERS & DELIVERY', value: 'COURIERS INSIDE', views: ['orders', 'couriers'], labels: ['ORDERS', 'COURIERS'] },
        { key: 'customers', title: 'CUSTOMERS', value: 'COURIER HISTORY', views: ['customers', 'customer_check'], labels: ['CUSTOMERS', 'COURIER HISTORY'] },
        { key: 'website', title: 'WEBSITE', value: 'DOMAIN · OTHER SITE', views: ['store', 'domain', 'ext_site'], labels: ['MY WEBSITE', 'DOMAIN', 'CONNECT MY OTHER WEBSITE'] },
      ],
    },
    {
      key: 'rose_auto',
      title: 'ROSE AUTO',
      value: 'REPLIES · YES/NO · TEAM',
      subs: [
        { key: 'connect', title: 'CONNECTIONS', value: 'FACEBOOK · WHATSAPP', views: ['channels'] },
        { key: 'rules', title: 'REPLY RULES', value: 'AI REPLY CONTROL', views: ['biz_ai'] },
        { key: 'needs', title: 'NEEDS YOU', value: 'YES / NO', views: ['approvals'] },
        { key: 'inbox', title: 'PAGE INBOX', value: 'COMMENTS · POST CHECK', views: ['page_inbox'] },
        { key: 'team', title: 'TEAM & IDEAS', value: 'MIRA · ZAYAN · ARIN · NAIRA', views: ['team', 'team_ideas', 'needs_you', 'team_scores'], labels: ['TEAM LIVE', 'TEAM IDEAS', 'NEEDS YOU', 'SCORES'] },
      ],
    },
    {
      key: 'reports',
      title: 'REPORTS',
      value: 'SALES · VISITORS · COSTS',
      subs: [
        { key: 'dash', title: 'DASHBOARD', value: 'SALES', views: ['biz_dashboard'] },
        { key: 'visitors', title: 'VISITORS', value: 'WEBSITE · PIXEL', views: ['visitors'] },
        { key: 'expenses', title: 'EXPENSES', value: 'COSTS', views: ['expenses'] },
      ],
    },
    { key: 'writer', title: 'WRITER', views: ['writer'] },
  ];

  const renderBody = (view: View): React.ReactNode => {
  let body: React.ReactNode = null;
  // LOCKED (owner OK, Dec 1 2026 10:40 AM · mockup site_owner_flow_plan_v2): the website owner's 6 bars are gone from
  // WORKSPACE (MY DETAILS, ROSE SUPPORT, INSTALL ADMIN APP now sit on top of the website admin — StoreOwnerTop.tsx; MY STAFF
  // inside 16 STAFF; the shop and customer view from the admin). WORKSPACE shows ROSE's own business bars for them.
  if ((view === 'hub' || view === 'rose_hub') && siteOwner) {
    // Website owners (Settings → WORKSPACE): one list, only what the website does not already give ROSE
    body = (
      <div className="space-y-1.5">
        {bar('01', 'rose_info', 'WHAT ROSE KNOWS')}
        {bar('02', 'biz_ai', 'TONE · DISCOUNT')}
        {bar('03', 'faqs', 'OPTIONAL')}
        <SettingsBar key="channels" badge="04" title="FACEBOOK · WHATSAPP CHAT" value="KEYS" onClick={() => setView('channels')} testId="ws-channels" />
        {/* REMOVED (owner, Nov 30): SOCIAL POST bar — ROSE has no video upload; captions come from WRITER */}
        {bar('05', 'writer')}
        {bar('06', 'approvals')}
      </div>
    );
  } else if (view === 'hub' || view === 'rose_hub') {
    // Dec 2 2026 (owner): Personal / Student see the WEBSITE and ROSE ACCESS bars only once they have a website
    // (admin gave website access, or they own a shop) — then the bars appear by themselves.
    const siteBars = hasSiteAccess || ownStoreId ? (n0: number) => [bar(String(n0).padStart(2, '0'), 'store', 'WEBSITE'), bar(String(n0 + 1).padStart(2, '0'), 'domain', 'ROSE ACCESS')] : () => [];
    const personal = [bar('01', 'tasks'), bar('02', 'content'), bar('03', 'writer'), ...siteBars(4)];
    const student = [bar('01', 'notes'), bar('02', 'routine'), bar('03', 'tests'), bar('04', 'tasks'), bar('05', 'writer'), ...siteBars(6)];
    // one numbered list, no headings or gaps. Business mode: ROSE's bars here, the shop's bars inside 'BUSINESS'
    const business = grouped
      ? [
          ...(
            [
              ['biz_ai'],
              ['writer'],
              ['channels', 'KEYS'],
              ['grp_biz', businessId ? 'PROFILE · PRODUCTS · DOMAIN' : 'SET UP FIRST'],
              ['team', 'MIRA · ZAYAN · ARIN · NAIRA'],
              ['page_inbox', 'COMMENTS · MIRA · YES/NO'],
              ['visitors', 'WEBSITE · PIXEL'], ['ext_site', 'OTHER WEBSITE · PREMIUM'],
              ['team_ideas', 'NAIRA · 3 TIMES A DAY'],
            ] as Array<[View, string?]>
          ).map(([v, extra], i) => bar(String(i + 1).padStart(2, '0'), v, extra)),
        ]
      : [
          <SettingsBar key="biz_guide" badge="00" title="START HERE · GUIDE" value="SETUP" tone="accent" onClick={() => setView('biz_guide')} testId="ws-biz_guide" />,
          ...(
            [
              ['biz_profile', businessId ? 'READY' : 'SET UP'],
              ['products'],
              ['faqs'],
              ['couriers'],
              ['discounts'],
              ['biz_ai'],
              ['orders'],
              ['customers'],
              ['customer_check', 'COURIER HISTORY'],
              ['approvals'],
              ['biz_dashboard'],
              ['expenses'],
              ['channels', 'KEYS'],
              ['rose_info', 'WHAT ROSE KNOWS'],
              ['team', 'MIRA · ZAYAN · ARIN · NAIRA'],
              ['page_inbox', 'COMMENTS · MIRA · YES/NO'],
              ['visitors', 'WEBSITE · PIXEL'], ['ext_site', 'OTHER WEBSITE · PREMIUM'],
              ['team_ideas', 'NAIRA · 3 TIMES A DAY'],
            ] as Array<[View, string?]>
          ).map(([v, extra], i) => bar(String(i + 1).padStart(2, '0'), v, extra)),
        ];
    body = (
      <div className="space-y-3">
        <TutorialStrip audience={mode || 'personal'} />
        {mode === 'business' && !businessId && bizLoaded && (
          <p className="px-1 text-[11px] text-amber-300">Fill in your Business Profile first: BUSINESS → 01 BUSINESS PROFILE. Then products, orders and the dashboard work.</p>
        )}
        {allModes ? (
          <SettingsBar badge="A" title="MODE" value="ADMIN · ALL" tone="accent" hideChevron onClick={() => undefined} testId="ws-mode" />
        ) : (
          <SettingsBar badge="M" title="MODE" value={modeLabel} tone="accent" onClick={() => setView('mode')} testId="ws-mode" />
        )}
        {allModes && (
          // LOCKED (Nov 30): admin — 4 groups (PERSONAL, STUDENT, BUSINESS, WEBSITE); a group opens its own bars
          <BarGroup title="GROUPS" color="#34d399" count={ADMIN_GROUPS.length}>
            {ADMIN_GROUPS.map(([g, items], i) => bar(String(i + 1).padStart(2, '0'), g, `${items.length} BARS`))}
          </BarGroup>
        )}
        {!allModes && (
        <div className="space-y-1.5">
          {mode === 'business' && !bizLoaded ? (
            <div className="flex items-center justify-center py-8 text-xs text-slate-500">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            </div>
          ) : mode === 'business' && grouped ? (
            // LOCKED (owner, Dec 2 2026 12:26 AM): 4 compact bars that open downward (BizAccordion.tsx)
            <BizAccordion<View> items={bizAccItems} render={(v) =>
              v === 'store' ? (
                // the website admin is its own full-screen page: one tap opens it
                <SettingsBar badge="W" title="OPEN WEBSITE ADMIN" value="MY STORE" tone="accent" onClick={() => setView('store')} testId="acc-open-store" />
              ) : (
                renderBody(v)
              )
            } />
          ) : mode === 'business' ? (
            tidy(business)
          ) : mode === 'student' ? (
            tidy(student)
          ) : (
            tidy(personal)
          )}
        </div>
        )}
      </div>
    );
  } else if (isAdminGroup(view)) {
    const items = ADMIN_GROUPS.find(([g]) => g === view)?.[1] || [];
    const GC: Record<string, string> = { grp_personal: '#60a5fa', grp_student: '#a78bfa', grp_business: '#f59e0b', grp_website: '#34d399' };
    body = (
      <BarGroup title={TITLES[view]} color={GC[view] || '#2dd4bf'} count={items.length}>
        {items.map(([v, extra], i) => bar(String(i + 1).padStart(2, '0'), v, extra))}
      </BarGroup>
    );
  } else if (view === 'grp_biz') {
    body = (
      <div className="space-y-1.5">
        {!businessId && bizLoaded && <p className="px-1 text-[11px] text-amber-300">Fill in 01 BUSINESS PROFILE first. Then the other bars work.</p>}
        {tidy(
          (
            [
              ['biz_profile', businessId ? 'READY' : 'SET UP'],
              ['products'],
              ['faqs'],
              ['couriers'],
              ['discounts'],
              ['orders'],
              ['customers'],
              ['customer_check', 'COURIER HISTORY'],
              ['approvals'],
              ['biz_dashboard'],
              ['expenses'],
              ['store', 'WEBSITE'],
              ['domain', 'DNS · ROSE ACCESS'],
              ['rose_info', 'WHAT ROSE KNOWS'],
            ] as Array<[View, string?]>
          ).map(([v, extra], i) => bar(String(i + 1).padStart(2, '0'), v, extra)),
        )}
      </div>
    );
  } else if (view === 'mode') {
    body = (
      <div className="space-y-1.5">
        {(['personal', 'student', 'business'] as Mode[]).map((m, i) => (
          <SettingsSelectBar
            key={m}
            badge={String(i + 1).padStart(2, '0')}
            title={m.toUpperCase()}
            value={m === 'business' && isMinor ? '18+ ONLY' : undefined}
            selected={mode === m}
            disabled={modeBusy || (m === 'business' && isMinor)}
            onSelect={() => void changeMode(m)}
            testId={`ws-mode-${m}`}
          />
        ))}
        {modeBusy && <p className="pt-2 text-center text-xs text-slate-400">Saving...</p>}
        {modeMsg && <p className="pt-2 text-xs text-rose-300">{modeMsg}</p>}
      </div>
    );
  } else if (view === 'social') body = <WriterPanel />; // REMOVED (Nov 30): SOCIAL POST — old links land on WRITER
  // LOCKED (Nov 29 9:15 PM): TEAM LIVE on the phone (TeamLive.tsx, compact)
  else if (view === 'team') body = <TeamLive userId={userId} compact />;
  // LOCKED (Nov 29 11:45 PM): PAGE INBOX · LIVE (PageInbox.tsx, Meta webhook fb-webhook) — replaced PAGE VIDEO · REELS
  else if (view === 'page_inbox') body = <PageInbox userId={userId} onOpenRules={() => setView('biz_ai')} />;
  // Dec 7 2026 19:47 (owner OK): INBOX — Business users only (BusinessInbox.tsx)
  else if (view === 'biz_inbox') body = <BusinessInbox />;
  // LOCKED (Nov 30): VISITORS (approved mockup) — the shop's visitor board, same page as WEBSITE ADMIN → VISITORS
  else if (view === 'visitors') body = <StorePanel userId={userId} startTab="visitors" />;
  // Dec 6 2026 00:50 (owner): every Business user connects his OWN Facebook pages + ad account and sees his ads here —
  // the same box as the shop admin's Pixels and Admin 7.4 (MetaAdsBox.tsx), one connection, not a second copy
  else if (view === 'fb_ads') body = <MetaAdsBox box="rounded-xl border border-white/[0.08] bg-[#11151E] p-3" input="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white" btn="flex h-10 items-center justify-center gap-1.5 rounded-lg bg-teal-600 px-3 text-[11px] font-bold text-white disabled:opacity-60" />;
  // Dec 2 2026 (owner OK): BUSINESS › 01 SHOP ANALYTICS = the shop admin's own home dashboard, inside ROSE
  else if (view === 'shop_analytics') body = <ShopDashboard userId={userId} />;
  // Nov 30 (owner): a website made elsewhere joins ROSE with one line of code (premium/ConnectSites.tsx)
  else if (view === 'ext_site') body = <ConnectMySite />;
  else if (view === 'store_admin') body = <StoreAdminLink />; // Dec 7 2026 (owner OK): own file
  // LOCKED (Nov 30): TEAM IDEAS (approved mockup) — the team's ideas 2–3 times a day, YES / LATER / NO (TeamIdeas.tsx)
  else if (view === 'team_ideas') body = <TeamIdeas userId={userId} />;
  else if (view === 'needs_you') body = <NeedsYou />;
  else if (view === 'team_scores') body = <TeamScores />;
  else if (view === 'store') body = <StorePanel userId={userId} />;
  else if (view === 'rose_support') body = <AdminBrandPage />;
  else if (view === 'profile') body = <SiteProfile userId={userId} />;
  else if (view === 'viewas') body = <StorePanel userId={userId} startTab="viewas" />;
  else if (view === 'domain') body = <DomainAccess userId={userId} />;
  else if (view === 'writer') body = <div className="h-[calc(100dvh-140px)]"><WriterPanel /></div>;
  else if (view === 'tasks') body = <CrudSection config={TASKS} scope={uScope} />;
  else if (view === 'content') body = <CrudSection config={CONTENT} scope={uScope} />;
  else if (view === 'notes') body = <CrudSection config={NOTES} scope={uScope} />;
  else if (view === 'routine') body = <CrudSection config={ROUTINE} scope={uScope} />;
  else if (view === 'tests') body = <CrudSection config={TESTS} scope={uScope} />;
  else if (view === 'biz_profile')
    body = (
      <SingleRowForm
        table="businesses"
        match={{ owner_id: userId }}
        fields={BUSINESS_FIELDS}
        onSaved={(row) => {
          if (row?.id) setBusinessId(row.id);
          refreshAi();
        }}
      />
    );
  else if (view === 'biz_dashboard') body = <BusinessDashboard />;
  else if (view === 'biz_guide') body = <BusinessGuide businessId={businessId} onOpen={setView} />;
  else if (view === 'rose_info')
    body = siteOwner ? <RoseSiteInfo businessId={businessId} userId={userId} onOpen={setView} /> : <RoseBusinessInfo businessId={businessId} userId={userId} onOpen={setView} />;
  else if (bScope) {
    if (view === 'biz_ai')
      body = siteOwner && isOwner ? (
        <div className="space-y-4">
          <SingleRowForm table="businesses" match={{ owner_id: userId }} fields={OWNER_CONTACT_FIELDS} onSaved={refreshAi} />
          <SingleRowForm table="business_ai_settings" match={bScope} fields={AI_FIELDS} onSaved={refreshAi} />
        </div>
      ) : (
        <SingleRowForm table="business_ai_settings" match={bScope} fields={AI_FIELDS} onSaved={refreshAi} />
      );
    else if (view === 'products') body = <CrudSection config={PRODUCTS} scope={bScope} onChanged={refreshAi} />;
    else if (view === 'customers') body = <CrudSection config={CUSTOMERS} scope={bScope} />;
    else if (view === 'orders') body = <CrudSection config={ORDERS} scope={bScope} />;
    else if (view === 'expenses') body = <CrudSection config={EXPENSES} scope={bScope} />;
    else if (view === 'faqs') body = <CrudSection config={FAQS} scope={bScope} onChanged={refreshAi} />;
    else if (view === 'discounts') body = <CrudSection config={DISCOUNTS} scope={bScope} />;
    else if (view === 'approvals')
      body = (
        <CrudSection
          config={APPROVALS}
          scope={bScope}
          onChanged={() => void supabase.functions.invoke('rose-approval', { body: { action: 'notify' } }).catch(() => undefined)}
        />
      );
    else if (view === 'couriers')
      body = (
        <div className="space-y-2">
          <CourierConnect businessId={bScope.business_id} />
          <CrudSection config={COURIERS} scope={bScope} />
        </div>
      );
    else if (view === 'channels') body = <ChannelConnect />;
  }
  if (view === 'customer_check') body = <CustomerCheck shopName={bizInfo?.name} bkash={(bizInfo?.pay || '').match(/01\d{9}/)?.[0] || null} />;
  if (!body && !bScope && mode === 'business' && view !== 'hub')
    body = (
      <div className="space-y-3 py-6 text-center">
        <p className="text-sm font-bold text-white">Fill in your Business Profile first</p>
        <p className="text-[11.5px] text-slate-400">Shop name, owner name, Gmail and mobile. After that this section opens.</p>
        <button type="button" onClick={() => setView('biz_profile')} className="mx-auto flex h-10 items-center justify-center rounded-[4px] bg-teal-600 px-5 text-xs font-bold text-white">
          OPEN BUSINESS PROFILE
        </button>
      </div>
    );

  return body;
  };
  const body = renderBody(view);
  if (multi && multi.length && view === 'hub') {
    return (
      <SettingsShell title={multi.map((v) => TITLES[v]).join(' · ')} onBack={onBack}>
        <div className="space-y-6 pb-4">
          {multi.map((v) => (
            <section key={v}>
              <p className="mb-2 text-[12px] font-extrabold tracking-[0.14em] text-slate-500 dark:text-slate-300">{TITLES[v]}</p>
              {v === 'store' ? (
                <SettingsBar badge="W" title="OPEN WEBSITE ADMIN" value="MY STORE" tone="accent" onClick={() => setView('store')} testId="multi-open-store" />
              ) : (
                renderBody(v)
              )}
            </section>
          ))}
        </div>
      </SettingsShell>
    );
  }

  if (tabs && tabs.views.length && tabs.views.includes(view)) {
    return (
      <SettingsShell title={tabs.title || TITLES[view]} onBack={onBack}>
        <div className="pb-4">
          <ViewTabs views={tabs.views} cur={view} onPick={(v) => setView(v as View)} label={(v) => TITLES[v as View] || v} />
          {body}
        </div>
      </SettingsShell>
    );
  }

  // LOCKED (owner, Nov 30 — approved demo Nav-A): PC split — the group's bars on the left (the group pinned on top,
  // its own group hidden), the chosen bar's page on the right. Website owners and the full store admin keep one page.
  // Dec 2 2026: the business hub is one compact column on PC too (no left list + big right page)
  if (pcSplit && grouped && !siteOwner && view === 'hub') {
    return (
      <SettingsShell title="WORKSPACE" onBack={back}>
        <div className="mx-auto w-full max-w-[620px] pb-4">{body}</div>
      </SettingsShell>
    );
  }
  // Dec 2 2026 10:28 AM (owner, PC · Automation = admin WORKSPACE, LOCKED): the 4 groups stay in one list; a group opens
  // its bars right under it (one at a time); the chosen group and bar stay marked, so you always see where you are;
  // the bar's page opens big on the right; a group alone shows what each of its bars does.
  if (pcSplit && allModes && !siteOwner && view !== 'store' && view !== 'rose_support' && view !== 'mode') {
    const openG = isAdminGroup(view) ? view : adminGroupOf(view);
    const gi = ADMIN_GROUPS.findIndex(([g]) => g === openG);
    const items = gi >= 0 ? ADMIN_GROUPS[gi][1] : [];
    const path = [TITLES.hub, ...(openG ? [TITLES[openG]] : []), ...(!isList(view) ? [TITLES[view]] : [])].join(' › ');
    return (
      <SettingsShell title={path} onBack={back}>
        <div className="grid min-h-0 grid-cols-[360px_minmax(0,1fr)] gap-4 pb-4">
          <div className="space-y-1.5">
            <SettingsBar badge="A" title="MODE" value="ADMIN · ALL" tone="accent" hideChevron onClick={() => undefined} testId="ws-mode" />
            <BarGroup title="GROUPS" color="#34d399" count={ADMIN_GROUPS.length}>
              {ADMIN_GROUPS.map(([g, its], i) => (
                <div key={g} className="space-y-1.5">
                  <SettingsBar badge={String(i + 1).padStart(2, '0')} title={TITLES[g]} value={`${its.length} BARS`} tone={g === openG ? 'accent' : 'default'}
                    onClick={() => setView(g === openG && isAdminGroup(view) ? 'hub' : g)} testId={`ws-${g}`} />
                  {g === openG && (
                    <div className="ml-3 space-y-1.5 border-l-2 border-teal-400/60 pl-2.5">
                      {its.map(([v, extra], j) => (
                        <SettingsBar key={v} badge={`${i + 1}.${j + 1}`} title={TITLES[v]} value={extra} tone={v === view ? 'accent' : 'default'} onClick={() => setView(v)} testId={`ws-${v}`} />
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </BarGroup>
          </div>
          <div className="min-w-0">
            {!openG ? (
              <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-[12.5px] text-slate-500">বাম পাশের একটা দল (PERSONAL, STUDENT, BUSINESS, WEBSITE) চাপুন — তার বারগুলো নিচে খুলবে।</div>
            ) : isList(view) ? (
              <div className="space-y-2">
                <p className="text-[12px] font-extrabold tracking-[0.14em] text-teal-600">{TITLES[openG]} · কোন বারে কী কাজ</p>
                {items.map(([v], j) => {
                  const h = helpForTitle(TITLES[v]);
                  return (
                    <button key={v} type="button" onClick={() => setView(v)} className="block w-full rounded-xl border border-slate-200 bg-white p-3 text-left hover:border-teal-400">
                      <span className="text-[12.5px] font-extrabold text-slate-900">{gi + 1}.{j + 1} {TITLES[v]}</span>
                      <span className="mt-0.5 block text-[12px] leading-snug text-slate-600">{h ? h.join(' ') : '—'}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <>
                <p className="mb-2 text-[12px] font-extrabold tracking-[0.14em] text-teal-600">{TITLES[view]}</p>
                <BarInfo id={`t.${TITLES[view]}`} help={helpForTitle(TITLES[view])} />
                {body}
              </>
            )}
          </div>
        </div>
      </SettingsShell>
    );
  }
  if (pcSplit && !siteOwner && view !== 'store') {
    const listV = isList(view) ? view : parentOf(view) || 'hub';
    const up = listV === 'hub' ? null : parentOf(listV);
    const path = [TITLES.hub, ...(listV !== 'hub' ? [TITLES[listV]] : []), ...(!isList(view) ? [TITLES[view]] : [])].join(' › ');
    return (
      <SettingsShell title={path} onBack={back}>
        <div className="grid min-h-0 grid-cols-[300px_minmax(0,1fr)] gap-4 pb-4">
          <div className="space-y-1.5">
            {up && <SettingsBar badge="‹" title={TITLES[listV]} value={TITLES[up]} tone="accent" onClick={() => setView(up)} testId="ws-up" />}
            <div className={up ? 'border-l-2 border-white/10 pl-2.5' : ''}>{renderBody(listV)}</div>
          </div>
          <div className="min-w-0">
            {isList(view) ? (
              <div className="rounded-xl border border-dashed border-white/10 p-6 text-center text-[12.5px] text-slate-400">বাম পাশ থেকে একটা বার বাছুন — তার কাজ এখানে বড় করে দেখাবে।</div>
            ) : (
              <>
                <p className="mb-2 text-[12px] font-extrabold tracking-[0.14em] text-teal-300">{TITLES[view]}</p>
                <BarInfo id={`t.${TITLES[view]}`} help={helpForTitle(TITLES[view])} />
                {body}
              </>
            )}
          </div>
        </div>
      </SettingsShell>
    );
  }

  const shell = (
    <SettingsShell title={view === 'hub' ? 'WORKSPACE' : view === 'store' && siteOwner ? 'WEBSITE ADMIN' : TITLES[view]} onBack={back}>
      <div className="pb-4">{body}</div>
    </SettingsShell>
  );
  // website owners see their WORKSPACE pages in white (the full-screen website admin keeps its own look)
  if (siteOwner && view !== 'store')
    return <div className="light-zone flex min-h-0 flex-1 flex-col bg-slate-50 text-slate-900">{shell}</div>;
  return shell;
};
