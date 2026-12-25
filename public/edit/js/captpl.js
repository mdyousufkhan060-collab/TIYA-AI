// MY ROSE BD Editing — caption templates (owner, Dec 24 2026: "বাংলাটা মোস্ট ইম্পরট্যান্ট … ইংরেজিটা আরও বেটার").
// Our own designs. Ideas from what works for short videos: word-by-word karaoke highlight, bold text with an outline,
// text in a solid box, one/two words at a time (popular creator styles). Bangla templates use Bangla fonts made for it.
// Each: n name · c category · bn (sample shown in Bangla) · s style fields for the text · a word animation · hl highlight colour
import { waStyle } from './textfx.js';

const W = (o) => ({ weight: 800, stroke: '', strokeW: 0, bg: '', glow: '', shadow: false, plate: null, wa: undefined, italic: false, underline: false, tcase: '', ...o });
export const CAP_CATS = ['Trending', 'Bangla', 'Highlight', 'Word', 'Box', 'Glow', 'Classic', 'Bold', 'Cinematic'];
export const CAP_TPL = [
  // ---- Trending
  { n: 'Default', c: 'Trending', bn: true, s: W({ font: 'Hind Siliguri', color: '#ffffff', stroke: '#000000', strokeW: 0.12, shadow: true }), a: 'none' },
  { n: 'Karaoke', c: 'Trending', bn: true, s: W({ font: 'Anek Bangla', color: '#ffffff', stroke: '#000000', strokeW: 0.12 }), a: 'p:capHl', hl: '#facc15' },
  { n: 'Reel Box', c: 'Trending', bn: true, s: W({ font: 'Hind Siliguri', color: '#ffffff', stroke: '#000000', strokeW: 0.08 }), a: 'p:capHlBox', hl: '#e11d48' },
  { n: 'Pop Words', c: 'Trending', bn: true, s: W({ font: 'Baloo Da 2', color: '#ffffff', stroke: '#111111', strokeW: 0.14, shadow: true }), a: 'p:capPopHl', hl: '#22c55e' },
  { n: 'Hormozi', c: 'Trending', bn: false, s: W({ font: 'Montserrat', weight: 900, tcase: 'upper', color: '#ffffff', stroke: '#000000', strokeW: 0.14, shadow: true }), a: 'p:capPopHl', hl: '#facc15' },
  { n: 'Beast', c: 'Trending', bn: false, s: W({ font: 'Luckiest Guy', weight: 400, tcase: 'upper', color: '#ffffff', stroke: '#000000', strokeW: 0.18, shadow: true }), a: 'p:capBounce', hl: '#22d3ee' },
  // ---- বাংলা (made for Bangla)
  { n: 'Drama Subtitle', c: 'Bangla', bn: true, s: W({ font: 'Hind Siliguri', weight: 600, color: '#ffffff', bg: 'rgba(0,0,0,.65)' }), a: 'none' },
  { n: 'Islamic Gold', c: 'Bangla', bn: true, s: W({ font: 'Tiro Bangla', weight: 700, color: '#fff3c4', glow: '#f59e0b' }), a: 'p:capReveal', hl: '#ffd166' },
  { n: 'Waz Yellow', c: 'Bangla', bn: true, s: W({ font: 'Noto Serif Bengali', color: '#facc15', stroke: '#000000', strokeW: 0.14, shadow: true }), a: 'p:capHl', hl: '#ffffff' },
  { n: 'News', c: 'Bangla', bn: true, s: W({ font: 'Noto Sans Bengali', color: '#ffffff', plate: { type: 'lower', color: '#b91c1c', accent: '#facc15' } }), a: 'none' },
  { n: 'Story Book', c: 'Bangla', bn: true, s: W({ font: 'Galada', weight: 400, color: '#ffffff', stroke: '#3b2412', strokeW: 0.12, shadow: true }), a: 'p:capType' },
  { n: 'Cartoon', c: 'Bangla', bn: true, s: W({ font: 'Baloo Da 2', color: '#ffe14d', stroke: '#1d4ed8', strokeW: 0.16, shadow: true }), a: 'p:capPop' },
  { n: 'Atma Fun', c: 'Bangla', bn: true, s: W({ font: 'Atma', color: '#ffffff', stroke: '#e11d48', strokeW: 0.14 }), a: 'p:capBounce', hl: '#facc15' },
  { n: 'Reel Highlight', c: 'Bangla', bn: true, s: W({ font: 'Anek Bangla', color: '#ffffff', bg: 'rgba(17,17,17,.75)' }), a: 'p:capHl', hl: '#22c55e' },
  { n: 'Kalpurush Classic', c: 'Bangla', bn: true, s: W({ font: 'Kalpurush', weight: 700, color: '#ffffff', stroke: '#000000', strokeW: 0.1, shadow: true }), a: 'none' },
  { n: 'Solaiman Box', c: 'Bangla', bn: true, s: W({ font: 'SolaimanLipi', weight: 700, color: '#111111', bg: '#ffffff' }), a: 'p:capReveal', hl: '#e11d48' },
  { n: 'Mina Pink', c: 'Bangla', bn: true, s: W({ font: 'Mina', color: '#ffffff', plate: { type: 'box', color: '#db2777', accent: '#ffffff' } }), a: 'p:capPop' },
  { n: 'Rain Blue', c: 'Bangla', bn: true, s: W({ font: 'Hind Siliguri', color: '#e0f2fe', stroke: '#0c4a6e', strokeW: 0.12, glow: '#38bdf8' }), a: 'p:capGlow', hl: '#38bdf8' },
  { n: 'Green Bangla', c: 'Bangla', bn: true, s: W({ font: 'Noto Sans Bengali', color: '#ffffff', plate: { type: 'box', color: '#006a4e', accent: '#f42a41' } }), a: 'p:capHl', hl: '#f42a41' },
  { n: 'Offer Red', c: 'Bangla', bn: true, s: W({ font: 'Anek Bangla', color: '#ffffff', plate: { type: 'tag', color: '#e11d48', accent: '#ffffff' } }), a: 'p:capPopHl', hl: '#facc15' },
  { n: 'Bubble Talk', c: 'Bangla', bn: true, s: W({ font: 'Hind Siliguri', color: '#111111', plate: { type: 'bubble', color: '#ffffff', accent: '#111111' } }), a: 'p:capType' },
  { n: 'Gold 3D', c: 'Bangla', bn: true, s: W({ font: 'Hind Siliguri', waPro: 1 }), a: 'p:capPop' },
  { n: 'Motivation', c: 'Bangla', bn: true, s: W({ font: 'Anek Bangla', color: '#ffffff', stroke: '#000000', strokeW: 0.16, shadow: true, size: 96 }), a: 'p:capPopHl', hl: '#ff3b30' },
  { n: 'Eid Mubarak', c: 'Bangla', bn: true, s: W({ font: 'Galada', weight: 400, color: '#fde68a', stroke: '#064e3b', strokeW: 0.14, glow: '#10b981' }), a: 'p:capPop' },
  { n: 'Alta Red', c: 'Bangla', bn: true, s: W({ font: 'Tiro Bangla', color: '#ffffff', stroke: '#9f1239', strokeW: 0.14, shadow: true }), a: 'p:capHl', hl: '#fda4af' },
  { n: 'Handwriting', c: 'Bangla', bn: true, s: W({ font: 'BenSen Handwriting', weight: 700, color: '#111827', bg: '#fef3c7' }), a: 'p:capType' },
  { n: 'Orange Shake', c: 'Bangla', bn: true, s: W({ font: 'Baloo Da 2', color: '#ffffff', stroke: '#c2410c', strokeW: 0.16 }), a: 'p:capBounce', hl: '#fde047' },
  { n: 'Blue Box Word', c: 'Bangla', bn: true, s: W({ font: 'Hind Siliguri', color: '#ffffff', stroke: '#0f172a', strokeW: 0.1 }), a: 'p:capHlBox', hl: '#2563eb' },
  { n: 'Green Box Word', c: 'Bangla', bn: true, s: W({ font: 'Noto Sans Bengali', color: '#ffffff', stroke: '#0f172a', strokeW: 0.1 }), a: 'p:capHlBox', hl: '#16a34a' },
  { n: 'Karaoke Colour', c: 'Bangla', bn: true, s: W({ font: 'Baloo Da 2', color: '#ffffff', stroke: '#4c1d95', strokeW: 0.15 }), a: 'p:capReveal', hl: '#f0abfc' },
  { n: 'Siyam White', c: 'Bangla', bn: true, s: W({ font: 'Siyam Rupali', weight: 700, color: '#ffffff', stroke: '#000000', strokeW: 0.1, shadow: true }), a: 'p:capHl', hl: '#7dd3fc' },
  { n: 'Neon Green', c: 'Bangla', bn: true, s: W({ font: 'Anek Bangla', color: '#f0fff4', glow: '#22c55e' }), a: 'p:capGlow', hl: '#22c55e' },
  { n: 'Neon Pink', c: 'Bangla', bn: true, s: W({ font: 'Mina', color: '#fff1f7', glow: '#ff2bd6' }), a: 'p:capGlow', hl: '#ff2bd6' },
  { n: 'Silver 3D', c: 'Bangla', bn: true, s: W({ font: 'Anek Bangla', waPro: 0 }), a: 'p:capPop' },
  { n: 'Fire', c: 'Bangla', bn: true, s: W({ font: 'Baloo Da 2', waPro: 40 + 12 }), a: 'p:capPop' },
  { n: 'Title Bar', c: 'Bangla', bn: true, s: W({ font: 'Noto Serif Bengali', color: '#ffffff', plate: { type: 'banner', color: '#111111', accent: '#facc15' } }), a: 'none' },
  // ---- Highlight
  { n: 'Yellow word', c: 'Highlight', bn: false, s: W({ font: 'Poppins', color: '#ffffff', stroke: '#000000', strokeW: 0.12 }), a: 'p:capHl', hl: '#facc15' },
  { n: 'Green word', c: 'Highlight', bn: false, s: W({ font: 'Montserrat', weight: 900, tcase: 'upper', color: '#ffffff', stroke: '#000000', strokeW: 0.12 }), a: 'p:capHl', hl: '#4ade80' },
  { n: 'Red box word', c: 'Highlight', bn: false, s: W({ font: 'Poppins', color: '#ffffff', stroke: '#000000', strokeW: 0.06 }), a: 'p:capHlBox', hl: '#e11d48' },
  { n: 'Purple box word', c: 'Highlight', bn: true, s: W({ font: 'Anek Bangla', color: '#ffffff' }), a: 'p:capHlBox', hl: '#7c3aed' },
  { n: 'Reveal', c: 'Highlight', bn: false, s: W({ font: 'Inter', color: '#ffffff', shadow: true }), a: 'p:capReveal', hl: '#ffffff' },
  { n: 'Blue box word', c: 'Highlight', bn: false, s: W({ font: 'Montserrat', weight: 900, tcase: 'upper', color: '#ffffff', stroke: '#000000', strokeW: 0.1 }), a: 'p:capHlBox', hl: '#2563eb' },
  { n: 'Bounce lime', c: 'Highlight', bn: false, s: W({ font: 'Titan One', weight: 400, color: '#ffffff', stroke: '#111111', strokeW: 0.16 }), a: 'p:capBounce', hl: '#a3e635' },
  { n: 'Soft pastel', c: 'Highlight', bn: false, s: W({ font: 'Fredoka', weight: 700, color: '#ffffff', stroke: '#6d28d9', strokeW: 0.14 }), a: 'p:capReveal', hl: '#fbcfe8' },
  // ---- Word (one or two words at a time)
  { n: 'One word', c: 'Word', bn: false, s: W({ font: 'Anton', weight: 400, tcase: 'upper', color: '#ffffff', stroke: '#000000', strokeW: 0.1, shadow: true, size: 110 }), a: 'p:capWord' },
  { n: 'One Word', c: 'Word', bn: true, s: W({ font: 'Baloo Da 2', color: '#facc15', stroke: '#000000', strokeW: 0.14, shadow: true, size: 110 }), a: 'p:capWord' },
  { n: 'Word pop', c: 'Word', bn: false, s: W({ font: 'Bangers', weight: 400, tcase: 'upper', color: '#ffffff', stroke: '#111111', strokeW: 0.14 }), a: 'p:capPop' },
  { n: 'Type words', c: 'Word', bn: false, s: W({ font: 'Courier Prime', weight: 700, color: '#ffffff', bg: 'rgba(0,0,0,.7)' }), a: 'p:capType' },
  // ---- Box
  { n: 'Black box', c: 'Box', bn: false, s: W({ font: 'Poppins', weight: 700, color: '#ffffff', bg: 'rgba(0,0,0,.75)' }), a: 'none' },
  { n: 'White box', c: 'Box', bn: true, s: W({ font: 'Hind Siliguri', color: '#111111', bg: '#ffffff' }), a: 'none' },
  { n: 'Yellow box', c: 'Box', bn: false, s: W({ font: 'Archivo Black', weight: 400, color: '#111111', bg: '#facc15' }), a: 'p:capPop' },
  { n: 'Red tag', c: 'Box', bn: true, s: W({ font: 'Anek Bangla', color: '#ffffff', plate: { type: 'tag', color: '#e11d48', accent: '#ffffff' } }), a: 'none' },
  // ---- Glow
  { n: 'Neon pink', c: 'Glow', bn: false, s: W({ font: 'Poppins', color: '#ffffff', glow: '#ff2bd6' }), a: 'p:capGlow', hl: '#ff2bd6' },
  { n: 'Neon blue', c: 'Glow', bn: true, s: W({ font: 'Anek Bangla', color: '#e9fdff', glow: '#22d3ee' }), a: 'p:capGlow', hl: '#22d3ee' },
  { n: 'Gold glow', c: 'Glow', bn: false, s: W({ font: 'Cinzel', weight: 700, color: '#fff3c4', glow: '#f59e0b' }), a: 'p:capReveal', hl: '#ffd166' },
  // ---- Classic
  { n: 'Classic', c: 'Classic', bn: false, s: W({ font: 'Roboto', weight: 700, color: '#ffffff', stroke: '#000000', strokeW: 0.1 }), a: 'none' },
  { n: 'Soft shadow', c: 'Classic', bn: true, s: W({ font: 'Noto Sans Bengali', weight: 700, color: '#ffffff', shadow: true }), a: 'none' },
  { n: 'Yellow subtitle', c: 'Classic', bn: false, s: W({ font: 'Open Sans', weight: 700, color: '#facc15', stroke: '#000000', strokeW: 0.1 }), a: 'none' },
  // ---- Bold
  { n: 'Chrome', c: 'Bold', bn: false, s: W({ font: 'Poppins', waPro: 0, tcase: 'upper' }), a: 'p:capPop' },
  { n: 'Comic pop', c: 'Bold', bn: false, s: W({ font: 'Luckiest Guy', weight: 400, waPro: 15 }), a: 'p:capPop' },
  { n: 'Thumbnail', c: 'Bold', bn: true, s: W({ font: 'Hind Siliguri', waPro: 36 }), a: 'p:capPopHl', hl: '#e11d48' },
  // ---- Cinematic
  { n: 'Movie', c: 'Cinematic', bn: false, s: W({ font: 'Cormorant Garamond', weight: 700, color: '#f5f0e1', spacing: 0.08, shadow: true }), a: 'p:capReveal', hl: '#ffffff' },
  { n: 'Documentary', c: 'Cinematic', bn: true, s: W({ font: 'Tiro Bangla', weight: 700, color: '#f5f0e1', shadow: true }), a: 'p:capType' },
];
/** the text fields a template sets (applied to every caption) */
export function tplFields(t) {
  const s = { ...t.s }; if (s.waPro != null) { s.wa = { w: 900, ...waStyle('PRO', s.waPro) }; delete s.waPro; }
  if (!s.size) delete s.size;
  return { ...s, hlColor: t.hl || '', anim: { in: t.a || 'none', out: 'none', combo: 'none', dur: 0.4 } };
}
