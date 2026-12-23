import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { act, fresh, isRight } from '../site/shop.js';
import { collect, render } from '../scripts/build-runs.mjs';
const dir = new URL('../runs/', import.meta.url), files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'));

test('every saved AI run gives the same words and result when its keys are pressed again', () => {
  assert.ok(files.length >= 2);
  for (const f of files) {
    const run = JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8')), s = fresh();
    for (const x of run.steps) if (x.heard) assert.equal(act(run.shop, s, x.key, x.text), x.heard, f);
    assert.equal(isRight(s), run.right, f); assert.equal(s.done ? `${s.done.size} ${s.done.color}` : null, run.bought, f); assert.equal(run.steps.length, run.calls, f);
    if (run.input !== undefined) assert.deepEqual([run.input, run.output], ['input', 'output'].map((k) => run.steps.reduce((a, x) => a + (x[k] || 0), 0)), f);
  }
});
test('the site shows exactly what is in the saved runs', () => assert.equal(fs.readFileSync(new URL('../site/runs.js', import.meta.url), 'utf8'), render(collect(dir))));
