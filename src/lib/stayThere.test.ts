import { describe, expect, it } from 'vitest';
import { hereInstead, namesPlace, noteStep, plainReport, stayAfterReplies, staying } from './stayThere';
const A = (app: string) => ({ action: 'open_app', app }) as never;
describe('she stays where she worked', () => {
  it('second order = here', () => {
    stayAfterReplies();
    for (const s of ['আবার রিপ্লাই কমেন্ট করো', 'আরেকবার কমেন্টের রিপ্লাই দাও', 'রিপ্লাই করো আবার']) expect((hereInstead(A('open latest post comments'), s) as never as { app: string })?.app, s).toBe('open comments here');
    expect(hereInstead(A('open post 3 comments'), 'তিন নম্বর ভিডিওতে রিপ্লাই কমেন্ট করো')).toBeNull();
    expect(hereInstead(A('open latest post comments'), 'ইসলাম বলছে পেজে গিয়ে রিপ্লাই কমেন্ট করো')).toBeNull();
    expect(hereInstead(A('open latest post comments'), '৩ দিন আগের ভিডিওতে রিপ্লাই কমেন্ট করো')).toBeNull();
  });
  it('leaves only when told', () => {
    stayAfterReplies(); noteStep(A('scroll down')); noteStep(A('open comments here')); expect(staying()).toBe(true);
    noteStep({ action: 'close_opened' } as never); expect(staying()).toBe(false);
    expect(hereInstead(A('open latest post comments'), 'আবার রিপ্লাই কমেন্ট করো')).toBeNull();
  });
  it('report once', () => { expect(plainReport('সব রিপ্লাই কমপ্লিট: ৭টা (A, B)। Tell him by name that all replies are done, then ask him: এখন আর কী করবো বলো?')).toBe('সব রিপ্লাই কমপ্লিট: ৭টা (A, B)।'); expect(namesPlace('আবার রিপ্লাই করো')).toBe(false); });
});
