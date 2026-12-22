/**
 * Fewest network hops between two devices.
 *
 * `links` is a list of two-way connections like ['router-a', 'switch-1'].
 * Returns the shortest route as { hops, path }, or null if `to` can't be reached.
 * Links listed in `down` (either direction) are ignored, so you can ask
 * "what is the route if this cable fails?".
 *
 * Approach: build an adjacency list, then breadth-first search from `from`.
 * BFS visits devices in rings of 1 hop, 2 hops, ... so the first time it
 * reaches `to` is guaranteed to be by a shortest route. A `prev` map records
 * how each device was first reached, and walking it backwards rebuilds the path.
 *
 * Time: O(V + E) · Space: O(V + E)
 *
 * @param {Array<[string, string]>} links
 * @param {string} from
 * @param {string} to
 * @param {{ down?: Array<[string, string]> }} [options]
 * @returns {{ hops: number, path: string[] } | null}
 */
export function fewestHops(links, from, to, { down = [] } = {}) {
  if (!Array.isArray(links)) throw new TypeError('links must be an array');

  const linkId = (a, b) => (a < b ? `${a}\u0000${b}` : `${b}\u0000${a}`);
  const broken = new Set(down.map(([a, b]) => linkId(a, b)));

  const graph = new Map();
  const addEdge = (a, b) => {
    if (!graph.has(a)) graph.set(a, []);
    graph.get(a).push(b);
  };
  for (const link of links) {
    if (!Array.isArray(link) || link.length !== 2) {
      throw new TypeError(`bad link: ${JSON.stringify(link)}`);
    }
    const [a, b] = link;
    if (a === b || broken.has(linkId(a, b))) continue;
    addEdge(a, b);
    addEdge(b, a);
  }

  if (from === to) return { hops: 0, path: [from] };
  if (!graph.has(from) || !graph.has(to)) return null;

  const prev = new Map([[from, null]]);
  const queue = [from];
  // Read with a moving index instead of queue.shift(), which is O(n) per call.
  for (let head = 0; head < queue.length; head++) {
    const node = queue[head];
    for (const next of graph.get(node)) {
      if (prev.has(next)) continue;
      prev.set(next, node);
      if (next === to) {
        const path = [];
        for (let at = to; at !== null; at = prev.get(at)) path.push(at);
        path.reverse();
        return { hops: path.length - 1, path };
      }
      queue.push(next);
    }
  }
  return null;
}
