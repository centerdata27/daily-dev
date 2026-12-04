/**
 * Bracket checker: find the first unbalanced (), [] or {} in a piece of text,
 * the way a config linter points at a broken JSON or script file.
 *
 * Walk the text once, keeping a stack of open brackets (with their line/column).
 * A closer must match the top of the stack; anything else is an error. Brackets
 * inside "double" or 'single' quoted strings are ignored, and a backslash escapes
 * the next character inside a string. Anything still on the stack at the end is
 * an unclosed bracket, and the innermost one is reported.
 *
 * Time: O(n) — one pass. Space: O(d) where d is the deepest nesting level.
 */

const PAIRS = { ')': '(', ']': '[', '}': '{' };
const OPENERS = new Set(Object.values(PAIRS));

/**
 * @param {string} text
 * @returns {{ ok: true } | { ok: false, reason: 'unexpected' | 'mismatch' | 'unclosed' | 'unterminated-string', char: string, line: number, column: number, expected?: string }}
 */
export function checkBrackets(text) {
  if (typeof text !== 'string') throw new TypeError('text must be a string');

  const stack = [];
  let line = 1;
  let column = 0;
  let quote = null; // the quote char we're inside, or null
  let quoteStart = null;
  let escaped = false;

  for (const char of text) {
    if (char === '\n') {
      line += 1;
      column = 0;
      escaped = false;
      continue;
    }
    column += 1;

    if (quote) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === quote) quote = null;
      continue;
    }

    if (char === '"' || char === "'") {
      quote = char;
      quoteStart = { char, line, column };
    } else if (OPENERS.has(char)) {
      stack.push({ char, line, column });
    } else if (char in PAIRS) {
      const top = stack.pop();
      if (!top) return { ok: false, reason: 'unexpected', char, line, column };
      if (top.char !== PAIRS[char]) {
        const expected = Object.keys(PAIRS).find((c) => PAIRS[c] === top.char);
        return { ok: false, reason: 'mismatch', char, line, column, expected };
      }
    }
  }

  if (quote) return { ok: false, reason: 'unterminated-string', ...quoteStart };
  if (stack.length) return { ok: false, reason: 'unclosed', ...stack.at(-1) };
  return { ok: true };
}
