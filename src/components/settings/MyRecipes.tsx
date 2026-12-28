import React, { useCallback, useEffect, useState } from 'react';
import { Hand, Loader2, PenLine, Play, Plus, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { canShowOnce, refreshTaught, showStart } from '../../lib/showOnce'; // 🔒 Dec 28 2026 (owner OK): SHOW ME
import { normTask, saveRecipe, type Device, type Recipe } from '../../lib/agentSkills';

/**
 * MY RECIPES (owner MD YOUSUF KHAN OK, Dec 7 2026 20:55, mockup rose_memory_and_recipes_mockup). Own file.
 * PC › MY RECIPES and PHONE CONTROL › MY RECIPES. A job ROSE finished is kept here by itself; next time the same kind
 * of job is faster. RUN asks ROSE to do it again (by the normal voice/chat way, so every YES rule stays);
 * TEACH NEW: he writes the job and its steps in his own words, one per line — ROSE follows them next time.
 * Only his own recipes (RLS). Delete removes one recipe only.
 */
export const MyRecipes: React.FC<{ device: Device }> = ({ device }) => {
  const [list, setList] = useState<Recipe[] | null>(null);
  const [open, setOpen] = useState('');
  const [teach, setTeach] = useState(false);
  const [pick, setPick] = useState(false);
  const canShow = device === 'phone' && canShowOnce();
  const [name, setName] = useState('');
  const [steps, setSteps] = useState('');
  const [note, setNote] = useState('');

  const load = useCallback(async () => {
    const { data } = await supabase.from('agent_recipes').select('id,device,name,norm,steps,taught,uses,last_used').eq('device', device).order('last_used', { ascending: false }).limit(60);
    setList((data as Recipe[]) || []);
  }, [device]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { const on = () => { setPick(false); setNote('শিখে রাখলাম। পরের বার শুধু কাজের নামটা বলবেন।'); void load(); }; window.addEventListener('rose-recipe-saved', on); return () => window.removeEventListener('rose-recipe-saved', on); }, [load]);

  const run = (r: Recipe) => {
    // the same way as if he said it: ROSE's chat gets the job (so the agent, its YES questions and STOP all work)
    window.dispatchEvent(new CustomEvent('rose-send-chat', { detail: { text: r.name } }));
    setNote(`"${r.name}" — ROSE-কে কাজটা দিলাম। পাঠানো, পেমেন্ট বা মোছার আগে ROSE আপনার হ্যাঁ চাইবে।`);
  };
  const del = async (r: Recipe) => {
    await supabase.from('agent_recipes').delete().eq('id', r.id);
    void refreshTaught();
    void load();
  };
  const saveTaught = async () => {
    const lines = steps.split('\n').map((s) => s.trim()).filter(Boolean);
    if (normTask(name).split(' ').length < 2) { setNote('কাজের নাম একটু পুরো লিখুন, যেমন "Steadfast-এ অর্ডার তোলা"।'); return; }
    if (!lines.length) { setNote('কমপক্ষে একটা ধাপ লিখুন, প্রতি লাইনে একটা।'); return; }
    await saveRecipe(device, name.trim(), lines, true);
    void refreshTaught();
    setTeach(false); setName(''); setSteps('');
    setNote('শিখে রাখলাম। পরের বার এই কাজ বললে ROSE এই ধাপগুলো মেনে করবে।');
    void load();
  };

  const card = 'rounded-xl border border-white/10 bg-white/[0.04] p-3';
  if (!list) return <p className="flex items-center gap-2 p-3 text-[13px] text-slate-400"><Loader2 className="h-4 w-4 animate-spin" /> Loading…</p>;
  return (
    <div className="space-y-2 text-white">
      <p className="px-1 text-[12px] leading-relaxed text-slate-300">
        {device === 'pc' ? 'পিসিতে' : 'ফোনে'} ROSE যে কাজ শেষ করে, সেটা এখানে নিজে থেকে জমা থাকে। পরের বার একই কাজ বললে ROSE আগের ধাপ দেখে আরও দ্রুত করে। পাঠানো, পেমেন্ট বা মোছার আগে সবসময় আপনার হ্যাঁ লাগবে।
      </p>
      {list.map((r) => (
        <div key={r.id} className={card}>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setOpen(open === r.id ? '' : r.id)} className="min-w-0 flex-1 text-left">
              <b className="block truncate text-[13.5px]">{r.name}</b>
              <small className="text-[11px] text-slate-400">{Array.isArray(r.steps) ? r.steps.length : 0} steps · used {r.uses} time{r.uses === 1 ? '' : 's'}{r.taught ? ' · TAUGHT' : ''}</small>
            </button>
            <button type="button" onClick={() => run(r)} className="flex items-center gap-1 rounded-lg bg-teal-600 px-2.5 py-1.5 text-[11.5px] font-bold"><Play className="h-3.5 w-3.5" />RUN</button>
            <button type="button" onClick={() => void del(r)} aria-label="delete" className="rounded-lg bg-white/10 p-1.5"><Trash2 className="h-4 w-4 text-rose-300" /></button>
          </div>
          {open === r.id && Array.isArray(r.steps) && (
            <ol className="mt-2 list-decimal space-y-0.5 pl-5 text-[12px] text-slate-300">
              {r.steps.map((s, i) => <li key={i} className="break-words">{s}</li>)}
            </ol>
          )}
        </div>
      ))}
      {!list.length && <p className={card + ' text-[12.5px] text-slate-400'}>এখনো কোনো রেসিপি নেই। ROSE-কে {device === 'pc' ? 'পিসিতে' : 'ফোনে'} একটা কাজ করতে বলুন, শেষ হলে এখানে দেখাবে।</p>}
      {teach ? (
        <div className={card + ' space-y-2'}>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Job name · e.g. Steadfast-এ অর্ডার তোলা" className="h-10 w-full rounded-lg border border-white/15 bg-black/30 px-3 text-[13px] outline-none" />
          <textarea value={steps} onChange={(e) => setSteps(e.target.value)} rows={5} placeholder={'One step per line\nChrome-এ steadfast.com.bd খোলো\nAdd Parcel চাপো\n…'} className="w-full rounded-lg border border-white/15 bg-black/30 p-3 text-[13px] outline-none" />
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => void saveTaught()} className="h-10 rounded-lg bg-teal-600 text-[12.5px] font-bold">SAVE</button>
            <button type="button" onClick={() => setTeach(false)} className="h-10 rounded-lg bg-white/10 text-[12.5px] font-bold">CANCEL</button>
          </div>
        </div>
      ) : pick ? (
        <div className={card + ' !p-0'} data-testid="teach-pick">
          <p className="border-b border-white/10 px-3 py-2.5 text-[13px] font-bold text-teal-200">TEACH NEW</p>
          <button type="button" onClick={() => { const r = showStart(); setNote(r.say); }} className="flex w-full items-center gap-3 px-3 py-3 text-left">
            <Hand className="h-6 w-6 shrink-0 text-teal-200" /><span className="min-w-0 flex-1"><b className="block text-[14px]">SHOW ME</b><small className="text-[12.5px] text-slate-400">আপনি একবার করে দেখান, ROSE শিখবে</small></span>
          </button>
          <button type="button" onClick={() => { setPick(false); setTeach(true); }} className="flex w-full items-center gap-3 border-t border-white/10 px-3 py-3 text-left">
            <PenLine className="h-6 w-6 shrink-0 text-slate-300" /><span className="min-w-0 flex-1"><b className="block text-[14px]">WRITE STEPS</b><small className="text-[12.5px] text-slate-400">ধাপগুলো নিজে লিখে দিন</small></span>
          </button>
          <p className="border-t border-white/10 px-3 py-2.5 text-[12.5px] text-slate-300">মুখে বললেও হবে: “রোজ, আমি দেখাচ্ছি, শিখে নাও”</p>
        </div>
      ) : (
        <button type="button" onClick={() => (canShow ? setPick(true) : setTeach(true))} className={card + ' flex w-full items-center gap-2 text-left text-[13px] font-bold text-teal-200'}>
          <Plus className="h-4 w-4" />TEACH NEW<small className="font-normal text-slate-400"> · {canShow ? 'show it once, or write the steps' : 'write the job and its steps'}</small>
        </button>
      )}
      {note && <p className="rounded-lg border border-teal-400/30 bg-teal-400/10 px-3 py-2 text-[12px] text-teal-100">{note}</p>}
    </div>
  );
};
