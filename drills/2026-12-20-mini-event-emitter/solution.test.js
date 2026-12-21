import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MiniEmitter } from './solution.js';

test('calls listeners in order with all arguments', () => {
  const bus = new MiniEmitter();
  const calls = [];
  bus.on('disk', (host, pct) => calls.push(`a:${host}:${pct}`));
  bus.on('disk', (host, pct) => calls.push(`b:${host}:${pct}`));
  assert.equal(bus.emit('disk', 'web-01', 91), true);
  assert.deepEqual(calls, ['a:web-01:91', 'b:web-01:91']);
});

test('emit returns false when nobody is listening', () => {
  const bus = new MiniEmitter();
  assert.equal(bus.emit('nothing'), false);
});

test('once listeners fire a single time, even if they re-emit', () => {
  const bus = new MiniEmitter();
  let count = 0;
  bus.once('ping', () => {
    count++;
    bus.emit('ping');
  });
  bus.emit('ping');
  bus.emit('ping');
  assert.equal(count, 1);
  assert.equal(bus.listenerCount('ping'), 0);
});

test('unsubscribe function and off both remove listeners', () => {
  const bus = new MiniEmitter();
  const seen = [];
  const a = (x) => seen.push(`a${x}`);
  const b = (x) => seen.push(`b${x}`);
  const stopA = bus.on('tick', a);
  bus.on('tick', b);
  bus.emit('tick', 1);
  stopA();
  bus.emit('tick', 2);
  bus.off('tick', b);
  bus.emit('tick', 3);
  assert.deepEqual(seen, ['a1', 'b1', 'b2']);
  assert.equal(bus.listenerCount('tick'), 0);
});

test('removing a listener mid-emit does not skip the others', () => {
  const bus = new MiniEmitter();
  const seen = [];
  let stopB;
  bus.on('e', () => { seen.push('a'); stopB(); });
  stopB = bus.on('e', () => seen.push('b'));
  bus.on('e', () => seen.push('c'));
  bus.emit('e');
  assert.deepEqual(seen, ['a', 'b', 'c']);
  bus.emit('e');
  assert.deepEqual(seen, ['a', 'b', 'c', 'a', 'c']);
});

test('off removes only one registration of a function added twice', () => {
  const bus = new MiniEmitter();
  let n = 0;
  const inc = () => n++;
  bus.on('x', inc);
  bus.on('x', inc);
  bus.off('x', inc);
  bus.emit('x');
  assert.equal(n, 1);
  assert.equal(bus.listenerCount('x'), 1);
});

test("unhandled 'error' events throw; handled ones do not", () => {
  const bus = new MiniEmitter();
  assert.throws(() => bus.emit('error', new Error('backup failed')), /backup failed/);
  assert.throws(() => bus.emit('error', 'oops'), /Unhandled error: oops/);
  let caught;
  bus.on('error', (err) => { caught = err.message; });
  assert.equal(bus.emit('error', new Error('handled')), true);
  assert.equal(caught, 'handled');
});

test('rejects non-function listeners', () => {
  const bus = new MiniEmitter();
  assert.throws(() => bus.on('x', 'not a function'), TypeError);
  assert.equal(bus.off('missing', () => {}), bus);
});
