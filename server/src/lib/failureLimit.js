/**
 * Counts failures for each key and blocks a key for `windowMs` once it has `max` of them within `windowMs`.
 * It lives in this process's memory: a restart starts again from zero, and several servers would each count apart.
 */
export function createFailureLimit({ max, windowMs }) {
  const entries = new Map(); // key: { failures: [time], running, blockedUntil }
  let lastSweep = Date.now();

  const recent = (failures) => failures.filter((time) => time > Date.now() - windowMs);

  /** Forgets old keys now and then, so memory doesn't fill up. */
  function sweep() {
    if (Date.now() - lastSweep < windowMs) return;
    lastSweep = Date.now();
    for (const [key, { failures, running, blockedUntil }] of entries) {
      if (!running && blockedUntil <= Date.now() && recent(failures).length === 0) entries.delete(key);
    }
  }

  return {
    /** Milliseconds until this key may try again: 0 when it may now. */
    getWait(key) {
      const entry = entries.get(key);
      if (!entry) return 0;
      if (entry.blockedUntil > Date.now()) return entry.blockedUntil - Date.now();
      // Tries still being checked count too, or many sent at the same moment would all get past the limit.
      return recent(entry.failures).length + entry.running >= max ? 1000 : 0;
    },

    start(key) {
      sweep();
      const entry = entries.get(key) ?? { failures: [], running: 0, blockedUntil: 0 };
      entry.running += 1;
      entries.set(key, entry);
    },

    /** Call once after every `start`. */
    finish(key, { hasFailed }) {
      const entry = entries.get(key);
      entry.running -= 1;
      if (!hasFailed) return;
      entry.failures = [...recent(entry.failures), Date.now()];
      if (entry.failures.length < max) return;
      entry.blockedUntil = Date.now() + windowMs;
      entry.failures = []; // after the block, the count starts again
    },

    reset(key) {
      const entry = entries.get(key);
      if (entry) Object.assign(entry, { failures: [], blockedUntil: 0 });
    },

    /** How many keys it remembers. */
    get size() {
      return entries.size;
    },
  };
}
