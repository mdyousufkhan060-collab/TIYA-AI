/**
 * 🔒 LOCKED (owner MD YOUSUF KHAN OK, Dec 12 2026 22:09, how-to-setup-page-mockup): HOW TO SET UP — Personal / Student.
 * A short "why watch" note on top, then one long red YouTube button per video. The videos come from Admin › Team & send ›
 * Tutorial videos (SHOW TO = PERSONAL + STUDENT (HOW TO SET UP)); a new link there shows here by itself. Own file.
 */
import React, { useEffect, useState } from 'react';
import { ChevronRight, Play } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { youtubeId } from '../TutorialVideos';
import { openOutside } from '../../lib/openOutside';
import { HOW_TO_VIDEO } from '../../lib/howToVideo';

type V = { id: string; title: string; youtube_url: string; description: string | null };

function openVideo(url: string) {
  const native = (window as unknown as { TiyaNative?: unknown }).TiyaNative;
  try { if (native) window.location.href = url; else openOutside(url); } catch { /* nothing to open with */ }
}

export const HowToSetupPage: React.FC<{ mode?: string }> = ({ mode }) => {
  const [list, setList] = useState<V[] | null>(null);
  useEffect(() => {
    const aud = ['setup', 'all', ...(mode === 'student' || mode === 'personal' ? [mode] : [])];
    void supabase.from('tutorial_videos').select('id,title,youtube_url,description').eq('is_active', true).in('audience', aud).order('sort')
      .then(({ data }) => setList(((data as V[]) || []).filter((v) => youtubeId(v.youtube_url))), () => setList([]));
  }, [mode]);
  const items: V[] = list && list.length ? list : list ? [{ id: 'base', title: 'API কী তৈরি ও APK সেটআপ', youtube_url: HOW_TO_VIDEO, description: null }] : [];
  return (
    <div className="space-y-3 pb-6">
      <div className="rounded-2xl border border-white/10 bg-[#111a33] p-4 text-[13.5px] leading-relaxed text-slate-200">
        <p className="mb-1 font-bold text-rose-300">কেন ভিডিওগুলো দেখবেন?</p>
        রোজ চালু করতে একটা ফ্রি Gemini API কী আর অ্যাপটা ফোনে বসানো লাগে। ছোট ভিডিওগুলোতে ধাপে ধাপে দেখানো আছে — দেখে নিলে খুব সহজেই রোজ আপনার কথা শুনবে আর কাজ করবে।
      </div>
      {list === null && <p className="px-1 text-xs text-slate-400">Loading…</p>}
      {items.map((v) => {
        const id = youtubeId(v.youtube_url);
        return (
          <button key={v.id} type="button" onClick={() => openVideo(v.youtube_url)}
            className="flex w-full items-center gap-3 rounded-2xl bg-gradient-to-r from-[#ff0000] to-[#c4002b] p-3 text-left text-white shadow-lg active:scale-[0.99]">
            <span className="relative flex h-12 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/30 bg-black">
              {id && <img src={`https://i.ytimg.com/vi/${id}/mqdefault.jpg`} alt="" className="absolute inset-0 h-full w-full object-cover opacity-80" />}
              <Play className="relative h-5 w-5 fill-white" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[14px] font-bold">{v.title}</span>
              <span className="block truncate text-[11.5px] opacity-85">{v.description || 'YouTube-এ দেখুন'}</span>
            </span>
            <ChevronRight className="h-5 w-5 shrink-0" />
          </button>
        );
      })}
    </div>
  );
};
