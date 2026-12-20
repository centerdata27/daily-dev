import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compressPorts, expandPorts } from './solution.js';

test('joins consecutive ports and keeps single ports on their own', () => {
  assert.equal(compressPorts([22, 80, 81, 82, 443]), '22,80-82,443');
  assert.equal(compressPorts([80, 81]), '80-81');
});

test('sorts by number, not as text, and ignores duplicates', () => {
  assert.equal(compressPorts([1000, 9, 10, 100, 9, 11]), '9-11,100,1000');
});

test('handles empty and single-port lists', () => {
  assert.equal(compressPorts([]), '');
  assert.equal(compressPorts([22]), '22');
  assert.deepEqual(expandPorts(''), []);
  assert.deepEqual(expandPorts('22'), [22]);
});

test('does not change the input array', () => {
  const ports = [443, 80, 80];
  compressPorts(ports);
  assert.deepEqual(ports, [443, 80, 80]);
});

test('expands ranges, allowing spaces and overlaps', () => {
  assert.deepEqual(expandPorts('443, 80 - 82'), [80, 81, 82, 443]);
  assert.deepEqual(expandPorts('80-83,82-85,84'), [80, 81, 82, 83, 84, 85]);
});

test('compressing an expanded spec gives its tidiest form', () => {
  assert.equal(compressPorts(expandPorts('83,80-82,443,81')), '80-83,443');
  assert.equal(compressPorts(expandPorts('1-65535')), '1-65535');
});

test('rejects ports that do not exist', () => {
  for (const bad of [0, -1, 65536, 80.5, NaN, '80']) {
    assert.throws(() => compressPorts([22, bad]), RangeError);
  }
  assert.throws(() => expandPorts('0-10'), RangeError);
  assert.throws(() => expandPorts('65000-70000'), RangeError);
});

test('rejects malformed items and backwards ranges', () => {
  for (const bad of ['80,,443', '80,', 'http', '80-', '-80', '1-2-3', '8e1']) {
    assert.throws(() => expandPorts(bad), TypeError, bad);
  }
  assert.throws(() => expandPorts('90-80'), RangeError);
});
