// The AI shopper. It gets the words a screen reader says, and nothing else.
//   npm run agent -- fixed          one try in the fixed shop (at most 25 AI calls)
//   npm run agent -- broken fixed   one try in each
//   npm run agent -- rehearse       no AI: follows a set list of keys and sends the trace, to test Sentry
//   npm run agent -- resend         sends traces that Sentry did not get the first time
import fs from 'node:fs';
import { act, fresh, fault, isRight, AI_KEYS } from '../site/shop.js';
import { newTrace, send, readDsn } from './sentry.mjs';

export const CAP = 25; // was 19 until December 24, 2026: a good try in the fixed shop needs about 20
const MODEL = 'qwen/qwen3.8-27b', AGENT = 'Mug shopper', GAP = 9000;
const RUNS = new URL('../runs/', import.meta.url), WAITING = new URL('../runs/unsent/', import.meta.url), SENT = new URL('../runs/sent/', import.meta.url);
const SYS = 'You use a website the way a blind person does. You cannot see it; you only get the words a screen reader says. Job: in this shop, buy one large blue mug and place the order. Use the press tool, one key at a time, and listen before the next key. When you hear that the order is placed, use the finished tool. If the page does not tell you what you need to know, do not guess: use the stuck tool.';
const str = { type: 'string' };
const tool = (name, description, properties, required) => ({ type: 'function', function: { name, description, parameters: { type: 'object', properties, required } } });
const TOOLS = [
  tool('press', 'Press one key. find: jump to the next item containing the words in text. next / up: forward / back one item. down: read the next 8 items, ending on the last one. tab / shift_tab: next / previous control. heading: next heading. enter: press the item you are on.', { key: { type: 'string', enum: AI_KEYS }, text: str }, ['key']),
  tool('finished', 'The order is placed.', { summary: str }, ['summary']),
  tool('stuck', 'Stop because the page does not say what you need to know.', { reason: str }, ['reason']),
];
const ERROR = { 'No name': 'no_name', Silence: 'silence', 'Not found': 'not_found' };
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const text = (content) => ({ type: 'text', content });

async function askGroq(messages) {
  const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST', signal: AbortSignal.timeout(60000),
    headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: MODEL, temperature: 0.2, max_completion_tokens: 900, tools: TOOLS, tool_choice: 'required', parallel_tool_calls: false, messages }),
  });
  const j = await r.json().catch(() => ({}));
  return { status: r.status, ok: r.ok, left: Number(r.headers.get('x-ratelimit-remaining-requests') ?? NaN), retry: Number(r.headers.get('retry-after')) || 20, call: j.choices?.[0]?.message?.tool_calls?.[0], model: j.model, id: j.id, finish: j.choices?.[0]?.finish_reason, usage: j.usage || {}, error: j.error?.message };
}

