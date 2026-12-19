/** Heap order: smaller key first; on a tie, the source listed first wins, so the merge is stable. */
const isBefore = (a, b) => a.key < b.key || (a.key === b.key && a.source < b.source);

/** Move heap[i] down until neither child comes before it. O(log k). */
function siftDown(heap, i) {
  for (;;) {
    let first = i;
    for (const child of [2 * i + 1, 2 * i + 2]) {
      if (child < heap.length && isBefore(heap[child], heap[first])) first = child;
    }
    if (first === i) return;
    [heap[i], heap[first]] = [heap[first], heap[i]];
    i = first;
  }
}

/**
 * Lazily merge several already-sorted sources into one sorted sequence (k-way merge).
 *
 * Approach: keep only the next unread entry of each source in a min-heap. The root is the smallest
 * entry overall, so yield it, then put the next entry from that same source in its place and sift
 * it down. When a source runs out, the last heap item takes the root's place instead.
 * Time: O(n log k) for n entries in k sources. Space: O(k), however long the sources are.
 * @template T
 * @param {Iterable<T>[]} sources each one sorted by key, ascending
 * @param {(entry: T) => number | string} [keyOf] sort key; numbers or ISO timestamps both work
 * @returns {Generator<T, void, void>}
 * @throws {RangeError} while iterating, if a source turns out not to be sorted
 */
export function* mergeSorted(sources, keyOf = (entry) => entry) {
  const iterators = sources.map((source) => source[Symbol.iterator]());
  const open = new Set(iterators);

  /** Read one entry from a source, or return null once it is finished. */
  const readNext = (source, previousKey) => {
    const iterator = iterators[source];
    open.delete(iterator); // if next() ends or throws, there is nothing left to close
    const { done, value } = iterator.next();
    if (done) return null;
    open.add(iterator);
    const key = keyOf(value);
    if (key < previousKey) throw new RangeError(`source ${source} is not sorted: ${key} came after ${previousKey}`);
    return { key, value, source };
  };

  try {
    const heap = iterators.map((_, source) => readNext(source)).filter(Boolean);
    for (let i = Math.floor(heap.length / 2) - 1; i >= 0; i--) siftDown(heap, i);

    while (heap.length > 0) {
      const { key, value, source } = heap[0];
      yield value;
      const next = readNext(source, key);
      if (next) heap[0] = next;
      else {
        const last = heap.pop();
        if (heap.length > 0) heap[0] = last;
      }
      siftDown(heap, 0);
    }
  } finally {
    // Runs on an early `break` too, so file-backed sources get to release their handles.
    for (const iterator of open) iterator.return?.();
  }
}
