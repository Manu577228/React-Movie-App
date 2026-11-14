
class TrieNode {
  constructor() {
    this.children = new Map();
    this.items = [];
  }
}

export default class Trie {
  constructor(limit = 8) {
    this.root = new TrieNode();
    this.limit = limit;
    this.seen = new Set();
  }

  insert(movie) {
    const title = (movie.title || movie.name || "")
      .trim()
      .toLowerCase();

    if (!title) return;

    const key = `${movie.media_type}-${movie.id}`;

    if (this.seen.has(key)) return;

    this.seen.add(key);

    let node = this.root;

    for (const char of title) {
      if (!node.children.has(char)) {
        node.children.set(char, new TrieNode());
      }

      node = node.children.get(char);

      if (node.items.length < this.limit) {
        node.items.push(movie);
      }
    }
  }

  search(prefix) {
    const normalized = prefix.trim().toLowerCase();

    if (!normalized) return [];

    let node = this.root;

    for (const char of normalized) {
      if (!node.children.has(char)) {
        return [];
      }

      node = node.children.get(char);
    }

    return node.items;
  }

  clear() {
    this.root = new TrieNode();
    this.seen.clear();
  }

  rebuild(movies) {
    this.clear();

    for (const movie of movies) {
      this.insert(movie);
    }
  }
}
