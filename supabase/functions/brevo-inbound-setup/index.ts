/**
 * DONE Dec 7 2026 20:47: Brevo inbound webhook id 2724746 created (inbox.myrosebd.com → inbox-email).
 * Switched off so it can never create a second one. Nothing here runs any more.
 */
Deno.serve(() => new Response(JSON.stringify({ ok: true, done: true, webhook_id: 2724746 }), { headers: { 'Content-Type': 'application/json' } }));
