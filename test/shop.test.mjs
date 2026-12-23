import test from 'node:test';
import assert from 'node:assert/strict';
import { items, press, act, fresh, fault, isRight, AI_KEYS } from '../site/shop.js';

const go = (shop, keys) => { const s = fresh(); const heard = keys.map(([k, q]) => act(shop, s, k, q)); return { s, heard }; };
let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const pick = (a) => a[Math.floor(rnd() * a.length)];

test('the right mug can be bought in the fixed shop by listening', () => {
  const { s, heard } = go('fixed', [['find', 'blue'], ['enter'], ['find', 'large'], ['enter'], ['find', 'add to basket'], ['enter'], ['find', 'go to basket'], ['enter'], ['find', 'place order'], ['enter']]);
  assert.ok(isRight(s)); assert.ok(heard.every((h, i) => fault(h, heard[i - 1]) === ''), 'no step is unclear');
});
test('the broken shop can be finished, but never says a color', () => {
  const { s } = go('broken', [['tab'], ['tab'], ['tab'], ['tab'], ['tab'], ['enter'], ['tab'], ['tab'], ['enter'], ['tab'], ['tab'], ['enter'], ['tab'], ['enter'], ['tab'], ['tab'], ['tab'], ['tab'], ['enter']]);
  assert.ok(isRight(s), 'lucky guesses do get the right mug, so we never say impossible');
});
test('100,000 random keys in each shop never crash it or lose the place', () => {
  for (const shop of ['broken', 'fixed']) {
    let s = fresh();
    for (let i = 0; i < 100000; i++) {
      const out = press(shop, s, pick(['next', 'prev', 'tab', 'stab', 'h', 'enter', 'next', 'tab', 'enter'])), n = items(shop, s).length;
      assert.equal(typeof out, 'string'); assert.ok(s.at >= -1 && s.at < n);
      if (shop === 'broken') assert.doesNotMatch(out, /blue|red|white/i);
      else { assert.notEqual(out, ''); assert.doesNotMatch(out, /undefined|null|^(button|link|image|radio button)/); }
      if (s.done) { assert.ok(s.basket); s = fresh(); }
    }
  }
});
test('both shops have the same parts and do the same things', () => {
  const b = fresh(), f = fresh();
  for (let i = 0; i < 20000; i++) {
    b.at = f.at = Math.floor(rnd() * items('broken', b).length); press('broken', b, 'enter'); press('fixed', f, 'enter');
    assert.deepEqual(items('broken', b).map((x) => x.id), items('fixed', f).map((x) => x.id)); assert.deepEqual([b.color, b.size, b.done], [f.color, f.size, f.done]);
    if (b.done) { Object.assign(b, fresh()); Object.assign(f, fresh()); }
  }
});
test('odd input from the AI is answered, not crashed on', () => {
  for (const shop of ['broken', 'fixed']) for (const k of [...AI_KEYS, undefined, null, 'constructor', '__proto__', 'toString', 7, {}]) for (const q of [undefined, null, '', '   ', '.*', '(', 'x'.repeat(9999), 7, {}]) assert.equal(typeof act(shop, fresh(), k, q), 'string');
});
test('faults are blamed on the shop only when it is the shop', () => {
  assert.equal(fault('button'), 'No name'); assert.equal(fault('Add to basket, button'), ''); assert.equal(fault('Large, radio button, selected, 2 of 2'), '');
  assert.equal(fault('radio button, selected, 1 of 3'), 'No name'); assert.equal(fault('"blue" not found on this page'), 'Not found');
  assert.equal(fault('(silence)', 'button'), 'Silence'); assert.equal(fault('(silence)', 'button (match 1 of 3)'), 'Silence'); assert.equal(fault('(silence)', 'Stoneware mug (match 1 of 1)'), '', 'pressing plain text is not counted');
});
test('only a placed order for a large blue mug counts as right', () => {
  for (const color of ['blue', 'red', 'white']) for (const size of ['small', 'large']) assert.equal(isRight({ done: { color, size } }), color === 'blue' && size === 'large');
  assert.equal(isRight(fresh()), false); assert.equal(isRight({ ...fresh(), basket: { color: 'blue', size: 'large' } }), false);
});
