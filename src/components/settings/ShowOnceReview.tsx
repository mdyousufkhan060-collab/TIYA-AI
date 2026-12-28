/**
 * 🔒 SHOW ONCE, the page after DONE (owner OK Dec 28 2026 14:12, ROSE-Show-Once-Design): NEW RECIPE — the job's name, the steps ROSE saw, SAVE · SHOW AGAIN.
 * Opens by itself when he comes back to ROSE, from any page; nothing is kept before SAVE. A step can be written over or taken out. Square, light and dark. Own file.
 */
import React, { useEffect, useState } from 'react';
import { ChevronLeft, X } from 'lucide-react';
import { usePanelLight } from '../../hooks/usePanelLight';
import { useBackHandler } from '../../lib/backStack';
import { normTask, saveRecipe } from '../../lib/agentSkills';
import { DANGER } from '../../lib/phoneAgent';
import { supabase } from '../../lib/supabase';
import { isBox, NAMELESS, forgetTaught, onShown, refreshTaught, showName, showStart } from '../../lib/showOnce';
import { RoseLogo } from '../brand/RoseLogo';

const bn = (n: number) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);

export const ShowOnceView: React.FC<{ lines: string[]; note: string; name0: string; light: boolean; onClose: () => void; onAgain: (name: string) => string; onSave: (name: string, lines: string[]) => Promise<string> }> = ({ lines, note, name0, light, onClose, onAgain, onSave }) => {
  const [name, setName] = useState(name0);
  const [list, setList] = useState(lines.map((t, id) => ({ id, t })));
  const [say, setSay] = useState(note);
  const [busy, setBusy] = useState(false);
  const c = light ? { bg: '#fff', ink: '#111', mute: '#5f646e', line: '#e3e5ea', pink: '#d6146f', soft: '#fff1f8', warn: '#b45309' } : { bg: '#000', ink: '#fff', mute: '#a9adb7', line: '#2d2d2d', pink: '#ff69b0', soft: '#1a0510', warn: '#fbbf24' };
  const save = async () => { setBusy(true); const bad = await onSave(name.trim(), list.map((x) => x.t.trim()).filter(Boolean)); setBusy(false); if (bad) setSay(bad); };
  const field: React.CSSProperties = { background: 'transparent', color: c.ink, border: 0, outline: 'none', width: '100%', fontWeight: 700, padding: 0, resize: 'none', font: 'inherit' };
  return (
    <div role="dialog" aria-label="NEW RECIPE" data-testid="show-once" className="fixed inset-0 flex flex-col" style={{ background: c.bg, color: c.ink, zIndex: 9500 }}>
      <header className="flex items-center gap-2.5 px-3 pb-2.5" style={{ borderBottom: `1px solid ${c.line}`, paddingTop: 'max(12px, env(safe-area-inset-top))' }}>
        <button type="button" aria-label="Back" onClick={onClose} className="grid h-10 w-9 place-items-center"><ChevronLeft className="h-6 w-6" /></button>
        <RoseLogo size={30} />
        <b className="text-[16px]">NEW RECIPE</b>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        <div className="mx-auto max-w-xl space-y-3">
          {say && <p role="status" className="px-3 py-2 text-[14px] font-semibold leading-snug" style={{ borderLeft: `4px solid ${c.pink}`, background: c.soft }}>{say}</p>}
          {list.length > 0 && <>
            <div style={{ border: `1.5px solid #ff2f92` }}>
              <label className="block px-3 py-2.5" style={{ borderBottom: `1px solid ${c.line}` }}>
                <span className="block text-[13px]" style={{ color: c.mute }}>কাজের নাম (যা বলে পরে ডাকবেন)</span>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="যেমন: কুরিয়ারে পার্সেল তোলা" maxLength={80} style={{ ...field, fontSize: 17, fontWeight: 700 }} />
              </label>
              {list.map((x, i) => (
                <div key={x.id} className="flex items-start gap-2.5 px-3 py-2" style={i ? { borderTop: `1px solid ${c.line}` } : undefined}>
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center text-[14px] font-bold text-white" style={{ background: '#d6146f' }}>{bn(i + 1)}</span>
                  <div className="min-w-0 flex-1">
                    <textarea aria-label={`Step ${i + 1}`} rows={Math.max(1, Math.ceil(x.t.length / 30))} value={x.t} onChange={(e) => setList(list.map((y) => (y.id === x.id ? { ...y, t: e.target.value.replace(/\n/g, ' ') } : y)))} style={{ ...field, fontSize: 15.5, fontWeight: 700, lineHeight: 1.4, display: 'block' }} />
                    {isBox(x.t) ? <small className="block text-[13px]" style={{ color: c.mute }}>প্রতিবার আপনার কাছে জেনে নেবে</small>
                      : DANGER.test(x.t) ? <small className="block text-[13px]" style={{ color: c.warn }}>চাপার আগে আপনার হ্যাঁ চাইবে</small>
                        : x.t === NAMELESS ? <small className="block text-[13px]" style={{ color: c.warn }}>কোন বাটন, এখানে লিখে দিলে ভালো হয়</small> : null}
                  </div>
                  <button type="button" aria-label={`Remove step ${i + 1}`} onClick={() => setList(list.filter((y) => y.id !== x.id))} className="grid h-9 w-9 shrink-0 place-items-center" style={{ color: c.mute }}><X className="h-[18px] w-[18px]" /></button>
                </div>))}
            </div>
          </>}
          <div className="grid grid-cols-2 gap-2.5">
            {list.length > 0 && <button type="button" disabled={busy} onClick={() => void save()} className="h-12 text-[14px] font-extrabold text-white disabled:opacity-60" style={{ background: '#d6146f' }}>{busy ? 'SAVING…' : 'SAVE'}</button>}
            <button type="button" disabled={busy} onClick={() => setSay(onAgain(name))} className="h-12 text-[14px] font-extrabold" style={{ border: `1.5px solid ${c.pink}`, color: c.pink }}>SHOW AGAIN</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ShowOnceReview: React.FC = () => {
  const [got, setGot] = useState<{ lines: string[]; note: string; key: number } | null>(null);
  const [light] = usePanelLight();
  useEffect(() => onShown((lines, note) => setGot({ lines, note: note || (lines.length ? '' : 'কোনো ধাপ ধরতে পারিনি। কিছু অ্যাপ তার বাটনের নাম দেখায় না। আবার দেখান, না হলে MY RECIPES-এ ধাপগুলো লিখে দিন।'), key: Date.now() })), []);
  useEffect(() => { void refreshTaught(); return forgetTaught; }, []);
  useBackHandler(Boolean(got), () => setGot(null), 60);
  if (!got) return null;
  const save = async (name: string, lines: string[]) => {
    const norm = normTask(name);
    if (norm.split(' ').filter(Boolean).length < 2) return 'কাজের নামটা একটু পুরো লিখুন, যেমন “কুরিয়ারে পার্সেল তোলা”।';
    if (!lines.length) return 'কমপক্ষে একটা ধাপ থাকতে হবে।';
    await saveRecipe('phone', name, lines, true);
    const { data } = await supabase.from('agent_recipes').select('id').eq('device', 'phone').eq('norm', norm.slice(0, 200)).eq('taught', true).limit(1);
    if (!data?.length) return 'সেভ হলো না। ইন্টারনেট দেখে আবার SAVE চাপুন।';
    void refreshTaught();
    window.dispatchEvent(new Event('rose-recipe-saved'));
    setGot(null);
    return '';
  };
  return <ShowOnceView key={got.key} lines={got.lines} note={got.note} name0={showName()} light={light} onClose={() => setGot(null)} onSave={save} onAgain={(n) => { const r = showStart(n); if (r.ok) setGot(null); return r.say; }} />;
};
export default ShowOnceReview;
