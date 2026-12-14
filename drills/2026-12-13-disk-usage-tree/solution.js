/**
 * Build a directory tree from a flat list of files and roll each file's size
 * up into every folder above it, like `du` does.
 *
 * Approach: walk each path's segments from the root, creating directory nodes
 * as needed (a Map of children per directory), and attach the file as a leaf.
 * Then one post-order DFS sets each directory's size to the sum of its
 * children, so every node is visited exactly once.
 *
 * Time O(s) to build and sum, where s is the total number of path segments;
 * largestDirs adds O(d log d) to sort d directories. Space O(s) for the tree.
 *
 * @param {Iterable<{ path: string, size: number }>} files  absolute file paths and byte sizes
 * @returns {{ path: string, size: number, children: Map<string, object> }} the root ("/") node
 */
export function buildTree(files) {
  if (files == null || typeof files[Symbol.iterator] !== 'function') {
    throw new TypeError('files must be an iterable of { path, size }');
  }
  const root = makeDir('/');

  for (const file of files) {
    const { path, size } = file ?? {};
    if (typeof path !== 'string' || !path.startsWith('/')) {
      throw new TypeError(`path must be an absolute string: ${path}`);
    }
    if (!Number.isFinite(size) || size < 0) {
      throw new RangeError(`size must be a non-negative number for ${path}`);
    }
    const parts = path.split('/').filter(Boolean); // also collapses "//"
    if (parts.length === 0) throw new TypeError('a file cannot be the root "/"');

    let node = root;
    for (const part of parts.slice(0, -1)) {
      let next = node.children.get(part);
      if (!next) {
        next = makeDir(joinPath(node.path, part));
        node.children.set(part, next);
      } else if (!next.children) {
        throw new Error(`${next.path} is a file, not a directory`);
      }
      node = next;
    }

    const name = parts.at(-1);
    const filePath = joinPath(node.path, name);
    if (node.children.has(name)) throw new Error(`duplicate or conflicting path: ${filePath}`);
    node.children.set(name, { path: filePath, size });
  }

  rollUp(root);
  return root;
}

/**
 * Return the k biggest directories (root excluded, since it is always the total),
 * largest first; equal sizes are ordered by path so the output is stable.
 *
 * @param {Iterable<{ path: string, size: number }>} files
 * @param {{ k?: number }} [options]
 * @returns {{ path: string, size: number }[]}
 */
export function largestDirs(files, { k = 3 } = {}) {
  if (!Number.isInteger(k) || k < 1) throw new RangeError('k must be a positive integer');

  const dirs = [];
  const stack = [...buildTree(files).children.values()];
  while (stack.length > 0) {
    const node = stack.pop();
    if (!node.children) continue; // a file, not a directory
    dirs.push({ path: node.path, size: node.size });
    stack.push(...node.children.values());
  }

  dirs.sort((a, b) => b.size - a.size || (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  return dirs.slice(0, k);
}

function makeDir(path) {
  return { path, size: 0, children: new Map() };
}

function joinPath(parent, name) {
  return parent === '/' ? `/${name}` : `${parent}/${name}`;
}

function rollUp(node) {
  if (!node.children) return node.size;
  let total = 0;
  for (const child of node.children.values()) total += rollUp(child);
  node.size = total;
  return total;
}
