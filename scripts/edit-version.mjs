// Dec 31 2026 (owner): one short number for everything the editor consists of; freshedit.js sees by it that a new version is out
import { createHash } from 'node:crypto'; import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
const D = 'dist/edit'; if (existsSync(D)) { const h = createHash('sha256'); for (const d of ['', 'js', 'css']) for (const f of readdirSync(`${D}/${d}`).sort()) if (/\.(js|css|html)$/.test(f)) h.update(f).update(readFileSync(`${D}/${d}/${f}`)); writeFileSync(`${D}/v.txt`, h.digest('hex').slice(0, 12)); console.log('editor version written'); }
