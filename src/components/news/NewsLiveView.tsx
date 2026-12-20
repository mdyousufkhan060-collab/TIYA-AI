/**
 * 🔒 Dec 20 2026 13:13 (owner OK on news_live_view_demo.png): ROSE's LIVE VIEW for the news (newsLive.ts).
 * Phone: full screen. PC: the right side of the screen (62%), ROSE stays on the left; it grows with any screen size.
 * One story at a time: the page scrolls by itself, the line she is on is marked, she tells it (chat line or her voice),
 * then the next. STOP or ✕ ends it at once. Square, white with white in ☀ and black with black in 🌙.
 */
import React, { useEffect, useRef, useState } from 'react';
import { X, Square, Check, Play } from 'lucide-react';
import { usePanelLight } from '../../hooks/usePanelLight';
import { fetchNews, tellStory, type NewsOpen, type NewsStory } from '../../lib/newsLive';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const speaking = () => Date.now() < (((window as unknown as { __roseSpeakUntil?: number }).__roseSpeakUntil) || 0);
const bn = (n: number) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[+d]);

export const NewsLiveView: React.FC<{
  onSay: (text: string) => void;
  onVoice: (text: string) => boolean; // true = sent into the open live talk
}> = ({ onSay, onVoice }) => {
  const [light] = usePanelLight();
  const C = light
    ? { bg: '#FFFFFF', card: '#FFFFFF', line: '#E5E5EA', ink: '#111114', mute: '#6B6B75', soft: '#F4F4F6', mark: 'rgba(225,29,72,.10)' }
    : { bg: '#000000', card: '#111113', line: '#26262B', ink: '#F2F2F4', mute: '#8E8E98', soft: '#18181B', mark: 'rgba(225,29,72,.18)' };
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [stories, setStories] = useState<NewsStory[]>([]);
  const [idx, setIdx] = useState(0);
  const [para, setPara] = useState(-1);
  const [done, setDone] = useState<number[]>([]);
  const [status, setStatus] = useState('');
  const [said, setSaid] = useState('');
  const runRef = useRef(0);
  const pageRef = useRef<HTMLDivElement | null>(null);

  const stop = () => { runRef.current++; setStatus('থামানো হয়েছে'); };
  const close = () => { runRef.current++; setOpen(false); };

  useEffect(() => {
    const on = (e: Event) => void run((e as CustomEvent<NewsOpen>).detail || { q: '', via: 'chat' });
    const off = () => stop();
    window.addEventListener('rose-news-open', on);
    window.addEventListener('rose-news-stop', off);
    return () => { window.removeEventListener('rose-news-open', on); window.removeEventListener('rose-news-stop', off); };
  }); // eslint-disable-line react-hooks/exhaustive-deps

  // the marked line scrolls into the middle of the page
  useEffect(() => {
    const el = pageRef.current?.querySelector<HTMLElement>(`[data-p="${para}"]`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    else if (para === -1) pageRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [para, idx]);

  async function run({ q, via }: NewsOpen) {
    const my = ++runRef.current;
    const alive = () => runRef.current === my;
    setOpen(true); setStories([]); setIdx(0); setPara(-1); setDone([]); setSaid('');
    setSearch(q ? `news.google.com › ${q}` : 'google news › world news today');
    setStatus('খবর খুঁজছি…');
    const r = await fetchNews(q);
    if (!alive()) return;
    if (!r.ok || !r.stories.length) {
      setStatus('এখন খবর আনা গেল না');
      onSay('এখন খবরের পাতা খোলা গেল না। একটু পরে আবার বলুন।');
      return;
    }
    setSearch(r.search ? (q ? `news.google.com › ${q}` : `BBC · Al Jazeera › ${r.search}`) : search);
    setStories(r.stories);
    const total = r.stories.length;
    for (let i = 0; i < total; i++) {
      if (!alive()) return;
      const s = r.stories[i];
      setIdx(i); setPara(-1);
      setStatus(`${bn(i + 1)}/${bn(total)} খবর পড়ছি`);
      // she reads the page: the lines are marked one by one while the Bangla telling is written
      const telling = tellStory(s, i + 1);
      const lines = Math.max(1, s.paras.length);
      for (let p = 0; p < lines && alive(); p++) { setPara(p); await wait(s.paras.length ? 900 : 600); }
      const text = await telling;
      if (!alive()) return;
      setSaid(text);
      const voiced = via === 'voice' && onVoice(
        `[App result, not his words — LIVE VIEW news ${i + 1} of ${total}. Say this to him now in your voice, exactly these facts, nothing added, then stop and wait:] ${text}`,
      );
      if (!voiced) onSay(text);
      // the page keeps moving while she talks; the next story starts when her voice ends (or after reading time in chat)
      const t0 = Date.now();
      const min = voiced ? 3000 : Math.min(14000, 2500 + text.length * 45);
      let p = 0;
      while (alive() && (Date.now() - t0 < min || (voiced && speaking() && Date.now() - t0 < 60000))) {
        await wait(1200);
        if (s.paras.length) setPara((p = (p + 1) % s.paras.length));
      }
      if (!alive()) return;
      setDone((d) => [...d, i]);
    }
    if (!alive()) return;
    setStatus(`${bn(total)}টা খবর পড়া শেষ`);
    setPara(-1);
  }

  if (!open) return null;
  const s = stories[idx];
  const when = s?.at && !isNaN(+new Date(s.at)) ? new Date(s.at).toLocaleString('bn-BD', { timeZone: 'Asia/Dhaka', hour: 'numeric', minute: '2-digit', day: 'numeric', month: 'short' }) : '';
  const running = /পড়ছি|খুঁজছি/.test(status);
  return (
    <div data-testid="news-live" className="fixed inset-0 z-[80] flex flex-col lg:left-auto lg:w-[62vw] lg:border-l"
      style={{ background: C.bg, color: C.ink, borderColor: C.line }}>
      <div className="flex items-center gap-2 border-b px-3 py-2.5" style={{ borderColor: C.line }}>
        <span className="h-2 w-2" style={{ background: '#E11D48' }} />
        <span className="text-[12px] font-bold tracking-[0.12em]">LIVE VIEW</span>
        <span className="ml-auto truncate text-[13px]" style={{ color: C.mute }}>{status}</span>
        <button onClick={close} aria-label="Close live view" className="ml-2 flex items-center gap-1 border px-2 py-1 text-[11px] font-bold tracking-wider" style={{ borderColor: C.line }}>
          <X className="h-3.5 w-3.5" /> CLOSE
        </button>
      </div>
      <div className="mx-3 mt-2 truncate border px-3 py-1.5 text-[12px]" style={{ borderColor: C.line, background: C.soft, color: C.mute }}>{search}</div>
      <div className="flex gap-1 px-3 py-2">
        {(stories.length ? stories : [0, 1, 2, 3, 4]).map((_, i) => (
          <i key={i} className="h-1 flex-1" style={{ background: done.includes(i) ? '#E11D48' : i === idx && stories.length ? '#F59E0B' : C.line }} />
        ))}
      </div>
      <div className="flex min-h-0 flex-1 gap-3 px-3">
        <div ref={pageRef} className="min-h-0 flex-1 overflow-y-auto border p-3" style={{ borderColor: C.line, background: C.card }}>
          {!s ? (
            <p className="text-[15px]" style={{ color: C.mute }}>{status}</p>
          ) : (
            <>
              <p className="text-[11px] font-bold tracking-wider" style={{ color: C.mute }}>{s.source.toUpperCase()}{when ? ` · ${when}` : ''}</p>
              <h2 className="mb-2 mt-1 text-[18px] font-bold leading-snug lg:text-[24px]">{s.title}</h2>
              {s.paras.length ? s.paras.map((p, i) => (
                <p key={i} data-p={i} className="mb-2 py-0.5 text-[15px] leading-relaxed lg:text-[16px]"
                  style={i === para ? { color: C.ink, background: C.mark, borderLeft: '3px solid #E11D48', paddingLeft: 8 } : { color: C.mute }}>{p}</p>
              )) : <p data-p={0} className="text-[15px]" style={{ color: C.mute }}>{s.summary || 'এই খবরের শিরোনামটুকুই পাওয়া গেছে।'}</p>}
              <a href={s.link} target="_blank" rel="noreferrer" className="mt-2 inline-block text-[12px] underline" style={{ color: C.mute }}>পুরো খবর: {s.source}</a>
            </>
          )}
        </div>
        <div className="hidden w-[280px] shrink-0 flex-col gap-2 overflow-y-auto lg:flex">
          <p className="text-[12px] font-bold tracking-wider">ROSE-এর তালিকা</p>
          {stories.map((x, i) => (
            <div key={i} className="flex items-start gap-2 border p-2 text-[13px] leading-snug" style={{ borderColor: C.line }}>
              {done.includes(i) ? <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-green-600" /> : i === idx ? <Play className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" /> : <span className="w-3.5 shrink-0 text-center" style={{ color: C.mute }}>{bn(i + 1)}</span>}
              <span style={{ color: i === idx || done.includes(i) ? C.ink : C.mute }}>{x.title}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="mx-3 mt-2 border-t py-2 text-[15px] leading-relaxed" style={{ borderColor: C.line }}>
        <p className="text-[11px] font-bold tracking-wider" style={{ color: '#E11D48' }}>ROSE বলছে</p>
        <p className="line-clamp-4">{said || '…'}</p>
      </div>
      <div className="flex gap-2 border-t p-3" style={{ borderColor: C.line }}>
        <span className="flex-1 self-center text-[12px]" style={{ color: C.mute }}>তথ্য শুধু খবরের পাতা থেকে · "থামো" বললেও থামবে</span>
        {running ? (
          <button onClick={stop} className="flex items-center gap-1.5 px-4 py-2.5 text-[13px] font-bold tracking-wider text-white" style={{ background: '#E11D48' }}>
            <Square className="h-3.5 w-3.5" fill="white" /> STOP
          </button>
        ) : (
          <button onClick={close} className="border px-4 py-2.5 text-[13px] font-bold tracking-wider" style={{ borderColor: C.line }}>CLOSE</button>
        )}
      </div>
    </div>
  );
};
