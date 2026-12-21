import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { debounce } from './solution.js';

// Fake timers so the tests are instant and deterministic.
function withClock(t) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  return (ms) => t.mock.timers.tick(ms);
}

test('runs once after calls stop, with the latest arguments', (t) => {
  const tick = withClock(t);
  const fn = mock.fn();
  const save = debounce(fn, 100);

  save('a');
  tick(50);
  save('b');
  tick(50);
  save('c');
  assert.equal(fn.mock.callCount(), 0);
  tick(99);
  assert.equal(fn.mock.callCount(), 0);
  tick(1);
  assert.equal(fn.mock.callCount(), 1);
  assert.deepEqual(fn.mock.calls[0].arguments, ['c']);
});

test('separate bursts each produce one call', (t) => {
  const tick = withClock(t);
  const fn = mock.fn();
  const d = debounce(fn, 100);

  d(1);
  tick(100);
  d(2);
  d(3);
  tick(100);
  assert.deepEqual(fn.mock.calls.map((c) => c.arguments[0]), [1, 3]);
});

test('leading: true runs immediately, and trailing only if more calls came in', (t) => {
  const tick = withClock(t);
  const fn = mock.fn((x) => x * 2);
  const d = debounce(fn, 100, { leading: true });

  assert.equal(d(1), 2); // ran right away
  tick(100);
  assert.equal(fn.mock.callCount(), 1); // single call: no duplicate trailing run

  d(5);
  d(6);
  d(7);
  tick(100);
  assert.deepEqual(fn.mock.calls.map((c) => c.arguments[0]), [1, 5, 7]);
});

test('leading only (trailing: false) ignores the rest of the burst', (t) => {
  const tick = withClock(t);
  const fn = mock.fn();
  const d = debounce(fn, 100, { leading: true, trailing: false });

  d('x');
  d('y');
  tick(100);
  assert.deepEqual(fn.mock.calls.map((c) => c.arguments[0]), ['x']);
});

test('cancel drops the pending call; flush runs it now', (t) => {
  const tick = withClock(t);
  const fn = mock.fn((v) => `saved:${v}`);
  const d = debounce(fn, 100);

  d('draft');
  assert.equal(d.pending(), true);
  d.cancel();
  assert.equal(d.pending(), false);
  tick(200);
  assert.equal(fn.mock.callCount(), 0);

  d('final');
  assert.equal(d.flush(), 'saved:final');
  tick(200);
  assert.equal(fn.mock.callCount(), 1); // flush did not leave a second call behind
  assert.equal(d.flush(), 'saved:final'); // nothing pending: returns last result
});

test('keeps `this` from the latest call', (t) => {
  const tick = withClock(t);
  const seen = [];
  const obj = { name: 'svc', ping: debounce(function () { seen.push(this.name); }, 10) };
  obj.ping();
  tick(10);
  assert.deepEqual(seen, ['svc']);
});

test('rejects bad input', () => {
  assert.throws(() => debounce('nope', 10), TypeError);
  assert.throws(() => debounce(() => {}, -1), RangeError);
  assert.throws(() => debounce(() => {}, NaN), RangeError);
});
