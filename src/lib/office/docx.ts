/**
 * 🔒 REAL WORD FILES (owner MD YOUSUF KHAN, Dec 30 2026 18:19: "আবেদনপত্র, সিভি, কভার লেটার … একদম প্রপারভাবে, প্রিমিয়ামভাবে, স্ট্রাকচারালভাবে"). Before, a web page was saved as .doc and looked
 * plain. Now ROSE's AI gives only the CONTENT in blocks and this file sets it: margins, fonts, spacing, headings, tables, signature. A4, real .docx, opens in Word, WPS and Google Docs,
 * everything can be edited. Three looks: classic (applications to a school or office: plain and formal), premium (a fine coloured line, letterhead), modern (CV: coloured head).
 * Bangla text uses Nirmala UI (in every Windows), English Calibri / Cambria. No library, no picture, nothing leaves the device. Own file.
 */
import { esc, zip } from './zip';

export type Block =
  | { t: 'head'; name: string; role?: string; contact?: string[] }
  | { t: 'title'; text: string } | { t: 'h'; text: string } | { t: 'subject'; text: string; label?: string }
  | { t: 'p'; text: string; align?: 'left' | 'center' | 'right' | 'both' } | { t: 'lines'; items: string[]; align?: 'left' | 'right' | 'center' }
  | { t: 'list'; items: string[]; num?: boolean } | { t: 'kv'; rows: string[][] } | { t: 'table'; head?: string[]; rows: string[][]; right?: number[]; total?: string[] }
  | { t: 'job'; role: string; org?: string; when?: string; points?: string[] } | { t: 'sign'; left?: string[]; right?: string[] } | { t: 'space' } | { t: 'rule' } | { t: 'page' };
export type DocSpec = { title: string; style?: 'classic' | 'premium' | 'modern'; accent?: string; blocks: Block[]; footer?: string };

const s = (v: unknown) => String(v ?? '').trim();
const list = (v: unknown): string[] => (Array.isArray(v) ? v.map(s).filter(Boolean) : s(v) ? s(v).split('\n').map(s).filter(Boolean) : []);
type R = { b?: boolean; i?: boolean; c?: string; z?: number; caps?: boolean };
type P = { a?: string; before?: number; after?: number; line?: number; ind?: number; hang?: number; first?: number; keep?: boolean; border?: string; shade?: string; tab?: number; num?: number };

