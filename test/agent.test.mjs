import test from 'node:test';
import assert from 'node:assert/strict';
import { shopOnce, rehearsal, CAP } from '../agent/run.mjs';
import { envelope, readDsn, send } from '../agent/sentry.mjs';

const DSN = 'https://abc123@o1.ingest.us.sentry.io/42', quiet = { gap: 0, log() {} };
const key = (k, text) => ({ ok: true, status: 200, usage: { prompt_tokens: 100, completion_tokens: 5 }, call: { id: 'c', function: { name: 'press', arguments: JSON.stringify({ key: k, text }) } } });

test('a finished run gives one parent and a pair of spans for every step', async () => {
  const { run, trace } = await shopOnce('fixed', { ...quiet, ask: rehearsal('fixed') });
  assert.equal(run.right, true); assert.equal(run.calls, 10); assert.equal(trace.spans.length, 1 + 10 * 2);
  const [root, ...kids] = trace.spans; assert.equal(root.is_segment, true); assert.equal(root.status, 'ok'); assert.ok(!root.parent_span_id);
  for (const k of kids) { assert.equal(k.parent_span_id, root.span_id); assert.equal(k.trace_id, root.trace_id); assert.ok(k.end_timestamp >= k.start_timestamp); }
  assert.equal(new Set(trace.spans.map((x) => x.span_id)).size, trace.spans.length);
});
test('every span follows the format Sentry asks for', async () => {
  const { trace } = await shopOnce('broken', { ...quiet, ask: rehearsal('broken') });
  const [head, item, body, rest] = envelope(trace, 'abc123').split('\n'); assert.equal(rest, '');
  assert.equal(JSON.parse(head).trace.trace_id, trace.traceId); assert.equal(JSON.parse(item).item_count, trace.spans.length); assert.equal(JSON.parse(body).items.length, trace.spans.length);
  for (const s of trace.spans) {
    assert.match(s.trace_id, /^[0-9a-f]{32}$/); assert.match(s.span_id, /^[0-9a-f]{16}$/); assert.match(s.status, /^(ok|error)$/);
    for (const a of ['sentry.segment.name', 'sentry.segment.id', 'sentry.op', 'gen_ai.operation.name', 'gen_ai.agent.name', 'gen_ai.conversation.id']) assert.ok(s.attributes[a]?.value, a);
    for (const v of Object.values(s.attributes)) { assert.match(v.type, /^(string|integer|double|boolean)$/); assert.notEqual(typeof v.value, 'object'); }
  }
  const failed = trace.spans.filter((s) => s.attributes['gen_ai.tool.name']?.value === 'press' && s.status === 'error');
  assert.deepEqual([...new Set(failed.map((s) => s.attributes['error.type'].value))].sort(), ['no_name', 'not_found']);
});
test('an AI that never stops is stopped at the limit', async () => {
  let n = 0; const { run } = await shopOnce('broken', { ...quiet, ask: async () => { n++; return key('next'); } });
  assert.equal(n, CAP); assert.equal(run.calls, CAP); assert.match(run.end, /limit/); assert.equal(run.input, CAP * 100);
});
test('free calls running out ends the run and is not blamed on the shop', async () => {
  const { run, trace } = await shopOnce('fixed', { ...quiet, ask: async () => ({ status: 429, retry: 500, usage: {}, error: 'limit' }) });
  assert.equal(run.calls, 1); assert.equal(run.end, 'free AI calls used up'); assert.equal(trace.spans[0].attributes['error.type'].value, 'rate_limited');
});
test('dropped connections and nonsense answers do not crash it', async () => {
  let n = 0; const odd = [() => { throw new Error('dropped'); }, () => ({ status: 500, usage: {} }), () => ({ ...key('next'), call: { id: 'x', function: { name: 'press', arguments: '{bad' } } }), () => ({ ...key('next'), call: { id: 'x', function: { name: 'press', arguments: 'null' } } }), () => ({ ...key('next'), call: { id: 'x', function: { name: 'hack', arguments: '{}' } } })];
  const { run } = await shopOnce('fixed', { ...quiet, ask: async () => odd[n++ % odd.length]() });
  assert.equal(run.calls, CAP); assert.equal(run.bought, null);
});
test('Sentry being down is retried, then reported', async () => {
  const { trace } = await shopOnce('fixed', { ...quiet, ask: rehearsal('fixed') });
  let n = 0; await send(trace, DSN, { wait: 0, fetcher: async () => ({ ok: ++n === 3, status: 503 }) }); assert.equal(n, 3);
  n = 0; await assert.rejects(send(trace, DSN, { wait: 0, fetcher: async () => { n++; return { ok: false, status: 503 }; } }), /503/); assert.equal(n, 3);
  n = 0; await assert.rejects(send(trace, DSN, { wait: 0, fetcher: async () => { n++; return { ok: false, status: 401 }; } }), /401/); assert.equal(n, 1, 'a refused key is not tried again');
});
test('a missing or wrong Sentry address is explained, without printing it', () => {
  for (const x of [undefined, '', 'hello', 'http://k@s.io/1', 'https://s.io/1', 'https://topsecret@s.io/abc']) assert.throws(() => readDsn(x), (e) => /SENTRY_DSN/.test(e.message) && !e.message.includes('topsecret'));
});
