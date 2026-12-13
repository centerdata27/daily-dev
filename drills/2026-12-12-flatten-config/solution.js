/**
 * Flatten a nested config object into a single-level map of path keys,
 * e.g. { db: { host: 'x' } } -> { 'db.host': 'x' }.
 *
 * Approach: depth-first recursion. Plain objects and arrays are "branches";
 * we recurse into each child with the path extended by its key (array items
 * use their index). Anything else is a "leaf" and is written to the result.
 * Empty objects/arrays are kept as leaves so no information is lost.
 * A Set of the branches on the current path detects circular references.
 *
 * Time O(n) where n is the total number of nodes; space O(d) for the
 * recursion stack and ancestor set (d = max depth), plus the output.
 *
 * @param {object|Array} config  nested plain object or array
 * @param {{ separator?: string }} [options]
 * @returns {Record<string, unknown>}
 */
export function flattenConfig(config, { separator = '.' } = {}) {
  if (!isBranch(config)) {
    throw new TypeError('config must be a plain object or array');
  }
  if (typeof separator !== 'string' || separator.length === 0) {
    throw new TypeError('separator must be a non-empty string');
  }

  const out = {};
  const ancestors = new Set();

  function walk(node, path) {
    if (!isBranch(node)) {
      out[path] = node;
      return;
    }
    if (ancestors.has(node)) {
      throw new TypeError(`circular reference at "${path || '(root)'}"`);
    }
    const keys = Object.keys(node);
    if (keys.length === 0) {
      if (path !== '') out[path] = Array.isArray(node) ? [] : {};
      return;
    }
    ancestors.add(node);
    for (const key of keys) {
      walk(node[key], path === '' ? key : `${path}${separator}${key}`);
    }
    ancestors.delete(node);
  }

  walk(config, '');
  return out;
}

function isBranch(value) {
  if (Array.isArray(value)) return true;
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}
