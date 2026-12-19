/**
 * 🔒 Dec 19 2026 23:31 (owner OK on writer_mockup.png): 4.4 Writer & documents — more power, more comfortable.
 * My documents (many drafts on this device) · ready-made types · a real page (B I U, H1 H2, lists, align) ·
 * select text → Shorter / Longer / Formal / Translate / Fix spelling (ROSE changes only that part) · Quick change for the
 * whole page · word count + auto-save · Copy · Word · PDF · Email · WhatsApp. Square, ☀/🌙. Own file; WriterPanel uses it.
 * AI goes through the same /api/gemini/chat call as before (the user's own key).
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlignCenter, AlignLeft, Bold, ChevronLeft, Copy, FileDown, FileText, Italic, List, ListOrdered, Loader2, Mail, Plus, Printer, Trash2, Underline } from 'lucide-react';
import { loadSettings } from '../../utils/storage';
import { getTiyaModeContext } from '../../utils/modeContext';
import { usePanelLight } from '../../hooks/usePanelLight';

type Doc = { id: string; title: string; type: string; html: string; updated: number };
const KEY = 'rose_writer_docs_v2';
const OLD = 'rose_writer_draft_v1';
const TYPES = ['Application', 'CV', 'Letter', 'Report', 'Notice', 'Caption'];
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const textToHtml = (t: string) => t.split(/\n{2,}/).map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
const htmlToText = (h: string) => { const d = document.createElement('div'); d.innerHTML = h.replace(/<\/(p|h1|h2|li|div)>/g, '</$1>\n').replace(/<br\s*\/?>/g, '\n'); return (d.textContent || '').replace(/\n{3,}/g, '\n\n').trim(); };
const newId = () => Math.random().toString(36).slice(2, 10);

function loadDocs(): Doc[] {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || 'null') as Doc[] | null;
    if (Array.isArray(d) && d.length) return d;
    const o = JSON.parse(localStorage.getItem(OLD) || '{}') as { title?: string; body?: string };
    if (o.body?.trim()) return [{ id: newId(), title: o.title || 'My document', type: 'Letter', html: textToHtml(o.body), updated: Date.now() }];
  } catch { /* ignore */ }
  return [{ id: newId(), title: '', type: 'Application', html: '', updated: Date.now() }];
}
function download(name: string, data: string, type: string) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement('a'); a.href = url; a.download = name; a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}
async function askRose(message: string): Promise<string> {
  const s = loadSettings();
  const res = await fetch('/api/gemini/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-gemini-api-key': s.apiKey?.trim() || '' },
    body: JSON.stringify({ message, history: [], systemInstruction: `You are ROSE, a professional writer. Output only the requested text, ready to use, no explanations. Keep the language of the text unless asked to translate. ${getTiyaModeContext()}` }),
  });
  const data = await res.json();
  if (!res.ok || !data.ok || !data.text) throw new Error(data.detail || data.error || 'ROSE could not write now. Check CONNECTIONS.');
  return String(data.text).trim();
}
const WA = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden><path fill="#25D366" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z" /><path fill="#fff" d="M8.6 7.2c.2-.5.4-.5.7-.5h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .6l-.4.6c-.1.2-.2.3 0 .6.6 1 1.4 1.9 2.5 2.4.3.1.4.1.6-.1l.6-.7c.2-.2.4-.2.6-.1l1.8.9c.3.1.4.2.4.4 0 .5-.2 1.2-.7 1.5-.6.4-1.4.6-2.6.2-2.4-.8-4.2-2.8-4.9-4.3-.5-1.1-.6-2.2-.5-2.6z" /></svg>
);

const SEL_ACTIONS: Array<[string, string]> = [
  ['Shorter', 'Make this shorter, same meaning'], ['Longer', 'Make this a little longer and fuller'], ['Formal', 'Make this more formal and polite'],
  ['Translate', 'Translate this (Bangla ↔ English)'], ['Fix spelling', 'Fix spelling and grammar only'],
];
const QUICK: Array<[string, string]> = [
  ['Make it shorter', 'Make the whole document shorter, keep the meaning'], ['Make it longer', 'Make the whole document a little longer and fuller'],
  ['More formal', 'Make the whole document more formal and polite'], ['Translate to English', 'Translate the whole document to English'],
  ['Translate to Bangla', 'Translate the whole document to Bangla'], ['Fix spelling', 'Fix spelling and grammar only'],
];

