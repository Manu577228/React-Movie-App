
export default class LRUCache {
  constructor(capacity = 100) {
    if (!Number.isInteger(capacity) || capacity < 1) {
      throw new Error("LRU cache capacity must be positive");
    }

    this.capacity = capacity;
    this.cache = new Map();
  }

  get(key) {
    if (!this.cache.has(key)) {
      return undefined;
    }

    const value = this.cache.get(key);

    // Refresh the entry's recency.
    this.cache.delete(key);
    this.cache.set(key, value);

    return value;
  }

  put(key, value) {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    }

    this.cache.set(key, value);

    if (this.cache.size > this.capacity) {
      const leastRecentlyUsedKey =
        this.cache.keys().next().value;

      this.cache.delete(leastRecentlyUsedKey);
    }
  }

  has(key) {
    return this.cache.has(key);
  }

  delete(key) {
    return this.cache.delete(key);
  }

  clear() {
    this.cache.clear();
  }

  get size() {
    return this.cache.size;
  }
}
