/**
 * INBOX · e-mail in (Dec 7 2026, owner OK rose_business_inbox_mockup). Its own function.
 * A business forwards its website e-mail to <inbox_key>@inbox.myrosebd.com; the mail service (Brevo inbound parsing)
 * posts each mail here and it lands in business_messages (channel 'email') — the INBOX shows it.
 * Unknown addresses are ignored; the 12-letter key is the only thing that opens a business. Nothing is sent back.
 */
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const ok = (b: unknown) => new Response(JSON.stringify(b), { headers: { 'Content-Type': 'application/json' } });

type Mail = { to: string[]; fromName: string; fromAddr: string; subject: string; text: string; id: string };

function addr(x: unknown): string {
  if (!x) return '';
  if (typeof x === 'string') return (x.match(/[^\s<>"']+@[^\s<>"']+/) || [''])[0];
  const o = x as Record<string, unknown>;
  return String(o.Address || o.address || o.email || '');
}

// Brevo inbound: { items: [{ Recipients, To, From, Subject, ExtractedMarkdownMessage, RawTextBody, MessageId }] }
// other services: { to, from, subject, text }
function parse(body: Record<string, unknown>): Mail[] {
  const items = Array.isArray(body.items) ? (body.items as Record<string, unknown>[]) : [body];
  return items.map((it) => {
    const to = [
      ...((it.Recipients as unknown[]) || []),
      ...(((it.To as unknown[]) || []) as unknown[]),
      ...(it.to ? (Array.isArray(it.to) ? (it.to as unknown[]) : [it.to]) : []),
    ].map(addr).filter(Boolean);
    const from = (it.From || it.from) as Record<string, unknown> | string | undefined;
    const fromAddr = addr(from);
    const fromName = typeof from === 'object' && from ? String(from.Name || from.name || '') : '';
    const text = String(it.ExtractedMarkdownMessage || it.RawTextBody || it.text || it.plain || '').trim();
    return { to, fromName, fromAddr, subject: String(it.Subject || it.subject || '').trim(), text, id: String(it.MessageId || it.Uuid || it.message_id || '') };
  });
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return ok({ ok: true, info: 'ROSE inbox e-mail' });
  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { return ok({ ok: false }); }
  let saved = 0;
  for (const m of parse(body)) {
    const keys = m.to.map((t) => (t.toLowerCase().match(/^([a-z0-9]{6,32})@inbox\.myrosebd\.com$/) || [])[1]).filter(Boolean);
    if (!keys.length || !(m.text || m.subject)) continue;
    const { data: b } = await db.from('businesses').select('id').in('inbox_key', keys).limit(1).maybeSingle();
    if (!b) continue;
    const ext = 'e:' + (m.id || `${m.fromAddr}:${m.subject}:${m.text.slice(0, 80)}`).slice(0, 200);
    const { data: dup } = await db.from('business_messages').select('id').eq('business_id', b.id).eq('ext_id', ext).limit(1).maybeSingle();
    if (dup) continue;
    const who = m.fromName ? `${m.fromName} · ${m.fromAddr}` : m.fromAddr || 'E-mail';
    const text = (m.subject ? `${m.subject}\n` : '') + m.text;
    const { error } = await db.from('business_messages').insert({
      business_id: b.id, channel: 'email', direction: 'in', body: text.slice(0, 4000), customer_name: who.slice(0, 160), sender_id: m.fromAddr.slice(0, 160), ext_id: ext, status: 'new',
    });
    if (!error) saved++;
  }
  return ok({ ok: true, saved });
});
