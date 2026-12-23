import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { server } from '../../scripts/serve.mjs';
import { tester } from '../../site/tester.js';

test('the site', async (t) => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r)); t.after(() => server.close());
  const port = server.address().port, base = `http://127.0.0.1:${port}`;
  const html = await (await fetch(base + '/')).text();
  await t.test('every file the page asks for is there', async () => {
    const todo = [...html.matchAll(/(?:href|src)="([\w.-]+\.(?:css|js|svg))"/g)].map((m) => m[1]), seen = new Set(); assert.ok(todo.length >= 3);
    while (todo.length) { const f = todo.pop(); if (seen.has(f)) continue; seen.add(f); const r = await fetch(`${base}/${f}`); assert.equal(r.status, 200, f); if (f.endsWith('.js')) for (const m of (await r.text()).matchAll(/from\s*'\.\/([\w.-]+)'/g)) todo.push(m[1]); }
    assert.deepEqual([...seen].sort(), ['app.js', 'icon.svg', 'runs.js', 'shop.js', 'style.css', 'tester.js']);
  });
  await t.test('safety rules are on, and the page runs no inline script', async () => {
    const r = await fetch(base + '/'); assert.match(r.headers.get('content-security-policy'), /script-src 'self';/); assert.doesNotMatch(html, /<script(?![^>]*src=)|\son\w+=/i);
  });
  await t.test('nothing outside the site folder can be read', async () => {
    const raw = (path) => new Promise((ok) => http.get({ port, path, host: '127.0.0.1' }, (r) => { r.resume(); ok(r.statusCode); }));
    for (const p of ['/../package.json', '/..%2fpackage.json', '/%2e%2e/%2e%2e/.env', '/.env', '/%00', '/%', '/nope']) assert.equal(await raw(p), 404, p);
  });
});
test('the bookmark button sends nothing anywhere and needs nothing from our site', () => {
  const code = tester.toString(); assert.match(code, /^function tester\(w, code\)/);
  assert.doesNotMatch(code, /fetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|new Image|import\(|innerHTML|outerHTML|insertAdjacentHTML|\beval\(|new Function|localStorage|cookie/);
  assert.ok(encodeURIComponent(`(${code})(window)`).length < 60000);
});
