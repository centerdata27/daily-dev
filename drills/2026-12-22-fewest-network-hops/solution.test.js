import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fewestHops } from './solution.js';

const office = [
  ['laptop', 'switch-1'],
  ['switch-1', 'core'],
  ['core', 'firewall'],
  ['firewall', 'isp'],
  ['switch-1', 'switch-2'],
  ['switch-2', 'backup-router'],
  ['backup-router', 'isp'],
];

test('finds the shortest route and its hop count', () => {
  assert.deepEqual(fewestHops(office, 'laptop', 'isp'), {
    hops: 4,
    path: ['laptop', 'switch-1', 'core', 'firewall', 'isp'],
  });
});

test('links work in both directions', () => {
  assert.deepEqual(fewestHops(office, 'isp', 'laptop').path, [
    'isp', 'firewall', 'core', 'switch-1', 'laptop',
  ]);
});

test('reroutes around a link that is down (listed in either direction)', () => {
  const result = fewestHops(office, 'laptop', 'isp', { down: [['firewall', 'core']] });
  assert.deepEqual(result.path, ['laptop', 'switch-1', 'switch-2', 'backup-router', 'isp']);
});

test('returns null when the target is cut off or unknown', () => {
  const down = [['core', 'firewall'], ['backup-router', 'isp']];
  assert.equal(fewestHops(office, 'laptop', 'isp', { down }), null);
  assert.equal(fewestHops(office, 'laptop', 'printer'), null);
  assert.equal(fewestHops([], 'a', 'b'), null);
});

test('same start and end is zero hops, even for an unlisted device', () => {
  assert.deepEqual(fewestHops(office, 'core', 'core'), { hops: 0, path: ['core'] });
  assert.deepEqual(fewestHops([], 'nas', 'nas'), { hops: 0, path: ['nas'] });
});

test('handles cycles, duplicate links and self-loops without looping forever', () => {
  const messy = [['a', 'b'], ['b', 'a'], ['b', 'c'], ['c', 'a'], ['c', 'c'], ['c', 'd']];
  assert.deepEqual(fewestHops(messy, 'a', 'd'), { hops: 2, path: ['a', 'c', 'd'] });
});

test('rejects malformed input', () => {
  assert.throws(() => fewestHops(null, 'a', 'b'), TypeError);
  assert.throws(() => fewestHops([['a']], 'a', 'b'), /bad link/);
});
