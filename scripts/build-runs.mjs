// Puts the newest saved run of each shop on the site, with a count of every try, good or bad.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
export function collect(dir) {
  const all = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8')));
  // A run cut short because the AI service failed says nothing about the shop, so it is left out.
  const real = all.filter((r) => !/used up|refused/.test(r.end) && r.steps.some((s) => s.heard)), out = {};
  for (const shop of ['broken', 'fixed']) {
    const mine = real.filter((r) => r.shop === shop), last = mine.at(-1);
    if (!last) throw new Error(`no saved run for the ${shop} shop`);
    out[shop] = { at: last.at, model: last.model, end: last.end, bought: last.bought, calls: last.calls, tokens: last.tokens ?? last.input + last.output, traceId: last.traceId, tries: mine.length, won: mine.filter((r) => r.right).length, limits: mine.map((r) => r.limit ?? 19), steps: last.steps };
  }
  return out;
}
export const render = (runs) => `// Made by "npm run runs" from the files in runs/. Don't edit by hand.\nexport const RUNS = ${JSON.stringify(runs, null, 1)};\n`;
const DIR = new URL('../runs/', import.meta.url);
if (import.meta.url === pathToFileURL(process.argv[1]).href) { fs.writeFileSync(new URL('../site/runs.js', import.meta.url), render(collect(DIR))); console.log('site/runs.js updated'); }