export const WriterPro: React.FC<{ initialText?: string | null; onUsed?: () => void }> = ({ initialText, onUsed }) => {
  const [light] = usePanelLight();
  const C = light
    ? { page: '#F2F2F4', card: '#FFFFFF', sheet: '#FFFFFF', line: '#E5E5EA', ink: '#111114', mute: '#6B6B75' }
    : { page: '#000000', card: '#111113', sheet: '#161619', line: '#26262B', ink: '#F2F2F4', mute: '#8E8E98' };
  const [docs, setDocs] = useState<Doc[]>(loadDocs);
  const [cur, setCur] = useState(() => docs[0].id);
  const [ask, setAsk] = useState('');
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');
  const [saved, setSaved] = useState<number | null>(null);
  const [sel, setSel] = useState<{ x: number; y: number } | null>(null);
  const [showDocs, setShowDocs] = useState(false);
  const ed = useRef<HTMLDivElement>(null);
  const range = useRef<Range | null>(null);
  const doc = docs.find((d) => d.id === cur) || docs[0];

  const persist = useCallback((list: Doc[]) => {
    setDocs(list);
    try { localStorage.setItem(KEY, JSON.stringify(list)); setSaved(Date.now()); } catch { /* ignore */ }
  }, []);
  const update = (p: Partial<Doc>) => persist(docs.map((d) => (d.id === doc.id ? { ...d, ...p, updated: Date.now() } : d)));
  // load the page into the editor when the document changes
  useEffect(() => { if (ed.current && ed.current.innerHTML !== doc.html) ed.current.innerHTML = doc.html; }, [doc.id]); // eslint-disable-line react-hooks/exhaustive-deps
  // text sent from the chat ("Open in Writer")
  useEffect(() => {
    if (!initialText) return;
    const html = (doc.html || '') + textToHtml(initialText);
    update({ html });
    if (ed.current) ed.current.innerHTML = html;
    onUsed?.();
  }, [initialText]); // eslint-disable-line react-hooks/exhaustive-deps

  const fromEditor = () => update({ html: ed.current?.innerHTML || '' });
  const cmd = (c: string, v?: string) => { ed.current?.focus(); document.execCommand(c, false, v); fromEditor(); };
  const text = htmlToText(doc.html);
  const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
  const empty = !text;
  const fileBase = (doc.title.trim() || 'ROSE document').replace(/[\\/:*?"<>|]+/g, ' ').slice(0, 60);
  const full = `${doc.title.trim() ? `${doc.title.trim()}\n\n` : ''}${text}`;

  const write = async () => {
    const q = ask.trim();
    if (!q) return;
    setBusy('write'); setMsg('');
    try {
      const out = await askRose(empty ? `Write a ${doc.type}: ${q}` : `Current document:\n${text}\n\nInstruction: ${q}\nReturn the full updated document only.`);
      const html = textToHtml(out);
      update({ html, title: doc.title || q.slice(0, 60) });
      if (ed.current) ed.current.innerHTML = html;
      setAsk('');
    } catch (e) { setMsg(String((e as Error).message || e)); } finally { setBusy(''); }
  };
  const quick = async (how: string) => {
    if (empty) return;
    setBusy(how); setMsg('');
    try {
      const out = await askRose(`${how}.\n\n${text}`);
      const html = textToHtml(out);
      update({ html }); if (ed.current) ed.current.innerHTML = html;
    } catch (e) { setMsg(String((e as Error).message || e)); } finally { setBusy(''); }
  };
  const onSelect = () => {
    const s = window.getSelection();
    if (!s || s.isCollapsed || !ed.current || !ed.current.contains(s.anchorNode)) { setSel(null); return; }
    range.current = s.getRangeAt(0).cloneRange();
    const r = range.current.getBoundingClientRect();
    const box = ed.current.getBoundingClientRect();
    setSel({ x: Math.max(0, Math.min(r.left - box.left, box.width - 300)), y: r.bottom - box.top + 6 });
  };
  const fixSel = async (how: string) => {
    const r = range.current;
    if (!r) return;
    const part = r.toString();
    if (!part.trim()) return;
    setBusy(how); setMsg(''); setSel(null);
    try {
      const out = await askRose(`${how}. Return only the changed text.\n\n${part}`);
      r.deleteContents();
      r.insertNode(document.createTextNode(out));
      fromEditor();
    } catch (e) { setMsg(String((e as Error).message || e)); } finally { setBusy(''); }
  };
  const newDoc = () => { const d: Doc = { id: newId(), title: '', type: 'Application', html: '', updated: Date.now() }; persist([d, ...docs]); setCur(d.id); if (ed.current) ed.current.innerHTML = ''; setShowDocs(false); };
  const delDoc = () => {
    if (!window.confirm('এই লেখাটা মুছে দেব?')) return;
    const rest = docs.filter((d) => d.id !== doc.id);
    const list = rest.length ? rest : [{ id: newId(), title: '', type: 'Application', html: '', updated: Date.now() }];
    persist(list); setCur(list[0].id); if (ed.current) ed.current.innerHTML = list[0].html;
  };
  const word = () => download(`${fileBase}.doc`, `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${esc(fileBase)}</title></head><body style="font-family:Calibri,'Noto Sans Bengali',sans-serif;font-size:12pt">${doc.title.trim() ? `<h2>${esc(doc.title.trim())}</h2>` : ''}${doc.html}</body></html>`, 'application/msword');
  const pdf = () => {
    const w = window.open('', '_blank');
    if (!w) return setMsg('Allow pop-ups to save as PDF.');
    w.document.write(`<html><head><meta charset="utf-8"><title>${esc(fileBase)}</title></head><body style="font-family:'Noto Sans Bengali',Arial,sans-serif;max-width:720px;margin:40px auto;line-height:1.6">${doc.title.trim() ? `<h2>${esc(doc.title.trim())}</h2>` : ''}${doc.html}</body></html>`);
    w.document.close(); w.focus(); w.print();
  };
  const ago = (t: number) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

  const chip = (on: boolean) => `h-8 shrink-0 border px-2.5 text-[11.5px] font-semibold`;
  const chipStyle = (on: boolean) => (on ? { background: C.ink, color: C.card, borderColor: C.ink } : { background: C.card, color: C.ink, borderColor: C.line });
  const tb = 'flex h-8 min-w-8 items-center justify-center px-1.5';
  const docList = (
    <div className="border" style={{ background: C.card, borderColor: C.line }}>
      <div className="flex items-center px-3 py-2.5">
        <span className="flex-1 text-[11px] tracking-[0.12em]" style={{ color: C.mute }}>MY DOCUMENTS</span>
        <button type="button" onClick={newDoc} className="flex items-center gap-1 text-[11.5px] font-bold" style={{ color: C.ink }}><Plus className="h-3.5 w-3.5" /> NEW</button>
      </div>
      {docs.map((d) => (
        <button key={d.id} type="button" onClick={() => { setCur(d.id); setShowDocs(false); }} className="block w-full px-3 py-2.5 text-left" style={{ borderTop: `1px solid ${C.line}`, background: d.id === doc.id ? '#E11D4812' : undefined }}>
          <span className="block truncate text-[13px] font-semibold" style={{ color: d.id === doc.id ? '#E11D48' : C.ink }}>{d.title || 'Untitled'}</span>
          <span className="block text-[11px]" style={{ color: C.mute }}>{d.type} · {ago(d.updated)}</span>
        </button>
      ))}
    </div>
  );

  return (
    <div className="flex h-full min-h-0 gap-3 overflow-hidden p-1" style={{ background: C.page }} data-testid="writer-pro">
      <aside className="hidden w-[220px] shrink-0 overflow-y-auto xl:block">{docList}</aside>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2 overflow-y-auto">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 shrink-0" style={{ color: C.ink }} />
          <div className="min-w-0 flex-1">
            <p className="text-[16px] font-bold leading-tight" style={{ color: C.ink }}>Writer &amp; documents</p>
            <p className="truncate text-[11.5px]" style={{ color: C.mute }}>ROSE writes · you edit · save or send</p>
          </div>
          <button type="button" onClick={() => setShowDocs(!showDocs)} className="h-8 border px-2.5 text-[11.5px] font-bold xl:hidden" style={{ borderColor: C.line, color: C.ink, background: C.card }}>{showDocs ? <ChevronLeft className="h-4 w-4" /> : `Docs · ${docs.length}`}</button>
          <button type="button" onClick={newDoc} className="flex h-8 items-center gap-1 border px-2.5 text-[11.5px] font-bold" style={{ borderColor: C.line, color: C.ink, background: C.card }}><Plus className="h-3.5 w-3.5" /> NEW</button>
        </div>
        {showDocs && <div className="xl:hidden">{docList}</div>}
        <div className="flex gap-2">
          <input value={ask} onChange={(e) => setAsk(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && void write()}
            placeholder={empty ? 'Ask ROSE: e.g. ছুটির জন্য অফিসে একটা দরখাস্ত লেখো' : 'Ask ROSE to change it: e.g. make it shorter'}
            className="h-11 min-w-0 flex-1 border px-3 text-[13px] outline-none" style={{ background: C.card, borderColor: C.line, color: C.ink }} />
          <button type="button" onClick={() => void write()} disabled={!!busy || !ask.trim()} className="flex h-11 items-center gap-1.5 bg-[#E11D48] px-4 text-[12px] font-bold text-white disabled:opacity-40">
            {busy === 'write' && <Loader2 className="h-4 w-4 animate-spin" />}{empty ? 'WRITE' : 'UPDATE'}
          </button>
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
          {TYPES.map((t) => <button key={t} type="button" onClick={() => update({ type: t })} className={chip(doc.type === t)} style={chipStyle(doc.type === t)}>{t}</button>)}
        </div>
        <input value={doc.title} onChange={(e) => update({ title: e.target.value })} placeholder="Title"
          className="h-10 border px-3 text-[14px] font-bold outline-none" style={{ background: C.card, borderColor: C.line, color: C.ink }} />
        <div className="flex flex-wrap items-center border border-b-0" style={{ background: C.card, borderColor: C.line, color: C.ink }}>
          <button type="button" title="Bold" className={tb} onMouseDown={(e) => { e.preventDefault(); cmd('bold'); }}><Bold className="h-4 w-4" /></button>
          <button type="button" title="Italic" className={tb} onMouseDown={(e) => { e.preventDefault(); cmd('italic'); }}><Italic className="h-4 w-4" /></button>
          <button type="button" title="Underline" className={tb} onMouseDown={(e) => { e.preventDefault(); cmd('underline'); }}><Underline className="h-4 w-4" /></button>
          <button type="button" title="Heading 1" className={`${tb} text-[12px] font-bold`} onMouseDown={(e) => { e.preventDefault(); cmd('formatBlock', 'H1'); }}>H1</button>
          <button type="button" title="Heading 2" className={`${tb} text-[12px] font-bold`} onMouseDown={(e) => { e.preventDefault(); cmd('formatBlock', 'H2'); }}>H2</button>
          <button type="button" title="Normal text" className={`${tb} text-[12px] font-bold`} onMouseDown={(e) => { e.preventDefault(); cmd('formatBlock', 'P'); }}>T</button>
          <button type="button" title="Bullet list" className={tb} onMouseDown={(e) => { e.preventDefault(); cmd('insertUnorderedList'); }}><List className="h-4 w-4" /></button>
          <button type="button" title="Numbered list" className={tb} onMouseDown={(e) => { e.preventDefault(); cmd('insertOrderedList'); }}><ListOrdered className="h-4 w-4" /></button>
          <button type="button" title="Align left" className={tb} onMouseDown={(e) => { e.preventDefault(); cmd('justifyLeft'); }}><AlignLeft className="h-4 w-4" /></button>
          <button type="button" title="Center" className={tb} onMouseDown={(e) => { e.preventDefault(); cmd('justifyCenter'); }}><AlignCenter className="h-4 w-4" /></button>
          <span className="flex-1" />
          {busy && busy !== 'write' && <span className="flex items-center gap-1 pr-2 text-[11px]" style={{ color: C.mute }}><Loader2 className="h-3.5 w-3.5 animate-spin" /> ROSE is changing it…</span>}
        </div>
        <div className="relative">
          <div ref={ed} contentEditable suppressContentEditableWarning onInput={fromEditor} onMouseUp={onSelect} onKeyUp={onSelect} onTouchEnd={() => setTimeout(onSelect, 50)}
            data-placeholder="Your document appears here. You can also type or paste."
            className="writer-page min-h-[340px] border px-5 py-4 text-[14px] leading-relaxed outline-none [&_h1]:mb-1 [&_h1]:text-[20px] [&_h1]:font-bold [&_h2]:mb-1 [&_h2]:text-[16px] [&_h2]:font-bold [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-6 empty:before:content-[attr(data-placeholder)] empty:before:opacity-50"
            style={{ background: C.sheet, borderColor: C.line, color: C.ink }} />
          {sel && (
            <div className="absolute z-20 flex border shadow-lg" style={{ left: sel.x + 20, top: sel.y + 16, background: C.card, borderColor: C.line }}>
              {SEL_ACTIONS.map(([t, how], i) => (
                <button key={t} type="button" onMouseDown={(e) => { e.preventDefault(); void fixSel(how); }} className="px-2.5 py-1.5 text-[11.5px] font-semibold" style={{ color: C.ink, borderLeft: i ? `1px solid ${C.line}` : 'none' }}>{t}</button>
              ))}
            </div>
          )}
        </div>
        <div className="flex justify-between px-0.5 text-[11px]" style={{ color: C.mute }}>
          <span>{words} words · {Math.max(1, Math.round(words / 200))} min read</span>
          <span>{saved ? `✓ Saved ${new Date(saved).toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true })}` : 'Saved on this device'}</span>
        </div>
        {msg && <p className="text-[12px] text-[#E11D48]">{msg}</p>}
        <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
          {([
            ['Copy', <Copy key="c" className="h-4 w-4" />, () => void navigator.clipboard?.writeText(full).then(() => setMsg('Copied.'))],
            ['Word', <FileDown key="w" className="h-4 w-4" />, word],
            ['PDF', <Printer key="p" className="h-4 w-4" />, pdf],
            ['Email', <Mail key="e" className="h-4 w-4" />, () => { window.location.href = `mailto:?subject=${encodeURIComponent(doc.title.trim() || 'Document')}&body=${encodeURIComponent(text.slice(0, 1800))}`; }],
            ['WhatsApp', <WA key="a" />, () => window.open(`https://wa.me/?text=${encodeURIComponent(full.slice(0, 3000))}`, '_blank', 'noopener')],
            ['Delete', <Trash2 key="d" className="h-4 w-4" />, delDoc],
          ] as Array<[string, React.ReactNode, () => void]>).map(([t, ic, fn]) => (
            <button key={t} type="button" disabled={empty && t !== 'Delete'} onClick={fn} className="flex h-12 flex-col items-center justify-center gap-0.5 border text-[10.5px] font-bold disabled:opacity-40"
              style={{ background: C.card, borderColor: C.line, color: t === 'Delete' ? '#E11D48' : C.ink }}>{ic}{t}</button>
          ))}
        </div>
        <div className="xl:hidden">
          <p className="mb-1 mt-2 text-[11px] tracking-[0.12em]" style={{ color: C.mute }}>QUICK CHANGE · whole page</p>
          <div className="flex flex-wrap gap-1.5">
            {QUICK.map(([t, how]) => <button key={t} type="button" disabled={empty || !!busy} onClick={() => void quick(how)} className={chip(false) + ' disabled:opacity-40'} style={chipStyle(false)}>{t}</button>)}
          </div>
        </div>
      </div>
      <aside className="hidden w-[210px] shrink-0 overflow-y-auto xl:block">
        <div className="border p-3" style={{ background: C.card, borderColor: C.line }}>
          <p className="text-[11px] tracking-[0.12em]" style={{ color: C.mute }}>QUICK CHANGE</p>
          {QUICK.map(([t, how]) => (
            <button key={t} type="button" disabled={empty || !!busy} onClick={() => void quick(how)} className="mt-1.5 flex w-full items-center gap-1.5 border px-2.5 py-2 text-left text-[12px] font-semibold disabled:opacity-40" style={{ borderColor: C.line, color: C.ink }}>
              {busy === how && <Loader2 className="h-3.5 w-3.5 animate-spin" />}{t}
            </button>
          ))}
          <p className="mt-2 text-[11px]" style={{ color: C.mute }}>Or select a line on the page — ROSE changes just that part.</p>
        </div>
      </aside>
    </div>
  );
};
export default WriterPro;
