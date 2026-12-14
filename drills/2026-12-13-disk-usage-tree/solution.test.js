import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildTree, largestDirs } from './solution.js';

const files = [
  { path: '/var/log/syslog', size: 400 },
  { path: '/var/log/auth.log', size: 100 },
  { path: '/var/cache/apt/pkg.bin', size: 300 },
  { path: '/home/kevin/notes.txt', size: 50 },
  { path: '/home/kevin/backup.tar', size: 750 },
  { path: '/etc/hosts', size: 1 },
];

test('rolls file sizes up into every parent directory', () => {
  const root = buildTree(files);
  assert.equal(root.path, '/');
  assert.equal(root.size, 1601);
  const varDir = root.children.get('var');
  assert.equal(varDir.size, 800);
  assert.equal(varDir.children.get('log').size, 500);
  assert.equal(varDir.children.get('log').children.get('syslog').size, 400);
  assert.equal(root.children.get('home').children.get('kevin').path, '/home/kevin');
});

test('largestDirs returns the top k directories, biggest first, root excluded', () => {
  assert.deepEqual(largestDirs(files, { k: 4 }), [
    { path: '/home', size: 800 },
    { path: '/home/kevin', size: 800 },
    { path: '/var', size: 800 },
    { path: '/var/log', size: 500 },
  ]);
  assert.equal(largestDirs(files).length, 3); // default k = 3
});

test('equal sizes are ordered by path, and k larger than the list is fine', () => {
  const result = largestDirs(
    [
      { path: '/b/x', size: 10 },
      { path: '/a/y', size: 10 },
    ],
    { k: 10 },
  );
  assert.deepEqual(result, [
    { path: '/a', size: 10 },
    { path: '/b', size: 10 },
  ]);
});

test('collapses repeated slashes and accepts any iterable (e.g. a generator)', () => {
  function* gen() {
    yield { path: '//srv//data/a.db', size: 5 };
    yield { path: '/srv/data/b.db', size: 7 };
  }
  assert.deepEqual(largestDirs(gen(), { k: 2 }), [
    { path: '/srv', size: 12 },
    { path: '/srv/data', size: 12 },
  ]);
});

test('empty input gives an empty root and no directories; zero-byte files count', () => {
  assert.equal(buildTree([]).size, 0);
  assert.deepEqual(largestDirs([]), []);
  assert.deepEqual(largestDirs([{ path: '/tmp/empty.lock', size: 0 }]), [{ path: '/tmp', size: 0 }]);
});

test('rejects duplicate paths and file/directory conflicts', () => {
  assert.throws(() => buildTree([{ path: '/a/b', size: 1 }, { path: '/a/b', size: 2 }]), /duplicate/);
  assert.throws(() => buildTree([{ path: '/a', size: 1 }, { path: '/a/b', size: 2 }]), /is a file/);
  assert.throws(() => buildTree([{ path: '/a/b', size: 1 }, { path: '/a', size: 2 }]), /conflicting/);
});

test('rejects bad input', () => {
  assert.throws(() => buildTree(null), TypeError);
  assert.throws(() => buildTree(42), TypeError);
  assert.throws(() => buildTree([{ path: 'relative/file', size: 1 }]), TypeError);
  assert.throws(() => buildTree([{ path: '/', size: 1 }]), TypeError);
  assert.throws(() => buildTree([null]), TypeError);
  assert.throws(() => buildTree([{ path: '/a', size: -1 }]), RangeError);
  assert.throws(() => buildTree([{ path: '/a', size: NaN }]), RangeError);
  assert.throws(() => largestDirs(files, { k: 0 }), RangeError);
  assert.throws(() => largestDirs(files, { k: 1.5 }), RangeError);
});
