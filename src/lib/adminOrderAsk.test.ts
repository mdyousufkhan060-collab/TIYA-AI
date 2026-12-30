import { expect, it } from 'vitest';
import { shortReport } from './adminOrderAsk';
const q = 'A: আজ ০টা নতুন অর্ডার; পাঠানো বাকি কোনো অর্ডার নেই';
it('quiet shops are one number', () => { expect(shortReport([q, q])).toContain('২টা দোকান দেখেছি'); const r = shortReport([q, 'IYABD: আজ ২টা নতুন অর্ডার; ১টা পাঠানো বাকি']); expect(r).toContain('IYABD'); expect(r).toContain('বাকি ১টা'); expect(r).not.toContain('A:'); });
