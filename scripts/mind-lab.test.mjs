// Dec 31 2026: copies the mind's words and tools (src/lib/agentMind.ts) into the lab, so the test asks exactly what the app asks. Run: npx vitest run scripts/mind-lab.test.mjs
import { it } from 'vitest'; import { writeFileSync } from 'fs';
const { sysFor, toolsFor } = await import('../src/lib/agentMind');
it('writes supabase/functions/live-lab/mind.ts', () => {
  const o = Object.fromEntries([['admin', 'admin'], ['business', 'business'], ['student', 'me'], ['personal', 'me']].map(([w, r]) => [w, { sys: sysFor(w), tools: toolsFor(r) }]));
  writeFileSync('supabase/functions/live-lab/mind.ts', `// made by scripts/mind-lab.test.mjs from src/lib/agentMind.ts, not by hand\nexport const MIND = ${JSON.stringify(o)};\n`);
});
