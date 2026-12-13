# Flatten Config — turn a nested settings file into flat `db.host`-style keys

**Topic:** Recursion · **Difficulty:** easy–medium · **Date:** 2026-12-12

## Problem
Write `flattenConfig(config, { separator = '.' })` that takes a nested plain object (or array) and returns a
single-level object whose keys are the paths to each value. Array items use their index, so
`{ servers: [{ name: 'web1' }] }` becomes `{ 'servers.0.name': 'web1' }`. Empty objects and arrays stay as leaf
values so nothing disappears, and anything that isn't a plain object or array (strings, numbers, `null`, `Date`s)
is a leaf. Throw a `TypeError` for a non-object root, an empty separator, or a circular reference (naming the
path where it loops). The same object appearing twice in different branches is fine.

## Approach
Recurse depth-first with a helper `walk(node, path)`. If the node is a leaf, write `out[path] = node` and stop.
Otherwise loop over its keys and call `walk` on each child with the key appended to the path. To catch loops,
keep a `Set` of the branches on the current path: add a node before visiting its children and remove it after.
Seeing a node that's already in the set means a cycle; a node reused in a sibling branch has already been
removed, so it's allowed.
Time O(n) over all nodes, space O(depth) for the recursion and ancestor set, plus the output.

## Why it matters
Tools flatten configs constantly: turning YAML/JSON into environment variables (`SMTP__RELAY__HOST`), diffing two
config files key by key, or showing exactly which setting changed in a deploy. The "track ancestors, not everything
you've seen" trick is how you safely walk any tree that might accidentally point back at itself.

## Run it
```bash
node --test 'drills/2026-12-12-flatten-config/*.test.js'
```
