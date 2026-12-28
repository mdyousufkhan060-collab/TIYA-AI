/**
 * 🔒 Dec 19 2026 23:25 (owner OK on chats_mockup.png): ☰ › 02 Chats — new look.
 * Tiles (chats · messages · memories, memories = this phone + ROSE Brain), Search chats, CHATS · MEMORY · HABITS switch,
 * chats grouped Pinned / Today / Earlier, ⋯ = Pin · Rename · Delete (pin + name kept on this device), Delete all with a confirm.
 * MEMORY = ROSE Brain (server, same panel as before) + memories saved on this phone. HABITS = WorkHabitsPanel.
 * Opening an old chat to continue it comes in the next step. Square, ☀/🌙. Own file; ChatsMemoryPage renders it.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, MoreHorizontal, Pencil, Pin, Search, Trash2, X } from 'lucide-react';
import { usePanelLight } from '../../hooks/usePanelLight';
import { supabase } from '../../lib/supabase';
import { ChatMessage, MemoryItem } from '../../types/tiya';
import { groupMessagesIntoChatSessions } from '../../utils/storage';
import { RoseBrainPanel } from './RoseBrainPanel';
import { WorkHabitsPanel } from './WorkHabitsPanel';
import { PcSkills } from './PcSkills';
import { OwnerFaceRow } from './OwnerFaceRow';
import { MemoryCopyCard } from './MemoryCopyCard';

type Meta = Record<string, { pin?: boolean; title?: string }>;
const KEY = 'rose_chat_meta';
const readMeta = (): Meta => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') as Meta; } catch { return {}; } };

export const ChatsList: React.FC<{
  messages: ChatMessage[]; memories: MemoryItem[]; isAdmin?: boolean;
  onDeleteSessionMessages: (ids: string[]) => void; onDeleteMemory?: (id: string) => void; onClearAll: () => void; onBack: () => void;
}> = (p) => {
  const [light] = usePanelLight();
  const C = light
    ? { page: '#F2F2F4', card: '#FFFFFF', line: '#E5E5EA', ink: '#111114', mute: '#6B6B75' }
    : { page: '#000000', card: '#111113', line: '#26262B', ink: '#F2F2F4', mute: '#8E8E98' };
  const [tab, setTab] = useState<'chats' | 'memory' | 'habits'>('chats');
  const [q, setQ] = useState('');
  const [meta, setMeta] = useState<Meta>(readMeta);
  const [menu, setMenu] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<{ id: string; text: string } | null>(null);
  const [confirmAll, setConfirmAll] = useState(false);
  const [brainN, setBrainN] = useState(0);
  useEffect(() => { void supabase.from('rose_memories').select('id', { count: 'exact', head: true }).then(({ count }) => setBrainN(count || 0)); }, []);
  const save = (m: Meta) => { setMeta(m); try { localStorage.setItem(KEY, JSON.stringify(m)); } catch { /* ignore */ } };

  const sessions = useMemo(() => groupMessagesIntoChatSessions(p.messages), [p.messages]);
  const shown = useMemo(() => {
    const k = q.trim().toLowerCase();
    if (!k) return sessions;
    return sessions.filter((s) => (meta[s.id]?.title || s.title).toLowerCase().includes(k) || p.messages.some((m) => s.messageIds.includes(m.id) && m.text.toLowerCase().includes(k)));
  }, [sessions, q, meta, p.messages]);
  const today = new Date().toDateString();
  const groups: Array<[string, typeof shown]> = [
    ['PINNED', shown.filter((s) => meta[s.id]?.pin)],
    ['TODAY', shown.filter((s) => !meta[s.id]?.pin && new Date(s.timestamp).toDateString() === today)],
    ['EARLIER', shown.filter((s) => !meta[s.id]?.pin && new Date(s.timestamp).toDateString() !== today)],
  ];
  const time = (ts: number) => (new Date(ts).toDateString() === today ? new Date(ts).toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true }) : new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }));
  const line = (i: number) => ({ borderTop: i ? `1px solid ${C.line}` : 'none' });
  const tile = (v: number, l: string) => (
    <div className="flex-1 border px-2.5 py-2" style={{ background: C.card, borderColor: C.line }}>
      <p className="text-[18px] font-bold leading-tight" style={{ color: C.ink }}>{v}</p>
      <p className="text-[10.5px]" style={{ color: C.mute }}>{l}</p>
    </div>
  );
  const memN = p.memories.length + brainN;

  const chatsView = (
    <>
      {shown.length === 0 && <p className="border px-3 py-6 text-center text-[12.5px]" style={{ background: C.card, borderColor: C.line, color: C.mute }}>{q ? 'No chat matches.' : 'No saved chats yet.'}</p>}
      {groups.filter(([, list]) => list.length).map(([label, list]) => (
        <div key={label}>
          <p className="mb-1 mt-3 px-0.5 text-[10.5px] tracking-[0.12em]" style={{ color: C.mute }}>{label}</p>
          <div className="border" style={{ background: C.card, borderColor: C.line }}>
            {list.map((s, i) => {
              const m = meta[s.id] || {};
              return (
                <div key={s.id} className="relative" style={line(i)}>
                  <div className="flex min-h-[54px] items-center gap-2.5 px-3.5 py-1.5">
                    {m.pin && <Pin className="h-3.5 w-3.5 shrink-0 text-[#E11D48]" />}
                    {renaming?.id === s.id ? (
                      <input autoFocus value={renaming.text} onChange={(e) => setRenaming({ id: s.id, text: e.target.value })}
                        onKeyDown={(e) => { if (e.key === 'Enter') { save({ ...meta, [s.id]: { ...m, title: renaming.text.trim() || undefined } }); setRenaming(null); } if (e.key === 'Escape') setRenaming(null); }}
                        onBlur={() => { save({ ...meta, [s.id]: { ...m, title: renaming.text.trim() || undefined } }); setRenaming(null); }}
                        className="h-8 min-w-0 flex-1 border bg-transparent px-2 text-[13px]" style={{ borderColor: C.line, color: C.ink }} />
                    ) : (
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13.5px] font-semibold" style={{ color: C.ink }}>{m.title || s.title}</p>
                        <p className="text-[11.5px]" style={{ color: C.mute }}>{s.messageCount} messages · {time(s.timestamp)}</p>
                      </div>
                    )}
                    <button type="button" aria-label="More" onClick={() => setMenu(menu === s.id ? null : s.id)} className="flex h-8 w-8 shrink-0 items-center justify-center" style={{ color: C.mute }}><MoreHorizontal className="h-4 w-4" /></button>
                  </div>
                  {menu === s.id && (
                    <div className="absolute right-3 top-11 z-20 w-[180px] border shadow-lg" style={{ background: C.card, borderColor: C.line }}>
                      {([
                        [m.pin ? 'Unpin' : 'Pin', <Pin key="p" className="h-4 w-4" />, () => save({ ...meta, [s.id]: { ...m, pin: !m.pin } })],
                        ['Rename', <Pencil key="r" className="h-4 w-4" />, () => setRenaming({ id: s.id, text: m.title || s.title })],
                        ['Delete', <Trash2 key="d" className="h-4 w-4" />, () => { if (window.confirm('এই চ্যাটটা মুছে দেব?')) { p.onDeleteSessionMessages(s.messageIds); const n = { ...meta }; delete n[s.id]; save(n); } }],
                      ] as Array<[string, React.ReactNode, () => void]>).map(([t, ic, fn], j) => (
                        <button key={t} type="button" onClick={() => { setMenu(null); fn(); }} className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-[13px]" style={{ ...line(j), color: t === 'Delete' ? '#E11D48' : C.ink }}>{ic}{t}</button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
      {p.messages.length > 0 && (
        <div className="mt-4">
          {!confirmAll ? (
            <button type="button" onClick={() => setConfirmAll(true)} className="h-11 w-full border border-[#E11D48] text-[12px] font-bold text-[#E11D48]">DELETE ALL CHATS</button>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => { p.onClearAll(); save({}); setConfirmAll(false); }} className="h-11 bg-[#E11D48] text-[12px] font-bold text-white">YES, DELETE ALL</button>
              <button type="button" onClick={() => setConfirmAll(false)} className="h-11 border text-[12px] font-bold" style={{ borderColor: C.line, color: C.ink }}>CANCEL</button>
            </div>
          )}
        </div>
      )}
    </>
  );

  const memoryView = (
    <div className="space-y-3 pt-3">
      <RoseBrainPanel />
      <MemoryCopyCard C={C} light={light} onAdded={(k) => setBrainN((x) => x + k)} />{/* Dec 28 2026 (owner OK): COPY MEMORY · BRING BACK */}
      {p.isAdmin && <OwnerFaceRow C={C} />}{/* Dec 23 2026 (owner OK): MY FACE, admin only */}
      <PcSkills C={C} />{/* Dec 23 2026 (owner OK): SKILLS on the PC app only */}
      {p.memories.length > 0 && (
        <div>
          <p className="mb-1 px-0.5 text-[10.5px] tracking-[0.12em]" style={{ color: C.mute }}>ON THIS PHONE{p.isAdmin ? ' · ADMIN PRIVATE' : ''}</p>
          <div className="border" style={{ background: C.card, borderColor: C.line }} data-testid="saved-memories-list">
            {p.memories.map((m, i) => (
              <div key={m.id} className="flex items-center gap-2.5 px-3.5 py-2.5" style={line(i)}>
                <p className="min-w-0 flex-1 text-[13px]" style={{ color: C.ink }}>{m.text}</p>
                {p.onDeleteMemory && <button type="button" aria-label={`Delete memory ${m.text}`} onClick={() => p.onDeleteMemory?.(m.id)} style={{ color: C.mute }}><X className="h-4 w-4" /></button>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col" style={{ background: C.page }} data-testid="chats-page">
      <header className="flex shrink-0 items-center gap-2 border-b px-2 pt-[env(safe-area-inset-top)] [min-height:calc(3.5rem+env(safe-area-inset-top))]" style={{ borderColor: C.line, background: light ? '#FFFFFF' : '#000000' }}>
        <button type="button" onClick={p.onBack} aria-label="Back" data-testid="settings-back-button" className="flex h-10 w-10 items-center justify-center text-[#E11D48]"><ChevronLeft className="h-5 w-5" /></button>
        <div className="min-w-0">
          <h1 className="text-[16px] font-bold leading-tight" style={{ color: C.ink }}>Chats</h1>
          <p className="truncate text-[11.5px]" style={{ color: C.mute }}>old chats · what ROSE remembers · habits</p>
        </div>
      </header>
      <div className="tiya-scroll flex-1 overflow-y-auto px-3.5 pb-6 pt-3">
        <div className="flex gap-1.5">{tile(sessions.length, 'chats')}{tile(p.messages.length, 'messages')}{tile(memN, memN === 1 ? 'memory' : 'memories')}</div>
        <label className="mt-2 flex items-center gap-2 border px-2.5" style={{ background: C.card, borderColor: C.line }}>
          <Search className="h-4 w-4 shrink-0" style={{ color: C.mute }} />
          <input value={q} onChange={(e) => { setQ(e.target.value); setTab('chats'); }} placeholder="Search chats" className="h-10 min-w-0 flex-1 bg-transparent text-[13px] outline-none" style={{ color: C.ink }} />
          {q && <button type="button" onClick={() => setQ('')} aria-label="Clear search" style={{ color: C.mute }}><X className="h-4 w-4" /></button>}
        </label>
        <div className="mt-2 flex border" style={{ background: C.card, borderColor: C.line }}>
          {([['chats', 'CHATS'], ['memory', 'MEMORY'], ['habits', 'HABITS']] as const).map(([k, t]) => (
            <button key={k} type="button" onClick={() => setTab(k)} className="h-9 flex-1 text-[12px] font-bold" style={tab === k ? { background: C.ink, color: C.card } : { color: C.mute }}>{t}</button>
          ))}
        </div>
        {tab === 'chats' ? chatsView : tab === 'memory' ? memoryView : <div className="pt-3"><WorkHabitsPanel /></div>}
      </div>
    </div>
  );
};
export default ChatsList;
