/**
 * Work out the order to start services given what each one depends on.
 *
 * Approach: Kahn's topological sort, done in "waves". Count how many unmet
 * dependencies each service has; every service at zero can start now (one wave,
 * and those can start in parallel). Starting a wave lowers the count of
 * everything that depends on it, which yields the next wave. If services are
 * left over, they are stuck behind a cycle: each stuck service has at least one
 * stuck dependency, so following stuck dependencies must loop, and that loop is
 * reported so a person can see exactly which services wait on each other.
 *
 * Time: O(V + E + V log V) (sorting each wave keeps output stable).
 * Space: O(V + E).
 *
 * @param {Record<string, string[]>} deps service -> services it needs first
 * @returns {{ ok: true, waves: string[][], order: string[] }
 *         | { ok: false, cycle: string[], blocked: string[] }}
 */
export function startupOrder(deps) {
  const needs = new Map(); // service -> Set of dependencies
  const neededBy = new Map(); // dependency -> services waiting on it

  const add = (name) => {
    if (!needs.has(name)) {
      needs.set(name, new Set());
      neededBy.set(name, []);
    }
  };

  for (const [service, list] of Object.entries(deps)) {
    add(service);
    for (const dep of list ?? []) {
      add(dep);
      if (!needs.get(service).has(dep)) {
        needs.get(service).add(dep);
        neededBy.get(dep).push(service);
      }
    }
  }

  const remaining = new Map([...needs].map(([s, set]) => [s, set.size]));
  const waves = [];
  let ready = [...remaining].filter(([, n]) => n === 0).map(([s]) => s);

  while (ready.length > 0) {
    ready.sort();
    waves.push(ready);
    const next = [];
    for (const service of ready) {
      remaining.delete(service);
      for (const waiter of neededBy.get(service)) {
        const left = remaining.get(waiter) - 1;
        remaining.set(waiter, left);
        if (left === 0) next.push(waiter);
      }
    }
    ready = next;
  }

  if (remaining.size === 0) return { ok: true, waves, order: waves.flat() };

  // Walk stuck dependencies from the alphabetically first stuck service until one repeats.
  const blocked = [...remaining.keys()].sort();
  const seenAt = new Map();
  const path = [];
  let current = blocked[0];
  while (!seenAt.has(current)) {
    seenAt.set(current, path.length);
    path.push(current);
    current = [...needs.get(current)].sort().find((d) => remaining.has(d));
  }
  return { ok: false, cycle: [...path.slice(seenAt.get(current)), current], blocked };
}
