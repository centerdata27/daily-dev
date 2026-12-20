const MAX_PORT = 65535;

/** Throw unless the value is a whole number from 1 to 65535. */
function assertPort(port) {
  if (!Number.isInteger(port) || port < 1 || port > MAX_PORT) {
    throw new RangeError(`invalid port: ${port}`);
  }
}

/**
 * Compress a list of ports into a short spec: [443, 80, 81, 82] -> "80-82,443".
 * Order and duplicates in the input do not matter, and the input is not changed.
 *
 * Approach: dedupe with a Set, sort numerically, then walk once. Each port either extends the
 * current run (it is exactly one more than the run's end) or starts a new run.
 * Time: O(n log n) for the sort. Space: O(n).
 * @param {Iterable<number>} ports
 * @returns {string}
 */
export function compressPorts(ports) {
  const unique = [...new Set(ports)];
  unique.forEach(assertPort);
  unique.sort((a, b) => a - b);

  const runs = [];
  for (const port of unique) {
    const run = runs.at(-1);
    if (run && port === run.end + 1) run.end = port;
    else runs.push({ start: port, end: port });
  }
  return runs.map(({ start, end }) => (start === end ? `${start}` : `${start}-${end}`)).join(',');
}

/**
 * Expand a spec back into a sorted list of unique ports: "443, 80-82" -> [80, 81, 82, 443].
 * Overlapping ranges are merged. Malformed items throw a TypeError, bad port numbers a RangeError.
 *
 * Approach: match each comma-separated item against one strict pattern, add its ports to a Set
 * (which absorbs overlaps), then sort.
 * Time: O(p + k log k), where p is the total size of all ranges and k the number of unique
 * ports (at most 65535). Space: O(k), plus the spec itself.
 * @param {string} spec
 * @returns {number[]}
 */
export function expandPorts(spec) {
  if (spec.trim() === '') return [];
  const ports = new Set();
  for (const item of spec.split(',')) {
    const match = /^\s*(\d+)(?:\s*-\s*(\d+))?\s*$/.exec(item);
    if (!match) throw new TypeError(`invalid port item: "${item}"`);
    const start = Number(match[1]);
    const end = Number(match[2] ?? match[1]);
    assertPort(start);
    assertPort(end);
    if (start > end) throw new RangeError(`range is backwards: "${item.trim()}"`);
    for (let port = start; port <= end; port++) ports.add(port);
  }
  return [...ports].sort((a, b) => a - b);
}
