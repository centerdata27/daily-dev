/**
 * Semantic version parsing, comparing and sorting (MAJOR.MINOR.PATCH[-pre][+build]).
 *
 * Approach: parse each version once into numbers plus a list of pre-release
 * identifiers, then compare field by field. The rules that trip people up:
 *   - compare numbers as numbers, so 1.10.0 > 1.9.0 (a plain string sort gets this wrong);
 *   - a pre-release is lower than its release: 2.0.0-rc.1 < 2.0.0;
 *   - pre-release identifiers compare one at a time: numeric ones numerically,
 *     numeric < alphanumeric, text by character code, and a shorter list loses a tie;
 *   - build metadata (+abc) is ignored for ordering.
 *
 * Time: O(L) per compare (L = version length); sorting n versions is O(n log n · L).
 * Space: O(n) for the parsed copies.
 */

const PATTERN = /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/;
const isNumeric = (id) => /^\d+$/.test(id);

/**
 * @param {string} version e.g. "v1.4.2-beta.3+build.7"
 * @returns {{ major: number, minor: number, patch: number, pre: string[], build: string[] }}
 */
export function parseVersion(version) {
  const m = typeof version === 'string' ? PATTERN.exec(version.trim()) : null;
  if (!m) throw new TypeError(`Invalid semantic version: ${String(version)}`);
  const pre = m[4] ? m[4].split('.') : [];
  if (pre.some((id) => isNumeric(id) && id.length > 1 && id[0] === '0')) {
    throw new TypeError(`Leading zero in pre-release: ${version}`);
  }
  return { major: +m[1], minor: +m[2], patch: +m[3], pre, build: m[5] ? m[5].split('.') : [] };
}

function comparePre(a, b) {
  if (!a.length || !b.length) return Math.sign(b.length - a.length); // no pre-release wins
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    const x = a[i], y = b[i];
    if (x === y) continue;
    const xn = isNumeric(x), yn = isNumeric(y);
    if (xn && yn) return Math.sign(Number(x) - Number(y));
    if (xn !== yn) return xn ? -1 : 1;
    return x < y ? -1 : 1;
  }
  return Math.sign(a.length - b.length);
}

/** @returns {-1 | 0 | 1} negative if a < b, 0 if equal precedence, positive if a > b */
export function compareVersions(a, b) {
  const x = typeof a === 'string' ? parseVersion(a) : a;
  const y = typeof b === 'string' ? parseVersion(b) : b;
  return Math.sign(x.major - y.major) || Math.sign(x.minor - y.minor)
    || Math.sign(x.patch - y.patch) || comparePre(x.pre, y.pre);
}

/** Sorted copy, oldest first (or newest first with { descending: true }). */
export function sortVersions(versions, { descending = false } = {}) {
  const parsed = versions.map((v) => ({ v, p: parseVersion(v) }));
  parsed.sort((a, b) => compareVersions(a.p, b.p) * (descending ? -1 : 1));
  return parsed.map(({ v }) => v);
}

/** Highest version, skipping pre-releases unless asked. Returns null if none qualify. */
export function latestVersion(versions, { includePrerelease = false } = {}) {
  let best = null;
  for (const v of versions) {
    const p = parseVersion(v);
    if (p.pre.length && !includePrerelease) continue;
    if (!best || compareVersions(p, best.p) > 0) best = { v, p };
  }
  return best ? best.v : null;
}
