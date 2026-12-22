/**
 * LRU (least recently used) cache with a fixed capacity.
 *
 * Approach: a JavaScript Map remembers insertion order, so the first key is
 * always the oldest. On every read or write we delete the key and re-insert
 * it, which moves it to the "newest" end. When the cache is over capacity we
 * evict the first key in the Map — the one used least recently.
 *
 * Time: O(1) for get / set / has / delete. Space: O(capacity).
 */
export class LRUCache {
  #map = new Map();
  #capacity;
  #onEvict;

  /**
   * @param {number} capacity  max entries, a positive integer
   * @param {{ onEvict?: (key: unknown, value: unknown) => void }} [options]
   */
  constructor(capacity, { onEvict } = {}) {
    if (!Number.isInteger(capacity) || capacity < 1) {
      throw new RangeError('capacity must be a positive integer');
    }
    if (onEvict !== undefined && typeof onEvict !== 'function') {
      throw new TypeError('onEvict must be a function');
    }
    this.#capacity = capacity;
    this.#onEvict = onEvict;
  }

  get size() {
    return this.#map.size;
  }

  /** Returns the value (or undefined) and marks the key as recently used. */
  get(key) {
    if (!this.#map.has(key)) return undefined;
    const value = this.#map.get(key);
    this.#map.delete(key);
    this.#map.set(key, value);
    return value;
  }

  /** Checks for a key without changing its position. */
  has(key) {
    return this.#map.has(key);
  }

  /** Adds or updates a key, evicting the least recently used entry if full. */
  set(key, value) {
    if (this.#map.has(key)) this.#map.delete(key);
    this.#map.set(key, value);
    if (this.#map.size > this.#capacity) {
      const [oldKey, oldValue] = this.#map.entries().next().value;
      this.#map.delete(oldKey);
      this.#onEvict?.(oldKey, oldValue);
    }
    return this;
  }

  delete(key) {
    return this.#map.delete(key);
  }

  /** Keys from most to least recently used. */
  keys() {
    return [...this.#map.keys()].reverse();
  }
}
