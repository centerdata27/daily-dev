// Ordered so the most specific patterns win: quoted text first (so values inside quotes
// collapse together), then UUIDs, IPv4 addresses, long hex IDs, and finally plain numbers.
const RULES = [
  [/"[^"]*"|(?<!\w)'[^']*'/g, '<str>'],
  [/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, '<uuid>'],
  [/\b\d{1,3}(?:\.\d{1,3}){3}\b/g, '<ip>'],
  [/\b0x[0-9a-f]+\b|\b(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{8,}\b/gi, '<hex>'],
  [/\b\d+(?:\.\d+)?/g, '<n>'],
];

/**
 * Replace the parts of a log message that change every time (IDs, IPs, numbers, quoted
 * values) with placeholders, so messages caused by the same bug share one "signature".
 * Numbers are only replaced when they start a word: `1500ms` -> `<n>ms`, but `user42` stays.
 * Time O(m) per message of length m.
 * @param {string} message
 * @returns {string}
 */
export function normalizeMessage(message) {
  if (typeof message !== 'string') throw new TypeError('message must be a string');
  let out = message;
  for (const [pattern, placeholder] of RULES) out = out.replace(pattern, placeholder);
  return out.replace(/\s+/g, ' ').trim();
}

/**
 * Group log messages by signature and return the k most common.
 * Approach: one pass with a Map (signature -> { count, example }), then sort the distinct
 * signatures by count desc. Ties keep first-seen order because Map preserves insertion
 * order and Array#sort is stable. Blank lines are skipped.
 * Time O(n·m + d log d) for n messages of length m with d distinct signatures; space O(d).
 * @param {Iterable<string>} messages
 * @param {{ k?: number }} [options]
 * @returns {{ signature: string, count: number, example: string }[]}
 */
export function topSignatures(messages, { k = 5 } = {}) {
  if (!Number.isInteger(k) || k < 1) throw new RangeError('k must be a positive integer');
  if (messages == null || typeof messages[Symbol.iterator] !== 'function') {
    throw new TypeError('messages must be iterable');
  }

  const groups = new Map();
  for (const message of messages) {
    const signature = normalizeMessage(message);
    if (signature === '') continue;
    const group = groups.get(signature);
    if (group) group.count += 1;
    else groups.set(signature, { signature, count: 1, example: message.trim() });
  }

  return [...groups.values()].sort((a, b) => b.count - a.count).slice(0, k);
}
