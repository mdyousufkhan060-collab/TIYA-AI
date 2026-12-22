/**
 * 🔒 Dec 18 2026 (owner MD YOUSUF KHAN OK, mockup Agent-Upgrades-mockup + "অটোমেটিক ভাসবে"): AGENT UPGRADES.
 * A panel that floats in on the RIGHT side of IRIS's big stage (IrisStage). One numbered bar per agent (MIRA, ARIN, ZAYAN,
 * NAIRA, ROSE); a bar with a waiting proposal shows "1 NEW" and opens to NOW · CHANGE · HOW · LEARNED · RISK with
 * YES, UPGRADE / LATER / NO. YES on a skill upgrade adds the lines to that agent's playbook at once (agent_upgrade_decide);
 * an applied one shows UNDO (agent_upgrade_undo). A code upgrade shows a ready request to COPY for the developer.
 * Owner only: the rows are readable only by the owner (RLS _iris_is_owner) and both RPCs check the owner again.
 * Opens by itself when something new is waiting. Own file; IrisStage only places <AgentUpgrades />.
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

type Up = { id: string; agent: string; title: string; now_text: string | null; change_text: string | null; how_text: string | null; learned_text: string | null; risk_text: string | null; links: string[]; kind: 'skill' | 'code'; rules: string[]; dev_request: string | null; status: string; created_at: string };
const AG: Array<[string, string, string, string]> = [
  ['mira', 'MIRA', 'কাস্টমারের উত্তর', '#e11d74'],
  ['arin', 'ARIN', 'অর্ডার · কুরিয়ার · অ্যাড', '#d97706'],
  ['zayan', 'ZAYAN', 'ভিডিও · সোশ্যাল', '#2563eb'],
  ['naira', 'NAIRA', 'চেক · রিপোর্ট', '#0d9488'],
  ['rose', 'ROSE', 'লিডার · ROSE অ্যাপ', '#be185d'],
];
const K = 'w-[70px] shrink-0 pt-0.5 text-[10.5px] font-extrabold tracking-wider';

export const AgentUpgrades: React.FC<{ inline?: boolean }> = ({ inline = false }) => { // 🔒 Dec 22 2026: inline = inside RAFI's block 06
  const [rows, setRows] = useState<Up[]>([]);
  const [open, setOpen] = useState(false);
  const [bar, setBar] = useState('');
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');
  const load = () => void supabase.from('agent_upgrades').select('*')
    .or(`status.in.(new,later),and(status.eq.yes,decided_at.gte.${new Date(Date.now() - 7 * 86400000).toISOString()})`)
    .order('created_at', { ascending: false }).limit(40)
    .then(({ data }) => {
      const r = (data || []) as Up[];
      setRows(r);
      const first = r.find((x) => x.status === 'new');
      if (first) { setBar((b) => b || first.agent); if (window.innerWidth >= 1024) setOpen(true); } /* 🔒 Dec 21 2026 (owner: "রাফি আসলে খালি ব্লক, গোল দেখায় না"): on the phone it no longer covers RAFI's globe — only the side tab shows; tap opens */ // floats in by itself when something is waiting
    });
  useEffect(() => { load(); }, []);

  const mine = (a: string) => rows.filter((x) => x.agent === a);
  const waiting = rows.filter((x) => x.status === 'new').length;
  const act = async (u: Up, choice: 'yes' | 'later' | 'no' | 'undo') => {
    setBusy(u.id); setMsg('');
    const { data, error } = choice === 'undo'
      ? await supabase.rpc('agent_upgrade_undo', { p_id: u.id })
      : await supabase.rpc('agent_upgrade_decide', { p_id: u.id, p_choice: choice });
    setBusy('');
    if (error) { setMsg('হয়নি, আবার চেষ্টা করুন।'); return; }
    setMsg(data === 'applied' ? `✓ ${u.agent.toUpperCase()} আপগ্রেড চালু হলো।` : data === 'undone' ? '↺ আগের অবস্থায় ফিরেছে।' : data === 'yes' ? '✓ ঠিক আছে — developer-এর লেখা কপি করে পাঠান।' : '✓ রাখা হলো।');
    load();
  };

  return (
    <>
      {!open && !inline && (
        <button type="button" onClick={() => setOpen(true)} data-testid="iris-upgrades-tab"
          className="fixed right-0 top-1/2 z-[242] -translate-y-1/2 rounded-l-xl border border-r-0 border-[#DC2626] bg-[#111111] px-2 py-3 text-[10.5px] font-extrabold tracking-wider text-[#FCA5A5] [writing-mode:vertical-rl]">
          AGENT UPGRADES{waiting ? ` · ${waiting}` : ''}
        </button>
      )}
      {(open || inline) && (
        <aside data-testid="iris-upgrades" className={inline ? 'text-[#ededed]' : "fixed bottom-28 right-2 top-12 z-[242] w-[calc(100%-16px)] max-w-[440px] overflow-y-auto rounded-2xl border border-[#2a2a2a] bg-[#0a0a0a]/95 p-4 text-[#ededed] backdrop-blur-md"}
          style={{ animation: 'ir-in .45s ease-out' }}>
          <div className="mb-1 flex items-center gap-2">
            <span className="text-[15px] font-extrabold tracking-wide">AGENT UPGRADES</span>
            <span className="rounded-full bg-[#3a1010] px-2 py-0.5 text-[10px] font-bold text-[#FCA5A5]">by RAFI · owner only</span>
            {!inline && <button type="button" onClick={() => setOpen(false)} className="ml-auto rounded-full border border-white/15 px-2 text-[13px] text-slate-300 hover:bg-white/10" aria-label="Close">×</button>}
          </div>
          <p className="mb-3 text-[12.5px] leading-snug text-[#a8a8a8]">রাফি খুঁজে দেখে কে কোথায় ভুল করছে আর অন্যরা AI কীভাবে উন্নত করছে। প্রত্যেক এজেন্টের জন্য একটা করে প্রস্তাব — আপনার YES ছাড়া কিছু বদলায় না।</p>
          {msg && <p className="mb-2 rounded-lg bg-emerald-500/10 px-2 py-1.5 text-[12.5px] text-emerald-300">{msg}</p>}
          {AG.map(([a, name, tag, color], i) => {
            const list = mine(a);
            const fresh = list.filter((x) => x.status === 'new').length;
            const isOpen = bar === a;
            return (
              <div key={a} className="mb-1.5">
                <button type="button" onClick={() => setBar(isOpen ? '' : a)} data-testid={`upg-bar-${a}`}
                  className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left ${isOpen ? 'border-[#DC2626] bg-[#111111]' : 'border-[#262626] bg-[#141414]'}`}>
                  <span className="w-5 text-[11px] text-[#8a8a8a]">{String(i + 1).padStart(2, '0')}</span>
                  <span className="grid h-7 w-7 place-items-center rounded-lg text-[11px] font-bold text-white" style={{ background: color }}>{name[0]}</span>
                  <span className="min-w-0 flex-1"><span className="block text-[13.5px] font-bold leading-tight">{name}</span><span className="block border-t border-[#2e2e2e] pt-0.5 text-[11.5px] text-[#a8a8a8]">{tag}</span></span>
                  {fresh > 0 && <span className="rounded-full bg-[#1f3b2c] px-2 py-0.5 text-[10px] font-bold text-[#7de3a7]">{fresh} NEW</span>}
                  <span className="text-[16px] text-[#8a8a8a]">{isOpen ? '⌄' : '›'}</span>
                </button>
                {isOpen && (
                  <div className="mt-1 space-y-2">
                    {!list.length && <p className="rounded-xl border border-[#262626] bg-[#111111] p-3 text-[12.5px] text-[#a8a8a8]">এখন কোনো প্রস্তাব নেই। IRIS প্রতিদিন দেখছে।</p>}
                    {list.map((u) => (
                      <div key={u.id} className="rounded-xl border border-[#DC2626] bg-[#111111] p-3">
                        <p className="mb-2 text-[13px] font-bold">{u.title} <span className="text-[10px] font-semibold text-[#9a9a9a]">· {u.kind === 'skill' ? 'SKILL' : 'CODE'} · {u.status.toUpperCase()}</span></p>
                        {([['NOW', u.now_text, 'text-[#ff9f8a]'], ['CHANGE', u.change_text, 'text-[#7de3a7]'], ['HOW', u.how_text, 'text-[#8fc1ff]'], ['LEARNED', u.learned_text, 'text-[#FCA5A5]'], ['RISK', u.risk_text, 'text-[#ffd27a]']] as Array<[string, string | null, string]>)
                          .filter(([, v]) => v).map(([k, v, c]) => (
                            <div key={k} className="mb-1.5 flex gap-2"><span className={`${K} ${c}`}>{k}</span><span className="text-[12.5px] leading-snug text-[#e6e6e6]">{v}</span></div>
                          ))}
                        {u.kind === 'skill' && u.rules.length > 0 && (
                          <div className="mb-1.5 flex gap-2"><span className={`${K} text-[#a8a8a8]`}>RULES</span><span className="text-[11.5px] leading-snug text-[#c4c4c4]">{u.rules.map((r, j) => <span key={j} className="block">• {r}</span>)}</span></div>
                        )}
                        {u.links?.length > 0 && <p className="mb-2 text-[11px] text-[#9a9a9a]">{u.links.map((l, j) => <a key={j} href={l} target="_blank" rel="noopener noreferrer" className="mr-2 underline">source {j + 1}</a>)}</p>}
                        {u.kind === 'code' && u.dev_request && (
                          <button type="button" onClick={() => { void navigator.clipboard?.writeText(u.dev_request || ''); setMsg('✓ developer-এর লেখা কপি হয়েছে।'); }}
                            className="mb-2 w-full rounded-lg border border-[#3f3f3f] py-1.5 text-[12px] font-bold text-[#8fc1ff]">COPY REQUEST FOR DEVELOPER</button>
                        )}
                        {(u.status === 'new' || u.status === 'later') && (
                          <div className="flex gap-2">
                            <button type="button" disabled={busy === u.id} onClick={() => void act(u, 'yes')} className="flex-1 rounded-lg bg-emerald-600 py-2 text-[12.5px] font-extrabold text-white disabled:opacity-50">YES, UPGRADE</button>
                            {u.status === 'new' && <button type="button" disabled={busy === u.id} onClick={() => void act(u, 'later')} className="flex-1 rounded-lg bg-[#2a2a2a] py-2 text-[12.5px] font-extrabold disabled:opacity-50">LATER</button>}
                            <button type="button" disabled={busy === u.id} onClick={() => void act(u, 'no')} className="flex-1 rounded-lg border border-[#3f3f3f] py-2 text-[12.5px] font-extrabold text-[#a8a8a8] disabled:opacity-50">NO</button>
                          </div>
                        )}
                        {u.status === 'yes' && u.kind === 'skill' && (
                          <button type="button" disabled={busy === u.id} onClick={() => void act(u, 'undo')} className="w-full rounded-lg border border-[#3f3f3f] py-1.5 text-[12px] font-bold text-[#a8a8a8] disabled:opacity-50">UNDO</button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </aside>
      )}
    </>
  );
};
