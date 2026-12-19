/**
 * Turn a dotted IPv4 address into an unsigned 32-bit integer.
 * Leading zeros ("010") are rejected because some tools read them as octal.
 * @param {string} ip
 * @returns {number}
 */
export function ipToInt(ip) {
  const parts = String(ip).split('.');
  const valid = parts.length === 4 && parts.every((p) => /^(0|[1-9]\d{0,2})$/.test(p) && Number(p) <= 255);
  if (!valid) throw new TypeError(`invalid IPv4 address: ${ip}`);
  return parts.reduce((acc, p) => acc * 256 + Number(p), 0);
}

/** Bit mask for a prefix length. JS shifts wrap at 32, so /0 needs its own case. */
const maskOf = (bits) => (bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0);

/**
 * Parse "10.0.5.0/24" into its network number and prefix length.
 * Host bits are cleared, so "10.0.5.9/24" means the same network.
 * @param {string} cidr
 * @returns {{ network: number, bits: number }}
 */
export function parseCidr(cidr) {
  const match = /^([^/]+)\/(\d|[12]\d|3[0-2])$/.exec(cidr);
  if (!match) throw new TypeError(`invalid CIDR block: ${cidr}`);
  const bits = Number(match[2]);
  return { network: (ipToInt(match[1]) & maskOf(bits)) >>> 0, bits };
}

/**
 * Build a lookup that returns the value of the most specific subnet containing an IP,
 * or null if none does (longest-prefix match, the rule routers use).
 *
 * Approach: keep one Map per prefix length, keyed by network number. To look up an IP, go from
 * the longest prefix in use to the shortest, mask the IP to that length, and check the Map.
 * The first hit is the most specific match. If a network is listed twice, the last entry wins.
 * Build: O(n) time and space. Lookup: at most 33 Map checks, however many subnets there are.
 * @template T
 * @param {Iterable<[string, T]>} entries pairs of [cidr, value]
 * @returns {(ip: string) => { cidr: string, value: T } | null}
 */
export function createSubnetMatcher(entries) {
  const byBits = new Map();
  for (const [cidr, value] of entries) {
    const { network, bits } = parseCidr(cidr);
    if (!byBits.has(bits)) byBits.set(bits, new Map());
    byBits.get(bits).set(network, { cidr, value });
  }
  const levels = [...byBits].sort(([a], [b]) => b - a);

  return (ip) => {
    const address = ipToInt(ip);
    for (const [bits, networks] of levels) {
      const hit = networks.get((address & maskOf(bits)) >>> 0);
      if (hit) return hit;
    }
    return null;
  };
}
