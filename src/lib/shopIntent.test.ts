import { expect, it } from 'vitest';
import { detectShopAsk, shopPlainLine } from './shopIntent';
it('a what-if is no report', () => { for (const q of ['সেল না হলে কী হবে?', 'দোকানে বিক্রি না হলে কি হবে', 'যদি সেল না হয়']) expect(detectShopAsk(q)).toBeNull(); expect(detectShopAsk('আজ কত বিক্রি হলো?')).toEqual({ action: 'summary', days: 1 }); });
it('the admin gets the short report, never only ok', () => { expect(shopPlainLine({ ok: true, admin: true, report_lines: ['A: আজ ০টা নতুন অর্ডার; পাঠানো বাকি কোনো অর্ডার নেই'] })).toContain('আজ এখনো কোনো দোকানে'); });
