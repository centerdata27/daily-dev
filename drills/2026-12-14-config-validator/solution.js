const typeOf = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v);

/**
 * Check a parsed JSON value (for example a config file) against a small schema and return
 * EVERY problem found, not just the first, as `{ path, message }` objects. An empty array
 * means the value is valid.
 *
 * Supported schema keys:
 *   type: 'object' | 'array' | 'string' | 'number' | 'boolean'
 *   object: properties, required, additional (false = reject unknown keys)
 *   array:  items, minItems, maxItems
 *   string: minLength, enum, pattern (RegExp)
 *   number: min, max, integer
 *
 * Approach: recursive descent that walks the schema and the value side by side, carrying a
 * path like `servers[1].port`. A type mismatch stops descent into that branch (its children
 * can't be checked meaningfully) but siblings keep going, so you see all errors at once.
 * Time O(n) for n nodes in the value; space O(d) recursion depth + O(e) for the errors.
 * @param {unknown} value
 * @param {object} schema
 * @param {string} [path]
 * @returns {{ path: string, message: string }[]}
 */
export function validate(value, schema, path = '$') {
  if (!schema || typeof schema !== 'object') throw new TypeError('schema must be an object');
  const errors = [];
  const fail = (p, message) => errors.push({ path: p, message });

  const actual = typeOf(value);
  if (schema.type && actual !== schema.type) {
    fail(path, `expected ${schema.type}, got ${actual}`);
    return errors;
  }

  if (actual === 'object') {
    const props = schema.properties ?? {};
    for (const key of schema.required ?? []) {
      if (!Object.hasOwn(value, key)) fail(`${path}.${key}`, 'is required');
    }
    for (const [key, child] of Object.entries(value)) {
      if (props[key]) errors.push(...validate(child, props[key], `${path}.${key}`));
      else if (schema.additional === false) fail(`${path}.${key}`, 'is not allowed');
    }
  } else if (actual === 'array') {
    if (schema.minItems != null && value.length < schema.minItems) fail(path, `needs at least ${schema.minItems} items`);
    if (schema.maxItems != null && value.length > schema.maxItems) fail(path, `allows at most ${schema.maxItems} items`);
    if (schema.items) value.forEach((item, i) => errors.push(...validate(item, schema.items, `${path}[${i}]`)));
  } else if (actual === 'string') {
    if (schema.minLength != null && value.length < schema.minLength) fail(path, `must be at least ${schema.minLength} characters`);
    if (schema.pattern && !schema.pattern.test(value)) fail(path, `must match ${schema.pattern}`);
  } else if (actual === 'number') {
    if (!Number.isFinite(value)) fail(path, 'must be a finite number');
    if (schema.integer && !Number.isInteger(value)) fail(path, 'must be an integer');
    if (schema.min != null && value < schema.min) fail(path, `must be >= ${schema.min}`);
    if (schema.max != null && value > schema.max) fail(path, `must be <= ${schema.max}`);
  }

  if (schema.enum && !schema.enum.includes(value)) fail(path, `must be one of: ${schema.enum.join(', ')}`);
  return errors;
}
