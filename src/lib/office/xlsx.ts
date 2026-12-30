/**
 * 🔒 REAL EXCEL FILES (owner MD YOUSUF KHAN, Dec 30 2026 18:19: "এক্সেল শিটে যখন কাজ করবে তখন ওইটার ব্যবহারটা আরও ভালোভাবে শেখাও"). ROSE's AI gives columns, rows and formulas; this file makes the
 * workbook: title, coloured head that stays while scrolling, filter, widths, money / date / percent formats, a live total row, summary lines, drop-down lists, several sheets, A4 print setup.
 * Sums are real Excel formulas, so they change by themselves when he changes a number. Only plain calculating functions are let in; links, macros, web or other-file formulas are never
 * written. No library. Own file.
 */
import { esc, zip } from './zip';

export type Col = { h: string; type?: 'text' | 'num' | 'money' | 'date' | 'pct'; w?: number; list?: string[] };
export type Sheet = { name: string; title?: string; sub?: string; cols: Col[]; rows: Array<Array<string | number | null>>; blank?: number; total?: string; sum?: number[]; summary?: Array<{ label: string; f: string; type?: Col['type'] }> };
export type Book = { title: string; accent?: string; sheets: Sheet[] };

const SAFE = new Set('SUM AVERAGE MIN MAX COUNT COUNTA COUNTIF COUNTIFS SUMIF SUMIFS AVERAGEIF IF IFS IFERROR AND OR NOT ROUND ROUNDUP ROUNDDOWN INT MOD ABS PRODUCT SUMPRODUCT RANK LARGE SMALL MEDIAN VLOOKUP HLOOKUP XLOOKUP INDEX MATCH LEFT RIGHT MID LEN UPPER LOWER PROPER TRIM TEXT CONCATENATE CONCAT TODAY NOW DATE DAY MONTH YEAR EDATE EOMONTH DAYS DATEDIF WEEKDAY PMT'.split(' '));
/** a formula ROSE may write: known functions, cells of this workbook, numbers and short texts only */
export function safeFormula(f: string): boolean {
  const t = String(f || ''); if (!t.startsWith('=') || t.length > 400 || /[\[\]|\\]|https?:|::/i.test(t)) return false;
  const bare = t.replace(/"[^"]*"/g, ''); if (/["`@#]/.test(bare)) return false;
  return (bare.match(/[A-Za-z_.]+(?=\s*\()/g) || []).every((x) => SAFE.has(x.toUpperCase()));
}
export const colName = (i: number): string => (i >= 26 ? colName(Math.floor(i / 26) - 1) : '') + String.fromCharCode(65 + (i % 26));
const toNum = (v: unknown): number | null => { const t = String(v ?? '').replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d))).replace(/[,৳\s]|tk\.?|টাকা/gi, ''); return /^-?\d+(\.\d+)?%?$/.test(t) ? (t.endsWith('%') ? Number(t.slice(0, -1)) / 100 : Number(t)) : null; };
const toDay = (v: unknown): number | null => { const m = String(v ?? '').match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/); return m ? Math.round(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5) + 25569 : null; };
const phone = (v: unknown) => /^\+?0\d{6,}$|^\+\d{8,}$/.test(String(v ?? '').trim()); // 017… keeps its zero

export function makeXlsx(b: Book): Uint8Array {
  const C = /^#?[0-9a-f]{6}$/i.test(String(b.accent || '')) ? String(b.accent).replace('#', '').toUpperCase() : '1F6F54';
  // cell looks: kind × place (0 plain row, 1 striped row, 2 total)
  const T = ['text', 'num', 'money', 'date', 'pct'] as const, FMT: Record<string, number> = { text: 0, num: 164, money: 165, date: 166, pct: 9 };
  const xf = ['<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>', '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>', '<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>', '<xf numFmtId="0" fontId="3" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>'];
  for (const place of [0, 1, 2]) for (const t of T) xf.push(`<xf numFmtId="${FMT[t]}" fontId="${place === 2 ? 4 : 0}" fillId="${place === 1 ? 3 : place === 2 ? 4 : 0}" borderId="1" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1" applyFont="1" applyAlignment="1"><alignment vertical="center"${t === 'text' ? ' wrapText="1"' : t === 'date' ? ' horizontal="center"' : ''}/></xf>`);
  const st = (t: Col['type'], place: number) => 4 + place * 5 + Math.max(0, T.indexOf((t || 'text') as typeof T[number]));
  const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', M = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"';
  const names: string[] = [], files: Record<string, string> = {};
  const sheets = (b.sheets || []).filter((x) => x && Array.isArray(x.cols) && x.cols.length).slice(0, 12);
  sheets.forEach((sh, si) => {
    let nm = String(sh.name || `Sheet${si + 1}`).replace(/[\\/?*[\]:']/g, ' ').trim().slice(0, 28) || `Sheet${si + 1}`; while (names.includes(nm)) nm = `${nm.slice(0, 26)} ${si + 1}`; names.push(nm);
    const cols = sh.cols.slice(0, 40), rows = (sh.rows || []).filter(Array.isArray).slice(0, 5000), n = rows.length + Math.min(200, Math.max(0, Number(sh.blank) || 0)), top = 4, first = top + 1, last = Math.max(first, top + n), L = colName(cols.length - 1), out: string[] = [];
    const cell = (ref: string, v: unknown, style: number, type: Col['type'], r: number) => {
      const t = String(v ?? '').trim();
      if (!t) return `<c r="${ref}" s="${style}"/>`;
      if (t.startsWith('=')) { const f = t.replace(/\$?[A-Z]{1,2}\{p\}/g, (x) => (r <= first ? '0' : x.replace('{p}', String(r - 1)))).replace(/\{r\}/g, String(r)).replace(/\{first\}/g, String(first)).replace(/\{last\}/g, String(last)); return safeFormula(f) ? `<c r="${ref}" s="${style}"><f>${esc(f.slice(1))}</f></c>` : `<c r="${ref}" s="${style}" t="inlineStr"><is><t>${esc(t.slice(1))}</t></is></c>`; }
      const d = type === 'date' ? toDay(t) : type !== 'text' && !phone(t) ? toNum(t) : type === 'text' && typeof v === 'number' ? v : null;
      return d !== null ? `<c r="${ref}" s="${style}"><v>${d}</v></c>` : `<c r="${ref}" s="${style}" t="inlineStr"><is><t xml:space="preserve">${esc(t)}</t></is></c>`;
    };
    out.push(`<row r="1" ht="28" customHeight="1">${cell('A1', sh.title || b.title, 1, 'text', 1)}</row>`, `<row r="2">${cell('A2', sh.sub || '', 2, 'text', 2)}</row>`);
    out.push(`<row r="${top}" ht="26" customHeight="1">${cols.map((c, i) => cell(`${colName(i)}${top}`, c.h, 3, 'text', top)).join('')}</row>`);
    const tpl = rows[rows.length - 1] || []; // empty rows for him to fill keep the formulas of the last row (total, balance …); a zero shows as a small line
    for (let k = 0; k < n; k++) { const r = first + k, row = rows[k]; out.push(`<row r="${r}" ht="20" customHeight="1">${cols.map((c, i) => cell(`${colName(i)}${r}`, row ? row[i] : String(tpl[i] ?? '').startsWith('=') ? tpl[i] : '', st(c.type, k % 2), c.type, r)).join('')}</row>`); }
    let r = last + 1;
    const sums = (Array.isArray(sh.sum) ? sh.sum.map(Number) : sh.total ? cols.map((c, i) => ((c.type === 'money' || c.type === 'num') && /মোট|total|amount|পরিমাণ|টাকা|খরচ|আয়|আয়|জমা|বাকি|qty|quantity/i.test(c.h) && !/দর|rate|unit|price|ব্যালেন্স|balance/i.test(c.h) ? i : -1)) : []).filter((i) => i >= 0 && i < cols.length);
    if (sh.total || sums.length) { out.push(`<row r="${r}" ht="24" customHeight="1">${cols.map((c, i) => cell(`${colName(i)}${r}`, sums.includes(i) ? `=SUM(${colName(i)}${first}:${colName(i)}${last})` : i === 0 ? sh.total || 'মোট' : '', st(sums.includes(i) ? c.type : 'text', 2), sums.includes(i) ? c.type : 'text', r)).join('')}</row>`); r++; }
    if (sh.summary?.length) { r++; for (const x of sh.summary.slice(0, 20)) { const b2 = cols.length > 1 ? 'B' : 'A'; out.push(`<row r="${r}" ht="22" customHeight="1">${b2 === 'B' ? cell(`A${r}`, x.label, st('text', 2), 'text', r) : ''}${cell(`${b2}${r}`, x.f, st(x.type || 'money', 2), x.type || 'money', r)}</row>`); r++; } }
    const width = (c: Col, i: number) => Math.min(48, Math.max(c.type === 'money' ? 15 : c.type === 'date' ? 13 : 9, Number(c.w) || 0, ...[c.h, ...rows.slice(0, 200).map((x) => String(x[i] ?? '')), ...(i === 0 ? [sh.total || '', ...(sh.summary || []).map((x) => x.label)] : [])].map((t) => (t.startsWith('=') ? 12 : t.length * 1.15 + 3))));
    const lists = cols.map((c, i) => (c.list?.length ? `<dataValidation type="list" allowBlank="1" showErrorMessage="0" sqref="${colName(i)}${first}:${colName(i)}${last}"><formula1>${esc(`"${c.list.map((x) => String(x).replace(/[",]/g, ' ').trim()).join(',').slice(0, 250)}"`)}</formula1></dataValidation>` : '')).filter(Boolean);
    files[`xl/worksheets/sheet${si + 1}.xml`] = `${X}<worksheet ${M}><sheetPr><tabColor rgb="FF${C}"/><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView showGridLines="0" workbookViewId="0"${si ? '' : ' tabSelected="1"'}><pane ySplit="${top}" topLeftCell="A${first}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="18"/><cols>${cols.map((c, i) => `<col min="${i + 1}" max="${i + 1}" width="${width(c, i).toFixed(1)}" customWidth="1"/>`).join('')}</cols><sheetData>${out.join('')}</sheetData><autoFilter ref="A${top}:${L}${last}"/>${cols.length > 1 ? `<mergeCells count="2"><mergeCell ref="A1:${L}1"/><mergeCell ref="A2:${L}2"/></mergeCells>` : ''}${lists.length ? `<dataValidations count="${lists.length}">${lists.join('')}</dataValidations>` : ''}<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="${cols.length > 6 ? 'landscape' : 'portrait'}" fitToWidth="1" fitToHeight="0"/></worksheet>`;
  });
  const font = (o: string) => `<font>${o}<name val="Calibri"/><family val="2"/></font>`, fill = (c: string) => `<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/><bgColor indexed="64"/></patternFill></fill>`, side = (x: string) => `<${x} style="thin"><color rgb="FFD5DAE1"/></${x}>`;
  return zip({
    '[Content_Types].xml': `${X}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`,
    '_rels/.rels': `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `${X}<workbook ${M} xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${names.map((x, i) => `<sheet name="${esc(x)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets><definedNames>${sheets.map((_, i) => `<definedName name="_xlnm.Print_Titles" localSheetId="${i}">'${esc(names[i])}'!$4:$4</definedName>`).join('')}</definedNames><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`,
    'xl/_rels/workbook.xml.rels': `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    'xl/styles.xml': `${X}<styleSheet ${M}><numFmts count="3"><numFmt numFmtId="164" formatCode="#,##0.##;\\-#,##0.##;\\–"/><numFmt numFmtId="165" formatCode="&quot;৳&quot;\\ #,##0;[Red]\\-&quot;৳&quot;\\ #,##0;\\–"/><numFmt numFmtId="166" formatCode="dd\\-mmm\\-yyyy"/></numFmts><fonts count="5">${font('<sz val="11"/><color rgb="FF1F2937"/>')}${font(`<b/><sz val="18"/><color rgb="FF${C}"/>`)}${font('<sz val="10"/><color rgb="FF6B7280"/>')}${font('<b/><sz val="11"/><color rgb="FFFFFFFF"/>')}${font('<b/><sz val="11"/><color rgb="FF111827"/>')}</fonts><fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${fill(C)}${fill('F4F7F6')}${fill('DDE9E4')}</fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border>${['left', 'right', 'top', 'bottom'].map(side).join('')}<diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${xf.length}">${xf.join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
    ...files,
  });
}
