# Disk Usage Tree — find out which folder ate the disk, the way `du` does

**Topic:** Trees · IT/ops · **Difficulty:** easy–medium · **Date:** 2026-12-13

## Problem
You get a flat list of files, each `{ path, size }` with an absolute path like `/var/log/syslog` and a size in
bytes. Write `buildTree(files)`, which turns that list into a directory tree rooted at `/`, where every directory's
`size` is the total of everything below it. Repeated slashes (`//srv//data`) count as one. Throw on a relative
path, a negative or non-numeric size, a file at `/` itself, the same path listed twice, or a name used as both a
file and a directory.
Then write `largestDirs(files, { k = 3 })`, which returns the `k` biggest directories as `{ path, size }`,
largest first. The root is left out (it is always the grand total), equal sizes are sorted by path, and `k` must
be a positive integer.

## Approach
Each file path is split into segments and walked from the root; missing directories are created on the way down
(each directory keeps a `Map` of its children), and the file is attached as a leaf. Once every file is in, a single
post-order depth-first pass sets each directory's size to the sum of its children's sizes. Children are summed
before their parent, so every node is visited exactly once. `largestDirs` then collects the directories with an
explicit stack, sorts them by size and path, and keeps the first `k`.
Time O(s + d log d) for s total path segments and d directories; space O(s) for the tree.

## Why it matters
"The disk is full" is one of the most common tickets in IT, and the fix starts with finding which folder grew.
This is the same roll-up that `du`, WinDirStat and cloud storage reports do. Children are summed before their
parents, which is the same post-order pattern used for org-chart headcounts and cost roll-ups by department.

## Run it
```bash
node --test 'drills/2026-12-13-disk-usage-tree/*.test.js'
```
