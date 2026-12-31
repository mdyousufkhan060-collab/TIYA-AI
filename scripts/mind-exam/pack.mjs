// node scripts/mind-exam/pack.mjs → supabase/functions/live-lab/exam.js (then deploy live-lab)
import { build } from 'esbuild'; import { resolve } from 'path';
const S = resolve('scripts/mind-exam/shims.ts');
const OUT = /(^|\/)(supabase|iris|onlyRose|modeContext|storage|voiceTrace|workNow|shopTool|customerInboxTool|adsIntent|brain|roseResearch|myTasks|dailyReview|aiPool|companionMemory|agents)$/;
const r = await build({ entryPoints: ['scripts/mind-exam/entry.ts'], bundle: true, format: 'esm', platform: 'neutral', target: 'es2022', minify: true, legalComments: 'none', outfile: 'supabase/functions/live-lab/exam.js', metafile: true, logLevel: 'warning',
  banner: { js: '// packed by scripts/mind-exam/pack.mjs, never by hand' },
  plugins: [{ name: 'lab', setup(b) { b.onResolve({ filter: /./ }, (a) => (a.path.startsWith('.') && !a.importer.includes('mind-exam') && OUT.test(a.path) ? { path: S } : undefined)); } }] });
console.log(Object.entries(r.metafile.outputs)[0][1].bytes, Object.keys(r.metafile.inputs).length);