export function makeDocx(d: DocSpec): Uint8Array {
  const look = d.style === 'modern' || d.style === 'premium' ? d.style : 'classic';
  const C = /^[0-9a-f]{6}$/i.test(s(d.accent).replace('#', '')) ? s(d.accent).replace('#', '').toUpperCase() : look === 'modern' ? '1F3A5F' : look === 'premium' ? '9D174D' : '111827';
  const bn = /[\u0980-\u09FF]/.test(JSON.stringify(d.blocks)), size = bn ? 23 : 22; // half points
  const latin = look === 'classic' ? 'Cambria' : 'Calibri', W = 9638; // text width in twips at 2 cm margins
  const run = (t: string, r: R = {}) => t.split('\n').map((x, i) => `<w:r><w:rPr>${r.b ? '<w:b/><w:bCs/>' : ''}${r.i ? '<w:i/><w:iCs/>' : ''}${r.caps ? '<w:caps/>' : ''}${r.c ? `<w:color w:val="${r.c}"/>` : ''}${r.z ? `<w:sz w:val="${r.z}"/><w:szCs w:val="${r.z}"/>` : ''}</w:rPr>${i ? '<w:br/>' : ''}<w:t xml:space="preserve">${esc(x)}</w:t></w:r>`).join('');
  /** **bold** inside a line; [ ] blanks are marked so he sees what to fill */
  const rich = (t: string, r: R = {}) => s(t).split(/(\*\*[^*]+\*\*|\[[^\]\n]{0,60}\])/).filter(Boolean).map((x) => (/^\*\*/.test(x) ? run(x.slice(2, -2), { ...r, b: true }) : /^\[/.test(x) ? run(x, r).replace('<w:rPr>', '<w:rPr>').replace(/<\/w:rPr>/g, '<w:shd w:val="clear" w:color="auto" w:fill="FFF3C4"/></w:rPr>') : run(x, r))).join('');
  const para = (inner: string, p: P = {}) => `<w:p><w:pPr>${p.keep ? '<w:keepNext/>' : ''}${p.num ? `<w:numPr><w:ilvl w:val="0"/><w:numId w:val="${p.num}"/></w:numPr>` : ''}${p.border ? `<w:pBdr>${p.border}</w:pBdr>` : ''}${p.shade ? `<w:shd w:val="clear" w:color="auto" w:fill="${p.shade}"/>` : ''}${p.tab ? `<w:tabs><w:tab w:val="right" w:pos="${p.tab}"/></w:tabs>` : ''}<w:spacing w:before="${p.before ?? 0}" w:after="${p.after ?? 120}" w:line="${p.line ?? (bn ? 300 : 276)}" w:lineRule="auto"/>${p.ind || p.hang || p.first ? `<w:ind w:left="${p.ind || 0}"${p.hang ? ` w:hanging="${p.hang}"` : ''}${p.first ? ` w:firstLine="${p.first}"` : ''}/>` : ''}<w:jc w:val="${p.a || 'left'}"/></w:pPr>${inner}</w:p>`;
  const line = (side: 'bottom' | 'top', w = 8, col = C, space = 4) => `<w:${side} w:val="single" w:sz="${w}" w:space="${space}" w:color="${col}"/>`;
  const cell = (inner: string, w: number, o: { fill?: string; borders?: string; pad?: number } = {}) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${o.borders ? `<w:tcBorders>${o.borders}</w:tcBorders>` : ''}${o.fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${o.fill}"/>` : ''}<w:tcMar><w:top w:w="${o.pad ?? 70}" w:type="dxa"/><w:left w:w="110" w:type="dxa"/><w:bottom w:w="${o.pad ?? 70}" w:type="dxa"/><w:right w:w="110" w:type="dxa"/></w:tcMar><w:vAlign w:val="center"/></w:tcPr>${inner}</w:tc>`;
  const table = (cols: number[], rows: string[], grid = '') => `<w:tbl><w:tblPr><w:tblW w:w="${cols.reduce((a, b) => a + b, 0)}" w:type="dxa"/>${grid ? `<w:tblBorders>${grid}</w:tblBorders>` : ''}<w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>${cols.map((c) => `<w:gridCol w:w="${c}"/>`).join('')}</w:tblGrid>${rows.join('')}</w:tbl>`;
  const all = (col: string) => ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map((x) => `<w:${x} w:val="single" w:sz="4" w:space="0" w:color="${col}"/>`).join('');
  const share = (rows: string[][], n: number) => { // column widths by what stands in them
    const m = Array.from({ length: n }, (_, i) => Math.min(38, Math.max(5, ...rows.map((r) => s(r[i]).length)))), t = m.reduce((a, b) => a + b, 0), w = m.map((x) => Math.floor((W * x) / t)); w[w.length - 1] += W - w.reduce((a, b) => a + b, 0); return w;
  };
  let nums = 1; const numDefs: string[] = [];
  const block = (b: Block): string => {
    switch (b.t) {
      case 'head': {
        const contact = list(b.contact).join('   |   ');
        if (look === 'modern') return table([W], [`<w:tr>${cell(para(run(s(b.name), { b: true, c: 'FFFFFF', z: 46 }), { after: b.role ? 20 : 60, line: 264 }) + (b.role ? para(run(s(b.role), { c: 'DCE6F2', z: 25 }), { after: 80, line: 264 }) : '') + (contact ? para(rich(contact, { c: 'FFFFFF', z: 19 }).replace(/<w:shd[^>]*\/>/g, ''), { after: 0, line: 276 }) : ''), W, { fill: C, pad: 260 }).replace(/w:w="110"/g, 'w:w="320"')}</w:tr>`]) + para('', { after: 40, line: 120 });
        return para(run(s(b.name), { b: true, c: C, z: 36 }), { a: 'center', after: 20, line: 264 }) + (b.role ? para(run(s(b.role), { c: '4B5563', z: 22 }), { a: 'center', after: 40 }) : '') + para(rich(contact, { c: '4B5563', z: 19 }), { a: 'center', after: 220, border: line('bottom', look === 'premium' ? 14 : 6, C, 8) });
      }
      case 'title': return para(run(s(b.text), { b: true, c: C, z: look === 'classic' ? 28 : 34 }), { a: 'center', before: 60, after: 200, keep: true, ...(look === 'premium' ? { border: line('bottom', 12, C, 6) } : {}) });
      case 'h': return para(run(s(b.text), { b: true, c: C, z: look === 'classic' ? 25 : 26 }), { before: 240, after: 100, keep: true, border: line('bottom', look === 'modern' ? 10 : 6, look === 'classic' ? '9CA3AF' : C, 3) });
      case 'subject': return para(run(`${s(b.label) || (/[\u0980-\u09FF]/.test(s(b.text)) ? 'বিষয়' : 'Subject')}: `, { b: true, c: C }) + rich(s(b.text).replace(/^(বিষয়|বিষয়|subject)\s*[:ঃ：]\s*/i, ''), { b: true }), { before: 140, after: 200, ...(look === 'premium' ? { shade: 'FDF2F8', border: `<w:left w:val="single" w:sz="24" w:space="8" w:color="${C}"/>` } : {}) });
      case 'p': return s(b.text).split(/\n{2,}/).map((x) => para(rich(x), { a: b.align || 'both', after: 160 })).join('');
      case 'lines': { const it = list(b.items); return it.map((x, i) => para(rich(x), { a: b.align, after: i === it.length - 1 ? 200 : 10 })).join(''); }
      case 'list': { let id = 1; if (b.num) { id = ++nums; numDefs.push(`<w:num w:numId="${id}"><w:abstractNumId w:val="2"/><w:lvlOverride w:ilvl="0"><w:startOverride w:val="1"/></w:lvlOverride></w:num>`); } return list(b.items).map((x) => para(rich(x), { num: id, after: 60 })).join('') + para('', { after: 40, line: 120 }); }
      case 'kv': { const rows = (b.rows || []).filter((r) => Array.isArray(r) && s(r[0])); const w1 = Math.min(3400, Math.max(1700, ...rows.map((r) => s(r[0]).length * 125 + 300))); return table([w1, 260, W - w1 - 260], rows.map((r) => `<w:tr>${cell(para(run(s(r[0]), { b: true, c: '374151' }), { after: 0 }), w1, { pad: 35 })}${cell(para(run(':'), { after: 0 }), 260, { pad: 35 }).replace(/w:w="110"/g, 'w:w="40"')}${cell(para(rich(s(r[1])), { after: 0 }), W - w1 - 260, { pad: 35 })}</w:tr>`)) + para('', { after: 60, line: 120 }); }
      case 'table': {
        const head = list(b.head), rows = (b.rows || []).filter(Array.isArray).map((r) => r.map(s)), tot = Array.isArray(b.total) ? b.total.map(s) : null, n = Math.max(head.length, ...rows.map((r) => r.length), 1), w = share([head, ...rows], n), right = new Set((b.right || []).map(Number));
        const tr = (r: string[], o: { fill?: string; r?: R; head?: boolean } = {}) => `<w:tr>${o.head ? '<w:trPr><w:cantSplit/><w:tblHeader/></w:trPr>' : '<w:trPr><w:cantSplit/></w:trPr>'}${w.map((x, i) => cell(para(rich(r[i] || '', o.r), { after: 0, a: right.has(i) ? 'right' : 'left' }), x, { fill: o.fill })).join('')}</w:tr>`;
        return table(w, [...(head.length ? [tr(head, { fill: look === 'classic' ? 'E5E7EB' : C, r: { b: true, c: look === 'classic' ? '111827' : 'FFFFFF' }, head: true })] : []), ...rows.map((r, i) => tr(r, { fill: i % 2 && look !== 'classic' ? 'F7F8FA' : undefined })), ...(tot ? [tr(tot, { fill: 'EEF0F4', r: { b: true } })] : [])], all('C9CED6')) + para('', { after: 100, line: 160 });
      }
      case 'job': return para(run(s(b.role), { b: true }) + (s(b.when) ? `<w:r><w:tab/></w:r>${run(s(b.when), { c: '6B7280', z: 20 })}` : ''), { before: 80, after: 10, keep: true, tab: W }) + (s(b.org) ? para(rich(s(b.org), { c: C }), { after: 50, keep: list(b.points).length > 0 }) : '') + list(b.points).map((x) => para(rich(x), { num: 1, after: 40 })).join('');
      case 'sign': { const col = (x: unknown, a: string) => list(x).map((y, i) => para(rich(y), { a, after: 10, before: i ? 0 : 0 })).join('') || para('', { after: 0 }); return para('', { after: 260 }) + table([W / 2, W / 2], [`<w:tr><w:trPr><w:cantSplit/></w:trPr>${cell(col(b.left, 'left'), W / 2).replace('<w:left w:w="110"', '<w:left w:w="0"')}${cell(col(b.right, 'left'), W / 2)}</w:tr>`]); }
      case 'rule': return para('', { after: 120, border: line('bottom', 6, '9CA3AF', 1), line: 120 });
      case 'space': return para('', { after: 160 });
      case 'page': return '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
      default: return '';
    }
  };
  const body = (d.blocks || []).map((b) => { try { return block(b); } catch { return ''; } }).join('');
  const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"', X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const foot = s(d.footer), lvl = (fmt: string, text: string, font = '') => `<w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="${fmt}"/><w:lvlText w:val="${text}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="500" w:hanging="300"/></w:pPr><w:rPr>${font}<w:color w:val="${C}"/></w:rPr></w:lvl>`;
  return zip({
    '[Content_Types].xml': `${X}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`,
    '_rels/.rels': `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`,
    'docProps/core.xml': `${X}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${esc(d.title)}</dc:title></cp:coreProperties>`,
    'word/_rels/document.xml.rels': `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/></Relationships>`,
    'word/styles.xml': `${X}<w:styles ${NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${latin}" w:hAnsi="${latin}" w:eastAsia="${latin}" w:cs="Nirmala UI"/><w:color w:val="1F2937"/><w:sz w:val="${size}"/><w:szCs w:val="${size}"/><w:lang w:val="en-US" w:bidi="bn-BD"/></w:rPr></w:rPrDefault><w:pPrDefault/></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style></w:styles>`,
    'word/numbering.xml': `${X}<w:numbering ${NS}><w:abstractNum w:abstractNumId="1"><w:multiLevelType w:val="hybridMultilevel"/>${lvl('bullet', '•')}</w:abstractNum><w:abstractNum w:abstractNumId="2"><w:multiLevelType w:val="hybridMultilevel"/>${lvl('decimal', '%1.')}</w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="1"/></w:num>${numDefs.join('')}</w:numbering>`,
    'word/footer1.xml': `${X}<w:ftr ${NS}>${para(foot ? run(foot, { c: '9CA3AF', z: 16 }) : '', { a: 'center', after: 0 })}</w:ftr>`,
    'word/document.xml': `${X}<w:document ${NS}><w:body>${body}${para('', { after: 0, line: 120 })}<w:sectPr><w:footerReference w:type="default" r:id="rId3"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="${look === 'modern' ? 850 : 1134}" w:right="1134" w:bottom="1020" w:left="1134" w:header="600" w:footer="500" w:gutter="0"/></w:sectPr></w:body></w:document>`,
  });
}
