/**
 * 🔒 Dec 25 2026 (owner OK 23:21, 23:25, ROSE-PC-colour-look-demo): the coloured PC home (new look) — fills the whole middle.
 * Old look = NeonPcHome, unchanged. Left: TEAM ON SCREEN (three colour dots each, tap a dot = that colour; tap the card = that
 * one's day) + TODAY'S WORK · centre: the shop's day (only for a shop owner, real numbers) → the big ring with small live
 * chips → name, STOP, wave → seven buttons · bottom right: tasks and news. The chat on the right stays (DesktopRosePanel).
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { NeonPcHome } from '../desktop/NeonPcHome';
import { AgentReport } from '../desktop/AgentReport';
import { PcThinking } from '../desktop/PcThinking';
import { isVoiceMuted, onVoiceMuted, setVoiceMuted } from '../../lib/voiceMute';
import { usePanelLight } from '../../hooks/usePanelLight';
import { openNewsView } from '../../lib/newsLive';
import { LOOK_COLORS, lookColor, lookPick, setLookColor, useRoseLook, type LookId } from '../../lib/roseLook';
import { LookBall, LookWave } from './LookBall';
import { bn, clock, useLookAgent, lookOn, lookText, useLookNews, useLookTasks, useLookTeam, useShopDay } from './lookData';

type P = React.ComponentProps<typeof NeonPcHome> & { onShop: () => void; onTasks: () => void };
const EMO = '"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif';

export const LookPcHome: React.FC<P> = ({ onShop, onTasks, ...p }) => (useRoseLook() === 'old' ? <NeonPcHome {...p} /> : <NewPcHome {...p} onShop={onShop} onTasks={onTasks} />);

const NewPcHome: React.FC<P> = (p) => {
  const [light] = usePanelLight();
  const who = useLookAgent();
  const c = who.color, ct = lookText(c, light); // ct = the colour as letters
  const ink = light ? '#141414' : '#fff', mute = light ? '#5a5d66' : '#a9acb6';
  const card: React.CSSProperties = { border: `1.5px solid ${c}55`, background: light ? '#ffffffee' : '#0a0a0ccc', transition: 'border-color .5s' };
  const [micMuted, setMicMuted] = useState(isVoiceMuted());
  useEffect(() => onVoiceMuted(setMicMuted), []);
  const vs = p.voiceState;
  const voiceOn = ['connecting', 'listening', 'thinking', 'speaking'].includes(vs), speaking = vs === 'speaking';
  const lvl = voiceOn && !micMuted ? Math.min(1, Math.max(0, p.level || 0)) : 0;
  const label = vs === 'connecting' ? 'CONNECTING...' : vs === 'listening' ? (micMuted ? 'MIC OFF' : 'LISTENING...') : vs === 'thinking' ? 'THINKING...' : speaking ? 'SPEAKING' : 'TAP TO TALK';
  const team = useLookTeam(p.userId, Boolean(p.isAdmin));
  const tasks = useLookTasks(p.userId);
  const news = useLookNews();
  const shop = useShopDay(p.userId, p.business);
  const next = tasks.find((t) => !t.done);
  const working = team.filter((m) => m.now).length;
  const today = team.flatMap((m) => m.mine.map((t) => ({ t, m }))).sort((a, b) => +new Date(b.t.created_at) - +new Date(a.t.created_at));
  const [rep, setRep] = useState<string | null>(null);
  const closeRep = useCallback(() => setRep(null), []);
  const repOf = team.find((m) => m.id === rep);

  // the ring takes all the room it has (big screen = big)
  const room = useRef<HTMLDivElement>(null);
  const [sz, setSz] = useState({ s: 380, w: 700 });
  useEffect(() => { const el = room.current; if (!el) return; const f = () => setSz({ s: Math.round(Math.max(170, Math.min(el.clientHeight - 14, el.clientWidth * 0.62))), w: el.clientWidth }); f(); const ro = new ResizeObserver(f); ro.observe(el); return () => ro.disconnect(); }, [rep]);

  const emo = (e: string, s = 18) => <span aria-hidden="true" style={{ fontSize: s, lineHeight: 1, fontFamily: EMO }}>{e}</span>;
  const head = (t: string, r?: React.ReactNode) => <div className="flex items-center text-[12px] font-extrabold tracking-[0.06em]" style={{ color: ct }}>{t}<span className="ml-auto text-[12px] font-semibold tracking-normal" style={{ color: mute }}>{r}</span></div>;
  const max = Math.max(1, ...(shop?.week || [1]));
  const pts = (shop?.week || []).map((v, i) => `${(i / 6) * 100} ${26 - (v / max) * 22}`);
  const stats: Array<[string, string, string, () => void]> = shop?.shop ? [
    ['আজকের বিক্রি', `৳${bn(Math.round(shop.sales).toLocaleString('en-IN'))}`, '💰', p.onShop],
    ['নতুন অর্ডার', `${bn(shop.waiting)}টা`, '📦', p.onShop],
    ...(shop.messages !== null ? [['আজকের মেসেজ', `${bn(shop.messages)}টা`, '💬', p.onInbox] as [string, string, string, () => void]] : []),
    ...(shop.visitors !== null ? [['আজ দোকান দেখেছে', `${bn(shop.visitors)} জন`, '👀', p.onShop] as [string, string, string, () => void]] : []),
  ] : [];
  // live facts only (not buttons, so nothing is there twice)
  const doneN = today.filter((x) => x.t.status === 'done').length, leftN = tasks.filter((t) => !t.done).length;
  const diff = shop?.shop ? shop.week[6] - shop.week[5] : 0;
  const facts: Array<[string, string, number]> = [
    ['📅', bn(new Date().toLocaleDateString('bn-BD', { weekday: 'long', day: 'numeric', month: 'long' })), 205],
    ['👥', working ? `${bn(working)} জন কাজে` : 'টিম তৈরি', 180],
    ['✅', `আজ ${bn(doneN)}টা কাজ শেষ`, 155],
    ...(shop?.shop ? [['📦', `আজ ${bn(shop.orders)}টা অর্ডার`, -25], ['📈', diff === 0 ? 'কালকের সমান বিক্রি' : `কালকের চেয়ে ৳${bn(Math.abs(Math.round(diff)).toLocaleString('en-IN'))} ${diff > 0 ? 'বেশি' : 'কম'}`, 0]] as Array<[string, string, number]> : []),
    ...(shop && !shop.shop && shop.messages !== null ? [['💬', `আজ ${bn(shop.messages)}টা মেসেজ এসেছে`, -25] as [string, string, number]] : []), // no shop of his own: no ৳০ cards
    ['⏰', leftN ? `${bn(leftN)}টা কাজ বাকি` : 'কাজ বাকি নেই', shop ? 25 : 0],
  ];
  const buttons: Array<[string, string, () => void, number?]> = [
    ['TEAM', '👥', p.onTeam], ['MEMORY', '💡', p.onMemory], ['INBOX', '✉️', p.onInbox, p.business ? p.unread : 0],
    ...(p.business ? [['MY SHOP', '🛍️', p.onShop] as [string, string, () => void]] : []),
    ['EDITOR', '🎬', () => { window.open('/edit/', '_blank', 'noopener'); }], ['PC', '🖥️', p.onTakeScreen], ['SETTINGS', '⚙️', p.onSettings],
  ];
  const chipsOn = sz.w > sz.s + 250;

  return (
    <div data-testid="neon-pc-home" className="relative flex h-full min-h-0 gap-3 overflow-hidden" style={{ color: ink, background: `radial-gradient(circle at 58% 48%, ${c}${light ? '3a' : '55'}, transparent 52%), radial-gradient(circle at 0 100%, ${c}${light ? '20' : '2c'}, transparent 36%), ${light ? '#fff' : '#000'}` }}>
      <PcThinking light={light} />
      {/* the chat beside it takes the same colour on its edge */}
      <style>{`[data-testid="pc-rose-chat"]{border-color:${c}88 !important;box-shadow:inset 0 3px 0 ${c}}`}</style>
      {!p.hideTeam && (
        <div className="flex w-[clamp(230px,24%,340px)] shrink-0 flex-col gap-2">
          {head('TEAM ON SCREEN', working ? `${bn(working)} জন কাজে` : 'তৈরি')}
          {team.map((m) => {
            const mc = lookColor(m.id), on = who.id === m.id, id = m.id as LookId;
            return (
              <div key={m.id} className="flex shrink-0 items-center gap-2.5 px-2.5 py-2" style={{ border: `1.5px solid ${mc}${on || rep === m.id ? '' : '66'}`, background: `${mc}${on ? '30' : '12'}`, boxShadow: on ? `0 0 12px ${mc}88` : 'none' }}>
                <button type="button" onClick={() => setRep(rep === m.id ? null : m.id)} data-testid={`pc-team-${m.id}`} className="flex min-w-0 flex-1 items-center gap-2.5 text-left">
                  <img src={m.photo} alt="" className="h-11 w-11 shrink-0 object-cover" style={{ borderRadius: '50%', border: `2.5px solid ${mc}`, background: '#fff' }} />
                  <span className="min-w-0 flex-1"><b className="flex items-center gap-1.5 text-[14px] font-extrabold">{m.name}{m.tag && <span className="text-[11px] font-semibold" style={{ color: lookText(mc, light) }}>{m.tag}</span>}{m.now && <i className="h-2 w-2" style={{ background: '#22c55e', borderRadius: '50%' }} />}</b><small className="block truncate text-[11.5px]" style={{ color: mute }}>{m.now ? m.now.title : m.mine.length ? `আজ ${bn(m.mine.length)}টা কাজ` : m.role}</small></span>
                </button>
                <span className="flex flex-col gap-1" role="group" aria-label={`${m.name} colour`}>{LOOK_COLORS[id].map((x, i) => <button key={x.en} type="button" title={x.bn} aria-label={`${m.name}: ${x.en}`} onClick={() => setLookColor(id, i)} style={{ width: 13, height: 13, borderRadius: '50%', background: x.hex, outline: lookPick(id) === i ? `2px solid ${ink}` : 'none', outlineOffset: 1 }} />)}</span>
              </div>);
          })}
          <button type="button" onClick={p.onTeam} className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-hidden p-3 text-left" style={card}>
            {head("TODAY'S WORK", today.length ? `${bn(today.length)}টা` : '')}
            {today.length === 0 && <span className="text-[12.5px]" style={{ color: mute }}>আজ এখনো কাজ নেই</span>}
            {today.slice(0, 14).map(({ t, m }) => <span key={t.id} className="flex shrink-0 items-center gap-2 text-[12.5px]"><i className="w-[38px] shrink-0 not-italic" style={{ color: mute }}>{clock(t.created_at)}</i><img src={m.photo} alt="" className="h-5 w-5 shrink-0 object-cover" style={{ borderRadius: '50%', background: '#fff' }} /><span className="min-w-0 flex-1 truncate">{t.title}</span><span style={{ color: t.status === 'done' ? '#16A34A' : t.status === 'failed' ? '#e11d48' : ct }}>{t.status === 'done' ? '✓' : t.status === 'failed' ? '✕' : '…'}</span></span>)}
          </button>
        </div>
      )}

      {repOf ? (
        <div className="min-h-0 min-w-0 flex-1"><AgentReport userId={p.userId} agent={{ id: repOf.id, name: repOf.name, color: lookColor(repOf.id), photo: repOf.photo, title: repOf.name, line: repOf.role }} light={light} onClose={closeRep} /></div>
      ) : (
        <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2.5">
          {stats.length > 0 && (
            <div className="grid shrink-0 gap-2.5" style={{ gridTemplateColumns: `repeat(${stats.length}, minmax(0,1fr))` }}>
              {stats.map(([a, b, e, go], i) => (
                <button key={a} type="button" onClick={go} className="min-w-0 px-3 py-2 text-left" style={card}>
                  <span className="flex items-center text-[12.5px] font-semibold" style={{ color: mute }}><span className="truncate">{a}</span><span className="ml-auto">{emo(e, 16)}</span></span>
                  <b className="block text-[22px] leading-tight">{b}</b>
                  {i === 0 && <svg width="100%" height="26" viewBox="0 0 100 28" preserveAspectRatio="none" aria-label="গত ৭ দিনের বিক্রি"><path d={`M0 28 L${pts.join(' L')} L100 28Z`} fill={c} opacity=".2" /><path d={`M${pts.join(' L')}`} fill="none" stroke={c} strokeWidth="2" vectorEffect="non-scaling-stroke" /></svg>}
                </button>))}
            </div>
          )}
          <div ref={room} className="relative grid min-h-0 flex-1 place-items-center">
            <LookBall who={who} color={c} size={sz.s} light={light} voiceOn={voiceOn} speaking={speaking} level={lvl} onTap={p.onToggleVoice} />
            {chipsOn && facts.map(([e, t, deg]) => {
              const a = (deg * Math.PI) / 180, x = Math.cos(a) * Math.min(sz.s * 0.68, sz.w / 2 - 86), y = Math.sin(a) * sz.s * 0.68;
              return <span key={e} className="pointer-events-none absolute flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-[12.5px] font-bold" style={{ ...card, background: light ? '#fff' : '#0a0a0c', left: '50%', top: '50%', transform: `translate(calc(-50% + ${x.toFixed(0)}px), calc(-50% + ${y.toFixed(0)}px))`, boxShadow: `0 0 10px ${c}55` }}>{emo(e, 15)}{t}</span>;
            })}
          </div>
          <div className="flex shrink-0 items-center justify-center gap-5">
            <button type="button" onClick={p.onToggleVoice} data-testid="pc-stop" className="h-11 px-7 text-[15px] font-extrabold active:scale-95" style={{ background: c, color: lookOn(c), boxShadow: `0 0 16px ${c}`, transition: 'background .5s' }}>{voiceOn ? '■ STOP' : '▶ TALK'}</button>
            <span className="text-center"><b className="block pl-[0.3em] text-[32px] font-extrabold leading-none tracking-[0.3em]" style={{ color: light ? ct : '#fff', textShadow: light ? 'none' : `0 0 20px ${c}` }}>{who.name}</b><b className="text-[11.5px]" style={{ color: ct }}>{label}</b></span>
            <LookWave color={c} n={28} h={34} on={voiceOn} speaking={speaking} level={lvl} />
            <button type="button" onClick={() => setVoiceMuted(!micMuted)} aria-label={micMuted ? 'Mic off, tap to turn on' : 'Turn my mic off'} className="relative grid h-11 w-11 place-items-center" style={{ ...card, ...(micMuted ? { borderColor: '#e11d48' } : {}) }}>{emo('🎙️', 19)}{micMuted && <i aria-hidden="true" style={{ position: 'absolute', width: 28, height: 2.5, background: '#e11d48', transform: 'rotate(-45deg)' }} />}</button>
          </div>
          <div className="grid shrink-0 grid-cols-2 gap-2.5">
            <button type="button" onClick={p.onTasks} className="min-w-0 px-3 py-2 text-left text-[12.5px]" style={card}>{head('TODAY TASKS', tasks.length ? `${bn(tasks.filter((t) => t.done).length)}/${bn(tasks.length)}` : '')}<span className="mt-1 block truncate">{next ? `${clock(next.due_at)} · ${next.title}` : tasks.length ? 'সব কাজ শেষ ✓' : 'আজ কোনো কাজ নেই'}</span></button>
            <button type="button" onClick={() => openNewsView('', 'chat')} className="min-w-0 px-3 py-2 text-left text-[12.5px]" style={card}>{head('TODAY NEWS', '›')}<span className="mt-1 block truncate">{news[0] || 'খবর আসছে…'}</span></button>
          </div>
          <div className="grid shrink-0 gap-2" style={{ gridTemplateColumns: `repeat(${buttons.length}, minmax(0,1fr))` }}>
            {buttons.map(([n, e, go, badge]) => <button key={n} type="button" onClick={go} data-testid={`pc-box-${n.toLowerCase().replace(' ', '-')}`} className="relative flex h-[54px] flex-col items-center justify-center gap-1 text-[11px] font-extrabold active:scale-95" style={card}>{emo(e, 19)}{n}{Boolean(badge) && <b style={{ position: 'absolute', right: 4, top: 4, minWidth: 19, height: 19, padding: '0 4px', background: '#ff1f4b', color: '#fff', fontSize: 10.5, display: 'grid', placeItems: 'center' }}>{(badge || 0) > 99 ? '99+' : badge}</b>}</button>)}
          </div>
        </div>
      )}
    </div>
  );
};
export default LookPcHome;
