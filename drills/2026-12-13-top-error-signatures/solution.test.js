import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeMessage, topSignatures } from './solution.js';

test('normalizes numbers, IPs and durations', () => {
  assert.equal(
    normalizeMessage('Timeout after 1500ms connecting to 10.0.4.17:5432 (attempt 3)'),
    'Timeout after <n>ms connecting to <ip>:<n> (attempt <n>)',
  );
});

test('normalizes UUIDs, hex IDs and quoted values', () => {
  assert.equal(
    normalizeMessage('Job 3f2b8c1e-9a7d-4c2e-b1f0-7e6d5c4b3a21 failed on "C:\\temp\\a.txt" at 0x7ffd2a'),
    'Job <uuid> failed on <str> at <hex>',
  );
  assert.equal(normalizeMessage("can't find user 'kdelacruz' (req a3f9c2e1b7)"), "can't find user <str> (req <hex>)");
});

test('leaves words with digits and plain hex-looking words alone', () => {
  assert.equal(normalizeMessage('user42 on host web01 hit a facade'), 'user42 on host web01 hit a facade');
  assert.equal(normalizeMessage('  disk   full\t on /var  '), 'disk full on /var');
});

test('groups messages from the same bug and ranks by count', () => {
  const logs = [
    'Login failed for user "ana" from 192.168.1.20',
    'Disk 91% full on /var',
    'Login failed for user "bo" from 192.168.1.33',
    'Login failed for user "cy" from 10.0.0.8',
    'Disk 97% full on /var',
    'Printer offline',
  ];
  assert.deepEqual(topSignatures(logs, { k: 2 }), [
    { signature: 'Login failed for user <str> from <ip>', count: 3, example: logs[0] },
    { signature: 'Disk <n>% full on /var', count: 2, example: logs[1] },
  ]);
});

test('ties keep first-seen order, blank lines are skipped, k larger than groups is fine', () => {
  const logs = ['B error 1', '', '   ', 'A error 2', 'B error 3', 'A error 4'];
  const result = topSignatures(logs, { k: 10 });
  assert.deepEqual(result.map((g) => [g.signature, g.count]), [
    ['B error <n>', 2],
    ['A error <n>', 2],
  ]);
});

test('accepts any iterable and handles empty input', () => {
  function* lines() {
    yield 'retry 1 of 5';
    yield 'retry 2 of 5';
  }
  assert.deepEqual(topSignatures(lines()), [{ signature: 'retry <n> of <n>', count: 2, example: 'retry 1 of 5' }]);
  assert.deepEqual(topSignatures([]), []);
});

test('rejects bad arguments', () => {
  assert.throws(() => topSignatures(['x'], { k: 0 }), RangeError);
  assert.throws(() => topSignatures(['x'], { k: 1.5 }), RangeError);
  assert.throws(() => topSignatures(null), TypeError);
  assert.throws(() => topSignatures([42]), TypeError);
});
