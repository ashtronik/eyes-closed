// Sends one AI run to Sentry as separate spans (Sentry's "span v2" format), with no package to install.
// Format: https://develop.sentry.dev/sdk/telemetry/spans/  Names: https://docs.sentry.io/platforms/javascript/guides/node/agent-tracing/
import { randomBytes } from 'node:crypto';

const hex = (n) => randomBytes(n).toString('hex');
const VERSION = '1.0.0';

const wrap = (value) => {
  if (typeof value === 'boolean') return { type: 'boolean', value };
  if (typeof value === 'number') return { type: Number.isInteger(value) ? 'integer' : 'double', value };
  return { type: 'string', value: typeof value === 'string' ? value : JSON.stringify(value) };
};

export function readDsn(dsn) {
  let u;
  try { u = new URL(dsn); } catch { throw new Error('SENTRY_DSN is missing or not a web address. Copy it from Sentry: Project settings > Client Keys.'); }
  const project = u.pathname.replace(/^\//, '');
  if (u.protocol !== 'https:' || !u.username || !/^\d+$/.test(project)) throw new Error('SENTRY_DSN does not look like a Sentry DSN.');
  return { url: `${u.origin}/api/${project}/envelope/`, key: u.username };
}

export function newTrace({ agent, conversation, environment = 'production' }) {
  const traceId = hex(16), rootId = hex(8), rootName = `invoke_agent ${agent}`, spans = [], started = Date.now() / 1000;
  const make = (id, parent, op, name, start, end, attrs, error) => {
    const all = {
      'sentry.segment.name': rootName, 'sentry.segment.id': rootId, 'sentry.trace_lifecycle': 'stream',
      'sentry.sdk.name': 'eyes-closed', 'sentry.sdk.version': VERSION, 'sentry.origin': 'manual', 'sentry.platform': 'node',
      'sentry.environment': environment, 'sentry.op': `gen_ai.${op}`,
      'gen_ai.operation.name': op, 'gen_ai.agent.name': agent, 'gen_ai.conversation.id': conversation,
      ...(parent ? {} : { 'sentry.segment.name.source': 'custom' }), ...(error ? { 'error.type': error } : {}), ...attrs,
    };
    const attributes = Object.fromEntries(Object.entries(all).filter(([, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => [k, wrap(v)]));
    return { trace_id: traceId, span_id: id, ...(parent ? { parent_span_id: parent } : {}), name, status: error ? 'error' : 'ok', is_segment: !parent, start_timestamp: start, end_timestamp: end, attributes };
  };
  return {
    traceId,
    // Sentry's Transcript leaves out steps that last 0 ms, so a quicker step is rounded up to 1 ms.
    child(op, name, start, end, attrs, error) { spans.push(make(hex(8), rootId, op, name, start, Math.max(end, start + 0.001), attrs, error)); },
    finish(attrs, error) { spans.unshift(make(rootId, null, 'invoke_agent', rootName, started, Math.max(Date.now() / 1000, ...spans.map((s) => s.end_timestamp)), attrs, error)); return { traceId, environment, rootName, spans }; },
  };
}

export function envelope(trace, key) {
  const lines = [
    { sent_at: new Date().toISOString(), sdk: { name: 'eyes-closed', version: VERSION }, trace: { trace_id: trace.traceId, public_key: key, environment: trace.environment, transaction: trace.rootName, sampled: 'true', sample_rate: '1' } },
    { type: 'span', item_count: trace.spans.length, content_type: 'application/vnd.sentry.items.span.v2+json' },
    { version: 2, ingest_settings: { infer_ip: 'never', infer_user_agent: 'never' }, items: trace.spans },
  ];
  return lines.map((x) => JSON.stringify(x)).join('\n') + '\n';
}

// Tries three times. Throws if Sentry never accepts it, so the caller can keep the trace for later.
export async function send(trace, dsn, { wait = 3000, fetcher = fetch } = {}) {
  const { url, key } = readDsn(dsn);
  let why = '';
  for (let i = 0; i < 3; i++) {
    if (i) await new Promise((r) => setTimeout(r, wait * i));
    try {
      const r = await fetcher(url, { method: 'POST', signal: AbortSignal.timeout(20000), headers: { 'Content-Type': 'application/x-sentry-envelope', 'X-Sentry-Auth': `Sentry sentry_version=7, sentry_client=eyes-closed/${VERSION}, sentry_key=${key}` }, body: envelope(trace, key) });
      if (r.ok) return;
      why = `Sentry answered ${r.status}`;
      if (r.status >= 400 && r.status < 500 && r.status !== 429) break;
    } catch (e) { why = e.message; }
  }
  throw new Error(why);
}
