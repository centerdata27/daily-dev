import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createReadStream } from 'node:fs';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import { createLineSplitter, countLogLevels } from './solution.js';

async function collectLines(chunks) {
  const out = [];
  for await (const line of Readable.from(chunks, { objectMode: true }).pipe(createLineSplitter())) out.push(line);
  return out;
}

test('rejoins a line that is split across chunks', async () => {
  assert.deepEqual(await collectLines(['first li', 'ne\nsec', 'ond\n']), ['first line', 'second']);
});

test('strips CRLF and keeps a final line with no newline', async () => {
  assert.deepEqual(await collectLines(['a\r\nb\r\n', 'c']), ['a', 'b', 'c']);
});

test('a multi-byte character split between Buffers is decoded correctly', async () => {
  const bytes = Buffer.from('café ok\nnext\n', 'utf8');
  const cut = bytes.indexOf(0xa9); // second byte of "é"
  assert.deepEqual(await collectLines([bytes.subarray(0, cut), bytes.subarray(cut)]), ['café ok', 'next']);
});

test('empty input produces no lines and zero counts', async () => {
  assert.deepEqual(await collectLines([]), []);
  assert.deepEqual(await countLogLevels([]), { ERROR: 0, WARN: 0, INFO: 0, DEBUG: 0, other: 0, total: 0 });
});

test('counts levels, treats WARNING as WARN, skips blank lines', async () => {
  const log = [
    '2026-12-08T09:00:01Z INFO  vpn: tunnel up\n',
    '2026-12-08T09:00:05Z warning disk /var at 91%\n\n',
    '2026-12-08T09:01:00Z ERROR dhcp: pool exhausted\n',
    '2026-12-08T09:01:02Z [debug] retrying lease\n',
    'stack trace continues here\n',
    '2026-12-08T09:02:00Z ERROR dhcp: pool exhausted',
  ];
  assert.deepEqual(await countLogLevels(log), { ERROR: 2, WARN: 1, INFO: 1, DEBUG: 1, other: 1, total: 6 });
});

test('does not count a level word inside another word', async () => {
  const counts = await countLogLevels(['INFORMATION only\nERRORS=0\n']);
  assert.equal(counts.INFO, 0);
  assert.equal(counts.ERROR, 0);
  assert.equal(counts.other, 2);
});

test('works on a real file read with fs.createReadStream and tiny chunks', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'loglevels-'));
  const file = join(dir, 'app.log');
  try {
    await writeFile(file, 'INFO start\r\nWARN slow\r\nERROR boom\r\nINFO stop\r\n');
    const counts = await countLogLevels(createReadStream(file, { highWaterMark: 4 }));
    assert.deepEqual(counts, { ERROR: 1, WARN: 1, INFO: 2, DEBUG: 0, other: 0, total: 4 });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('rejects when the source stream errors', async () => {
  await assert.rejects(countLogLevels(createReadStream('/definitely/not/here.log')), { code: 'ENOENT' });
});
