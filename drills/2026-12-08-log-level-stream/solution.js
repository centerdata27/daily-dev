import { Transform, Readable } from 'node:stream';
import { StringDecoder } from 'node:string_decoder';

/**
 * Create a Transform stream that turns arbitrary byte/string chunks into whole lines.
 *
 * Approach: keep the unfinished tail of the last chunk in a buffer, split on "\n",
 * push every complete line (minus a trailing "\r"), and push the leftover in flush().
 * A StringDecoder makes sure a multi-byte UTF-8 character split across two chunks
 * is not turned into garbage.
 *
 * Time: O(n) over all input. Space: O(longest line) — the whole file is never held in memory.
 * @returns {Transform} readable side emits one string per line (objectMode)
 */
export function createLineSplitter() {
  const decoder = new StringDecoder('utf8');
  let tail = '';

  const emit = (stream, line) => stream.push(line.endsWith('\r') ? line.slice(0, -1) : line);

  return new Transform({
    readableObjectMode: true,
    transform(chunk, _enc, done) {
      tail += typeof chunk === 'string' ? chunk : decoder.write(chunk);
      const parts = tail.split('\n');
      tail = parts.pop();
      for (const line of parts) emit(this, line);
      done();
    },
    flush(done) {
      tail += decoder.end();
      if (tail !== '') emit(this, tail);
      done();
    },
  });
}

const LEVELS = ['ERROR', 'WARN', 'INFO', 'DEBUG'];
const LEVEL_RE = /\b(ERROR|WARN(?:ING)?|INFO|DEBUG)\b/i;

/**
 * Stream a log source and count lines by level.
 *
 * Blank lines are skipped; lines with no recognised level count as "other".
 * "WARNING" is treated as WARN and matching is case-insensitive.
 *
 * Time: O(n). Space: O(1) besides the current line.
 * @param {import('node:stream').Readable | Iterable<string|Buffer> | AsyncIterable<string|Buffer>} source
 * @returns {Promise<{ERROR:number, WARN:number, INFO:number, DEBUG:number, other:number, total:number}>}
 */
export async function countLogLevels(source) {
  const counts = { ERROR: 0, WARN: 0, INFO: 0, DEBUG: 0, other: 0, total: 0 };
  const input = source instanceof Readable ? source : Readable.from(source, { objectMode: true });
  const lines = input.pipe(createLineSplitter());
  input.on('error', (err) => lines.destroy(err));

  for await (const line of lines) {
    if (line.trim() === '') continue;
    counts.total++;
    const match = LEVEL_RE.exec(line);
    const level = match ? match[1].toUpperCase().replace('WARNING', 'WARN') : null;
    if (level && LEVELS.includes(level)) counts[level]++;
    else counts.other++;
  }
  return counts;
}
