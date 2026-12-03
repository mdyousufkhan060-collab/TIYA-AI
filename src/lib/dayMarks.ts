/**
 * DAY MARKS (owner, Dec 3 2026: "কালকে হিন্দিতে বলতে বলেছি, আজ ROSE বলল 'এইমাত্র তো হিন্দিতে বলতে বললে'").
 * His words from an earlier day carry their day and time in front, so ROSE knows they were NOT said just now
 * ("কাল রাতে বলেছিলে…"). Only his own lines are marked (her lines stay clean, so she never copies the mark).
 * Own file. LOCKED (owner, Dec 3 2026) — change only when MD YOUSUF KHAN asks.
 */
type Line = { role: 'user' | 'assistant'; text: string; at?: number };

const dayKey = (t: number) => new Date(t).toDateString();

function when(at: number): string {
  const d = new Date(at);
  const today = new Date();
  const y = new Date(today);
  y.setDate(today.getDate() - 1);
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  if (dayKey(at) === dayKey(y.getTime())) return `yesterday ${time}`;
  return `${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} ${time}`;
}

export function withDayMarks(lines: Line[]): Array<{ role: 'user' | 'assistant'; content: string }> {
  const today = dayKey(Date.now());
  return lines.map((h) => ({
    role: h.role,
    content:
      h.role === 'user' && h.at && dayKey(h.at) !== today
        ? `[said ${when(h.at)}, an earlier day, not today] ${h.text}`
        : h.text,
  }));
}
