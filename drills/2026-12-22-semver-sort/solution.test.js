import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseVersion, compareVersions, sortVersions, latestVersion } from './solution.js';

test('parses all parts, with or without a leading v', () => {
  assert.deepEqual(parseVersion('v1.4.2-beta.3+build.7'), {
    major: 1, minor: 4, patch: 2, pre: ['beta', '3'], build: ['build', '7'],
  });
  assert.deepEqual(parseVersion('0.0.1').pre, []);
});

test('compares numbers numerically, not as strings', () => {
  assert.equal(compareVersions('1.10.0', '1.9.0'), 1);
  assert.equal(compareVersions('2.0.0', '10.0.0'), -1);
  assert.equal(compareVersions('1.2.3', 'v1.2.3'), 0);
});

test('pre-release is lower than its release, and build metadata is ignored', () => {
  assert.equal(compareVersions('2.0.0-rc.1', '2.0.0'), -1);
  assert.equal(compareVersions('2.0.0', '2.0.0-rc.1'), 1);
  assert.equal(compareVersions('1.0.0+linux', '1.0.0+windows'), 0);
});

test('orders pre-release identifiers by the semver rules', () => {
  const ladder = ['1.0.0-alpha', '1.0.0-alpha.1', '1.0.0-alpha.beta', '1.0.0-beta',
    '1.0.0-beta.2', '1.0.0-beta.11', '1.0.0-rc.1', '1.0.0'];
  const shuffled = [ladder[5], ladder[7], ladder[0], ladder[3], ladder[6], ladder[2], ladder[4], ladder[1]];
  assert.deepEqual(sortVersions(shuffled), ladder);
});

test('sorts descending without changing the input array', () => {
  const input = ['1.2.0', '1.10.0', '1.9.3'];
  assert.deepEqual(sortVersions(input, { descending: true }), ['1.10.0', '1.9.3', '1.2.0']);
  assert.deepEqual(input, ['1.2.0', '1.10.0', '1.9.3']);
  assert.deepEqual(sortVersions([]), []);
});

test('latestVersion skips pre-releases unless asked', () => {
  const tags = ['v3.1.0', 'v3.2.0-rc.2', 'v3.1.4', 'v2.9.9'];
  assert.equal(latestVersion(tags), 'v3.1.4');
  assert.equal(latestVersion(tags, { includePrerelease: true }), 'v3.2.0-rc.2');
  assert.equal(latestVersion(['1.0.0-beta']), null);
  assert.equal(latestVersion([]), null);
});

test('rejects malformed versions', () => {
  for (const bad of ['1.2', '1.2.3.4', '01.2.3', '1.2.3-01', '1.2.3-', 'latest', '', null, 123]) {
    assert.throws(() => parseVersion(bad), TypeError, `expected ${bad} to throw`);
  }
});
