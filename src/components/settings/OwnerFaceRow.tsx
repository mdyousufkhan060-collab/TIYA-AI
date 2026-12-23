/**
 * Dec 23 2026 (owner MD YOUSUF KHAN OK): MEMORY › MY FACE — admin only. SAVE MY FACE opens the front camera here,
 * takes 3 pictures over ~3 s, turns them into face signatures on the device and saves only the numbers (ownerFace.ts).
 * DELETE removes them all. Then ROSE greets him by name when he turns the camera on in any account. Own file;
 * ChatsList.tsx shows it in the MEMORY tab for the admin with one line.
 */
import React, { useEffect, useRef, useState } from 'react';
import { deleteOwnerFace, ownerFaceCount, saveOwnerFace } from '../../lib/ownerFace';

export const OwnerFaceRow: React.FC<{ C: { card: string; line: string; ink: string; mute: string } }> = ({ C }) => {
  const [n, setN] = useState<number | null>(null);
  const [cam, setCam] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [sure, setSure] = useState(false);
  const vid = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);

  useEffect(() => { void ownerFaceCount().then(setN); return () => stream.current?.getTracks().forEach((t) => t.stop()); }, []);

  const shot = (): string => {
    const v = vid.current; if (!v || !v.videoWidth) return '';
    const c = document.createElement('canvas'); c.width = 480; c.height = Math.round((v.videoHeight / v.videoWidth) * 480);
    c.getContext('2d')?.drawImage(v, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.85).split(',')[1] || '';
  };
  const start = async () => {
    setNote(''); setBusy(true);
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      setCam(true);
      await new Promise((r) => setTimeout(r, 300));
      if (vid.current) { vid.current.srcObject = stream.current; await vid.current.play().catch(() => undefined); }
      setNote('ক্যামেরার দিকে সোজা তাকান…');
      await new Promise((r) => setTimeout(r, 1500));
      const frames: string[] = [];
      for (let i = 0; i < 3; i++) { frames.push(shot()); await new Promise((r) => setTimeout(r, 900)); }
      stream.current.getTracks().forEach((t) => t.stop()); stream.current = null; setCam(false);
      setNote('মিলিয়ে দেখছি…');
      const r = await saveOwnerFace(frames.filter(Boolean));
      setNote(r.text); setN(await ownerFaceCount());
    } catch {
      setNote('ক্যামেরা চালু করা গেল না। ক্যামেরার অনুমতি দিন।');
      stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; setCam(false);
    }
    setBusy(false);
  };
  const del = async () => { setBusy(true); const ok = await deleteOwnerFace(); setNote(ok ? 'মুছে ফেলেছি। রোজ আর মুখ দেখে চিনবে না।' : 'মোছা গেল না।'); setN(await ownerFaceCount()); setSure(false); setBusy(false); };

  const btn = (label: string, on: () => void, red = false) => (
    <button type="button" disabled={busy} onClick={on} className="shrink-0 px-3 py-1.5 text-[11px] font-extrabold" style={{ border: `1px solid ${red ? '#E11D48' : C.line}`, color: red ? '#E11D48' : C.ink, opacity: busy ? 0.5 : 1 }}>{label}</button>
  );
  return (
    <div data-testid="owner-face">
      <p className="mb-1 px-0.5 text-[10.5px] tracking-[0.12em]" style={{ color: C.mute }}>MY FACE · ADMIN ONLY</p>
      <div className="border px-3.5 py-2.5" style={{ background: C.card, borderColor: C.line }}>
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[13.5px] font-semibold" style={{ color: C.ink }}>ROSE knows my face</p>
            <p className="text-[11.5px]" style={{ color: C.mute }}>{n === null ? '…' : n ? `চেনা আছে (${n}টা চিহ্ন) · যেকোনো অ্যাকাউন্টে ক্যামেরা চালু করলে নাম ধরে কথা বলবে` : 'এখনো রাখা হয়নি · ছবি নয়, শুধু মুখের চিহ্ন (সংখ্যা) রাখা হয়'}</p>
          </div>
          {btn(n ? 'SAVE AGAIN' : 'SAVE MY FACE', () => void start())}
          {!!n && !sure && btn('DELETE', () => setSure(true), true)}
          {sure && btn('YES, DELETE', () => void del(), true)}
        </div>
        {cam && <video ref={vid} muted playsInline className="mt-2 w-full max-w-[260px]" style={{ transform: 'scaleX(-1)', border: `1px solid ${C.line}` }} />}
        {note && <p className="mt-1.5 text-[12px]" style={{ color: C.mute }}>{note}</p>}
      </div>
    </div>
  );
};
