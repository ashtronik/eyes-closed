// Checks that every script is valid, and that no key or private address is in the repo.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' }).split('\n').filter((f) => f && fs.existsSync(f));
const SECRET = [/gsk_[A-Za-z0-9]{20,}/, /sk-or-[A-Za-z0-9-]{20,}/, /https:\/\/[0-9a-f]{20,}@[\w.]*ingest[\w.]*sentry\.io/, /sntry[a-z]*_[A-Za-z0-9+/=_-]{20,}/, /-----BEGIN [A-Z ]*PRIVATE KEY/, /\/Users\/[a-z]+\//];
let bad = 0; const say = (m) => { console.log(m); bad++; };
for (const f of files) {
  if (/(^|\/)\.env(\.|$)/.test(f) && f !== '.env.example') say(`${f} must not be saved in the repo`);
  if (/\.(mjs|js)$/.test(f)) try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); } catch (e) { say(`${f}: ${e.stderr}`); }
  const text = fs.readFileSync(f, 'utf8'); for (const s of SECRET) if (s.test(text)) say(`${f} looks like it holds something private (${s})`);
}
console.log(`${files.length} files looked at, ${bad} problems`); process.exit(bad ? 1 : 0);
