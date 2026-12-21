/**
 * A tiny event emitter in the spirit of Node's `events` module.
 *
 * Approach: keep a Map from event name to an array of listener records
 * `{ fn, once }`. `emit` loops over a copy of that array, so a listener that
 * adds or removes listeners while the event is firing can't make the loop skip
 * or repeat anyone. `once` records are removed before their function runs, so
 * a listener that emits the same event again won't be called twice.
 * Like Node, emitting `'error'` with nobody listening throws instead of being
 * silently dropped.
 *
 * Time: on/once O(1); off and emit O(k), where k = listeners for that event.
 * Space: O(total listeners).
 */
export class MiniEmitter {
  #listeners = new Map();

  /** Subscribe. Returns a function that unsubscribes this listener. */
  on(event, fn) {
    return this.#add(event, fn, false);
  }

  /** Subscribe for the next emit only. */
  once(event, fn) {
    return this.#add(event, fn, true);
  }

  /** Remove one registration of `fn` (the most recent one, like Node). */
  off(event, fn) {
    const list = this.#listeners.get(event);
    if (!list) return this;
    for (let i = list.length - 1; i >= 0; i--) {
      if (list[i].fn === fn) {
        list.splice(i, 1);
        break;
      }
    }
    if (list.length === 0) this.#listeners.delete(event);
    return this;
  }

  /** Call every listener with `args`. Returns true if anyone was listening. */
  emit(event, ...args) {
    const list = this.#listeners.get(event);
    if (!list || list.length === 0) {
      if (event === 'error') {
        throw args[0] instanceof Error ? args[0] : new Error(`Unhandled error: ${args[0]}`);
      }
      return false;
    }
    for (const record of [...list]) {
      if (record.once) this.#removeRecord(event, record);
      record.fn.apply(this, args);
    }
    return true;
  }

  listenerCount(event) {
    return this.#listeners.get(event)?.length ?? 0;
  }

  #add(event, fn, once) {
    if (typeof fn !== 'function') throw new TypeError('listener must be a function');
    const record = { fn, once };
    if (!this.#listeners.has(event)) this.#listeners.set(event, []);
    this.#listeners.get(event).push(record);
    return () => this.#removeRecord(event, record);
  }

  #removeRecord(event, record) {
    const list = this.#listeners.get(event);
    if (!list) return;
    const i = list.indexOf(record);
    if (i !== -1) list.splice(i, 1);
    if (list.length === 0) this.#listeners.delete(event);
  }
}
