import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkBrackets } from './solution.js';

test('balanced nested brackets pass', () => {
  assert.deepEqual(checkBrackets('{ "a": [1, (2 + 3)], "b": {} }'), { ok: true });
});

test('empty string is balanced', () => {
  assert.deepEqual(checkBrackets(''), { ok: true });
});

test('wrong closer reports position and what was expected', () => {
  assert.deepEqual(checkBrackets('[1, 2}'), {
    ok: false, reason: 'mismatch', char: '}', line: 1, column: 6, expected: ']',
  });
});

test('closer with nothing open is unexpected', () => {
  assert.deepEqual(checkBrackets('a)b'), {
    ok: false, reason: 'unexpected', char: ')', line: 1, column: 2,
  });
});

test('unclosed bracket reports the innermost opener, across lines', () => {
  const text = '{\n  "servers": [\n    "web01"\n}';
  // the "}" on line 4 closes against "[" opened on line 2 -> mismatch
  assert.equal(checkBrackets(text).reason, 'mismatch');
  assert.equal(checkBrackets(text).line, 4);

  assert.deepEqual(checkBrackets('{\n  "x": (1\n'), {
    ok: false, reason: 'unclosed', char: '(', line: 2, column: 8,
  });
});

test('brackets inside strings are ignored, including escaped quotes', () => {
  assert.deepEqual(checkBrackets('{"msg": "oops :) [not code"}'), { ok: true });
  assert.deepEqual(checkBrackets("['it\\'s (fine']"), { ok: true });
});

test('unterminated string is reported where it starts', () => {
  assert.deepEqual(checkBrackets('{ "name: 1 }'), {
    ok: false, reason: 'unterminated-string', char: '"', line: 1, column: 3,
  });
});

test('rejects non-string input', () => {
  assert.throws(() => checkBrackets(null), TypeError);
});