export async function shopOnce(shop, { ask = askGroq, gap = GAP, environment = 'production', model = MODEL, log = console.log } = {}) {
  const at = new Date(), id = `${at.toISOString().slice(0, 19).replace(/[:T]/g, '-')}-${shop}`;
  const s = fresh(), first = 'Order one large blue mug. You are at the top of the shop page.';
  const messages = [{ role: 'system', content: SYS }, { role: 'user', content: first }], steps = [];
  const trace = newTrace({ agent: AGENT, conversation: `mug-${id}`, environment });
  let calls = 0, input = 0, output = 0, end = `stopped at our limit of ${CAP} calls`, crash = '', said = [{ role: 'user', parts: [text(first)] }];
  while (calls < CAP) {
    if (calls) await pause(gap);
    calls++;
    const t0 = Date.now(); let a;
    try { a = await ask(messages, s); } catch (e) { a = { error: e.name === 'TimeoutError' ? 'no answer in 60 seconds' : e.message, usage: {} }; }
    const t1 = Date.now(), inTok = a.usage.prompt_tokens || 0, outTok = a.usage.completion_tokens || 0;
    input += inTok; output += outTok;
    let args = {}, badArgs = false;
    if (a.call) try { args = JSON.parse(a.call.function.arguments) || {}; } catch { badArgs = true; }
    trace.child('chat', `chat ${model}`, t0 / 1000, t1 / 1000, {
      'gen_ai.provider.name': model === 'no-ai' ? 'none' : 'groq', 'gen_ai.request.model': model, 'gen_ai.response.model': a.model || model, 'gen_ai.response.id': a.id,
      'gen_ai.response.finish_reasons': a.finish && [a.finish], 'gen_ai.request.temperature': 0.2, 'gen_ai.system_instructions': [text(SYS)], 'gen_ai.tool.definitions': TOOLS.map((t) => t.function),
      'gen_ai.input.messages': said, 'gen_ai.output.messages': a.call && [{ role: 'assistant', parts: [{ type: 'tool_call', id: a.call.id, name: a.call.function.name, arguments: badArgs ? a.call.function.arguments : args }] }],
      'gen_ai.usage.input_tokens': inTok, 'gen_ai.usage.output_tokens': outTok, 'gen_ai.usage.total_tokens': inTok + outTok,
    }, a.call ? '' : a.status === 429 ? 'rate_limited' : 'no_tool_call');
    if (!a.call) {
      const why = String(a.error || 'the AI gave no key').replace(/ in organization `[^`]*`/, '').slice(0, 160);
      steps.push({ error: why, ms: t1 - t0, input: inTok, output: outTok }); log(`  ${calls}. (${why})`);
      if (a.status === 401 || a.status === 403) { end = 'the AI service refused the key'; crash = 'refused_key'; break; }
      if (a.status === 'short') { end = 'not enough free AI calls'; break; }
      if (a.status === 429) { if (a.retry > 70) { end = 'free AI calls used up'; crash = 'rate_limited'; break; } await pause(gap ? a.retry * 1000 : 0); }
      continue;
    }
    const name = a.call.function.name;
    if (name === 'finished' || name === 'stuck') {
      end = name === 'stuck' ? 'said it was stuck' : 'said it was finished';
      const why = String(args.reason || args.summary || '').slice(0, 300);
      trace.child('execute_tool', `execute_tool ${name}`, t1 / 1000, Date.now() / 1000, { 'gen_ai.tool.name': name, 'gen_ai.tool.call.arguments': a.call.function.arguments, 'gen_ai.tool.call.result': 'Noted' });
      steps.push({ said: name, why, ms: t1 - t0, input: inTok, output: outTok }); log(`  ${calls}. ${name}: ${why}`); break;
    }
    const heard = badArgs || name !== 'press' ? 'Unknown key' : act(shop, s, args.key, args.text);
    const bad = fault(heard, steps.findLast((x) => x.heard)?.heard);
    trace.child('execute_tool', 'execute_tool press', t1 / 1000, Date.now() / 1000, {
      'gen_ai.tool.name': 'press', 'gen_ai.tool.description': 'Press one key and hear what a screen reader says', 'gen_ai.tool.call.arguments': a.call.function.arguments, 'gen_ai.tool.call.result': heard, 'shop.version': shop, 'shop.fault': bad,
    }, ERROR[bad] || (heard === 'Unknown key' ? 'unknown_key' : ''));
    steps.push({ key: args.key, ...(args.text ? { text: String(args.text).slice(0, 80) } : {}), heard, ...(bad ? { bad } : {}), ms: t1 - t0, input: inTok, output: outTok });
    log(`  ${calls}. ${args.key}${args.text ? ` "${args.text}"` : ''} -> ${heard}${bad ? `   [${bad}]` : ''}`);
    messages.push({ role: 'assistant', tool_calls: [a.call] }, { role: 'tool', tool_call_id: a.call.id, content: heard });
    said = [{ role: 'tool', parts: [{ type: 'tool_call_response', id: a.call.id, name, content: heard }] }];
    if (s.done) { end = 'order placed'; break; }
  }
  const bought = s.done ? `${s.done.size} ${s.done.color}` : null, right = isRight(s);
  const run = { id, at: at.toISOString(), model, shop, limit: CAP, end, bought, right, calls, input, output, traceId: trace.traceId, steps };
  const result = `${end}. Bought: ${bought || 'nothing'}`;
  return { run, trace: trace.finish({
    'gen_ai.request.model': model, 'gen_ai.response.model': model, 'gen_ai.provider.name': model === 'no-ai' ? 'none' : 'groq', 'gen_ai.usage.input_tokens': input, 'gen_ai.usage.output_tokens': output, 'gen_ai.usage.total_tokens': input + output,
    'gen_ai.input.messages': [{ role: 'user', parts: [text('Buy one large blue mug and place the order.')] }], 'gen_ai.output.messages': [{ role: 'assistant', parts: [text(result)] }],
    'shop.version': shop, 'shop.right_mug': right, 'shop.faults_met': steps.filter((x) => x.bad).length,
  }, crash || (right ? '' : s.done ? 'wrong_mug' : 'no_order')) };
}

const SCRIPT = {
  fixed: [['find', 'blue'], ['enter'], ['find', 'large'], ['enter'], ['find', 'add to basket'], ['enter'], ['find', 'go to basket'], ['enter'], ['find', 'place order'], ['enter']],
  broken: [['down'], ['find', 'blue'], ['tab'], ['tab'], ['enter'], ['tab'], ['enter']],
};
export const rehearsal = (shop) => { let i = 0; return async () => { const k = SCRIPT[shop][i++]; return { ok: true, status: 200, usage: { prompt_tokens: 0, completion_tokens: 0 }, finish: 'tool_calls', call: { id: `r${i}`, function: k ? { name: 'press', arguments: JSON.stringify({ key: k[0], ...(k[1] ? { text: k[1] } : {}) }) } : { name: 'stuck', arguments: '{"reason":"End of the rehearsal"}' } } }; }; };

// The trace is saved first and only moved to runs/sent once Sentry has it, so a crash or a bad connection loses nothing.
async function deliver(trace) {
  const file = `${trace.traceId}.json`, from = new URL(file, WAITING);
  fs.mkdirSync(WAITING, { recursive: true }); fs.mkdirSync(SENT, { recursive: true });
  if (!fs.existsSync(from)) fs.writeFileSync(from, JSON.stringify(trace));
  try { await send(trace, process.env.SENTRY_DSN); fs.renameSync(from, new URL(file, SENT)); console.log(`  trace sent to Sentry: ${trace.traceId}`); } catch (e) {
    console.log(`  Sentry did not take the trace (${e.message}). Kept it; run "npm run agent -- resend" later.`); process.exitCode = 1;
  }
}

async function main(args) {
  const known = ['fixed', 'broken', 'rehearse', 'resend'];
  if (!args.length || args.some((x) => !known.includes(x))) { console.log('Say what to run: fixed, broken, rehearse or resend.'); process.exitCode = 1; return; }
  readDsn(process.env.SENTRY_DSN);
  if (args.includes('resend')) {
    const files = fs.existsSync(WAITING) ? fs.readdirSync(WAITING).filter((f) => f.endsWith('.json')) : [];
    if (!files.length) console.log('Nothing is waiting to be sent.');
    for (const f of files) await deliver(JSON.parse(fs.readFileSync(new URL(f, WAITING), 'utf8')));
    return;
  }
  if (args.includes('rehearse')) {
    for (const shop of ['broken', 'fixed']) { console.log(`rehearsal, ${shop} shop (no AI)`); const next = rehearsal(shop); await deliver((await shopOnce(shop, { ask: async () => { await pause(200); return next(); }, gap: 300, environment: 'rehearsal', model: 'no-ai' })).trace); }
    return;
  }
  if (!process.env.GROQ_API_KEY) throw new Error('GROQ_API_KEY is missing. Copy .env.example to .env and fill it in.');
  for (const shop of args) {
    console.log(`${shop} shop, at most ${CAP} AI calls`);
    let left = NaN, first = true;
    const { run, trace } = await shopOnce(shop, { ask: async (m) => {
      const a = await askGroq(m), start = first; first = false;
      if (!Number.isNaN(a.left)) left = a.left;
      return start && a.ok && left < CAP - 1 ? { status: 'short', usage: a.usage, error: 'not enough free AI calls' } : a;
    } });
    if (run.end === 'not enough free AI calls') { console.log(`  Stopped after one call: ${left} free calls left, and a full try can need ${CAP - 1} more. Nothing saved.`); process.exitCode = 1; break; }
    fs.mkdirSync(RUNS, { recursive: true }); fs.writeFileSync(new URL(`${run.id}.json`, RUNS), JSON.stringify(run, null, 1) + '\n');
    console.log(`  ${run.end} | bought ${run.bought || 'nothing'} | ${run.calls} calls | ${run.input + run.output} tokens | free calls left ${left}`);
    await deliver(trace);
    if (/used up|refused/.test(run.end)) break;
  }
  console.log('Now run "npm run runs" to put the new runs on the site.');
}
if (import.meta.main ?? process.argv[1] === new URL(import.meta.url).pathname) main(process.argv.slice(2)).catch((e) => { console.log(e.message); process.exitCode = 1; });
