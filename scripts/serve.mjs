// A small local server for site/, with the same safety headers as the live site.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../site/', import.meta.url));
const HEADERS = Object.fromEntries(JSON.parse(fs.readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')).headers[0].headers.map((h) => [h.key, h.value]));
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml' };
export const server = http.createServer((req, res) => {
  let p; try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { p = '\0'; }
  const file = path.join(ROOT, p.endsWith('/') ? p + 'index.html' : p), type = TYPES[path.extname(file)];
  if (p.includes('\0') || !file.startsWith(ROOT) || !type || !fs.existsSync(file)) { res.writeHead(404, { ...HEADERS, 'Content-Type': 'text/plain' }); return res.end('Not found'); }
  res.writeHead(200, { ...HEADERS, 'Content-Type': type, 'Cache-Control': 'no-store' }); fs.createReadStream(file).pipe(res);
});
if (process.argv[1] === fileURLToPath(import.meta.url)) { const port = Number(process.env.PORT) || 4191; server.listen(port, '127.0.0.1', () => console.log(`Open http://localhost:${port}`)); }
