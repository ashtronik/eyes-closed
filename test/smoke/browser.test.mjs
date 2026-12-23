// Opens the site checker in a real Chrome with nothing installed. Skipped when no Chrome is found (set CHROME to its path).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { server } from '../../scripts/serve.mjs';
import { tester } from '../../site/tester.js';

const find = () => {
  const cache = path.join(os.homedir(), 'Library/Caches/ms-playwright'), spare = fs.existsSync(cache) ? fs.readdirSync(cache).filter((x) => /^chromium-/.test(x)).sort().reverse().flatMap((v) => fs.readdirSync(path.join(cache, v)).filter((x) => /^chrome-mac/.test(x)).flatMap((m) => fs.readdirSync(path.join(cache, v, m)).filter((x) => x.endsWith('.app')).map((a) => path.join(cache, v, m, a, 'Contents/MacOS', a.replace('.app', ''))))) : [];
  return [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium', ...spare].find((x) => x && fs.existsSync(x));
};
const CHROME = find(), H = '<!doctype html><html lang="en"><body><h1>Shop</h1>';
// [page, the faults we expect]
const PAGE = `${H}<style>.up::before{content:"^"}.icon::before{content:"\\e900"}.gone{display:none}</style>
<a href="#a" id="styled"><span class="up"><span class="gone">x</span></span></a><button id="icon"><i class="icon"></i></button><button id="glyph">\uE900</button>
<div role="combobox" tabindex="0" id="combo">United States</div><div role="combobox" tabindex="0" aria-label="Country" id="named">United States</div>
<svg width="20" height="20"><a href="#b" id="svg"><rect width="9" height="9"/></a></svg><button aria-label="Close" id="ok"><i class="icon"></i></button>
<label>Email <input id="labelled"></label><input id="bare"><img src="data:," id="noalt"><img src="data:," alt="" id="decor"><button style="display:none" id="hidden"></button>
<form><input name="getAttribute" aria-label="x"><input name="closest" aria-label="x"><input name="parentElement" aria-label="x"><button id="inform"></button></form>`;
const WANT = ['bare', 'combo', 'glyph', 'icon', 'inform', 'noalt', 'svg'];

test('the checker in a real browser', { skip: CHROME ? false : 'no Chrome found', timeout: 50000 }, async (t) => {
  const strict = http.createServer((q, r) => { r.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; img-src data:; require-trusted-types-for 'script'; trusted-types 'none'" }); r.end(PAGE); });
  await Promise.all([server, strict].map((s) => new Promise((r) => s.listen(0, '127.0.0.1', r))));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'eyes-')), chrome = spawn(CHROME, ['--headless=new', '--mute-audio', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--use-mock-keychain', '--no-sandbox', 'about:blank'], { stdio: 'ignore' });
  let ws;
  t.after(() => { ws?.close(); chrome.kill(); server.close(); strict.close(); server.closeAllConnections(); strict.closeAllConnections(); });
  const nap = (ms) => new Promise((r) => setTimeout(r, ms)), port = await (async () => { for (let i = 0; i < 80; i++) { try { return fs.readFileSync(path.join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch { await nap(200); } } throw new Error('Chrome did not start'); })();
  let page; for (let i = 0; i < 40 && !page; i++) { page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); if (!page) await nap(200); }
  ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
  let id = 0; const waiting = new Map(); ws.onmessage = (m) => { const j = JSON.parse(m.data); waiting.get(j.id)?.(j); };
  const cdp = (method, params = {}) => new Promise((r) => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  await cdp('Page.enable'); await cdp('Page.addScriptToEvaluateOnNewDocument', { source: 'window.speechSynthesis&&(speechSynthesis.speak=()=>{})' }); // tests never talk out loud
  const run = async (expression) => { const r = (await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result; assert.ok(!r.exceptionDetails, r.exceptionDetails?.exception?.description); return r.result.value; };
  const open = async (url) => { await cdp('Page.navigate', { url }); for (let i = 0; i < 60; i++) { if (await run(`location.href.startsWith(${JSON.stringify(url)})&&document.readyState==='complete'`)) return; await nap(100); } throw new Error('page did not load'); };

  await t.test('the bookmark opens on a page with the strictest rules and finds only the real faults', async () => {
    await open(`http://127.0.0.1:${strict.address().port}/`);
    await cdp('Page.navigate', { url: 'javascript:' + encodeURIComponent(`(${tester.toString().replace('w.__eyesClosed = close;', 'w.__scan = scan; w.__eyesClosed = close;')})(window)`) }); await nap(500);
    assert.equal(await run("document.querySelector('eyes-closed').shadowRoot.querySelector('h2').textContent"), 'Your page is hidden. Can you still use it?');
    assert.deepEqual((await run('__scan().faults.map(f=>f.e?.id||f.kind)')).sort(), WANT);
    await run("[...document.querySelector('eyes-closed').shadowRoot.querySelectorAll('button')].find(b=>b.textContent==='Close').click()");
    assert.equal(await run("document.querySelector('eyes-closed')===null&&!window.__eyesClosed"), true, 'closing leaves nothing behind');
  });
  await t.test('a pop-up window on the page does not cover the test or trap anyone', async () => {
    await open(`http://127.0.0.1:${strict.address().port}/`);
    await run("(()=>{const D=document,x=D.createElement('dialog'),b=D.createElement('button'),c=D.createElement('button');x.style.transform='scale(.5)';b.id='opens';b.textContent='Pick a size';c.id='shuts';c.textContent='Done';x.append(c);b.onclick=()=>x.showModal();c.onclick=()=>x.close();D.body.replaceChildren(D.querySelector('h1'),b,x)})()");
    await cdp('Page.navigate', { url: 'javascript:' + encodeURIComponent(`(${tester})(window)`) }); await nap(400);
    const key = async (k) => { for (const type of ['keyDown', 'keyUp']) await cdp('Input.dispatchKeyEvent', { type, key: k, code: k, windowsVirtualKeyCode: { Enter: 13, ArrowDown: 40 }[k], ...(k === 'Enter' && type === 'keyDown' ? { text: '\r' } : {}) }); await nap(60); };
    const state = () => run("(()=>{const e=document.querySelector('eyes-closed'),r=e.getBoundingClientRect(),q=(x,y)=>document.elementFromPoint(x,y)===e;return [e.parentNode.tagName,q(5,5)&&q(innerWidth-5,innerHeight-5)&&r.width===innerWidth,e.shadowRoot.querySelector('.cap')?.textContent]})()");
    await key('Enter'); await key('ArrowDown'); await key('ArrowDown'); assert.deepEqual(await state(), ['HTML', true, 'Pick a size, button']);
    await key('Enter'); await nap(900); assert.deepEqual(await state(), ['DIALOG', true, 'Done, button']);
    await key('ArrowDown'); assert.equal((await state())[2], 'Nothing more after this', 'only the pop-up can be heard');
    await key('Enter'); await nap(900); assert.deepEqual((await state()).slice(0, 2), ['HTML', true]);
  });
  await t.test('hostile code in the paste box is shown as text and never runs', async () => {
    await open(`http://127.0.0.1:${server.address().port}/`);
    const bad = ['<script>top.pwned=1</script><button></button>', '<img src=x onerror="top.pwned=1">', '<button class="&quot;><img src=x onerror=top.pwned=1>"></button>', '<img alt="<img src=x onerror=top.pwned=1>.jpg">', '<svg onload="top.pwned=1"><a href="javascript:top.pwned=1"></a></svg>', '<iframe srcdoc="<script>top.pwned=1</script>"></iframe><button></button>', '<form><input name=getAttribute><input name=closest><input name=matches><input name=tagName><input name=parentElement></form><button></button>', '<div>'.repeat(20000) + '<button></button>', '<button class=a></button>'.repeat(20000), '<a href="https://x.y/?token=SECRET1#SECRET2"></a><input value="SECRET3">'];
    const out = await run(`(async()=>{location.hash='#test';const o=[];for(const c of ${JSON.stringify(bad)}){document.querySelector('#src').value='<body><h1>T</h1>'+c;const t=performance.now();document.querySelector('#chk').click();await new Promise(r=>setTimeout(r,60));const e=document.querySelector('#out');o.push([e.querySelector('h2')?.textContent||e.textContent,Math.round(performance.now()-t),e.querySelectorAll('img,script,iframe,svg,a').length,/SECRET/.test(e.textContent)])}return [o,window.pwned??0]})()`);
    assert.equal(out[1], 0); assert.equal(out[0].length, bad.length);
    for (const [i, [text, ms, tags, leaked]] of out[0].entries()) { assert.match(text, /to fix$|No faults/, bad[i].slice(0, 60)); assert.ok(ms < 5000, `${ms} ms`); assert.equal(tags, 0); assert.equal(leaked, false); }
  });
});
