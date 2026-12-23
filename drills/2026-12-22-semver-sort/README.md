# Semver Sort — why 1.10.0 beats 1.9.0

**Topic:** Strings · sorting & comparators · **Difficulty:** medium · **Date:** 2026-12-22

## Problem
Version tags like `v3.1.4`, `2.0.0-rc.1` or `1.0.0+build.7` follow semantic versioning: `MAJOR.MINOR.PATCH`,
an optional pre-release after `-`, and optional build metadata after `+`. Write:

- `parseVersion(v)` — split a version into its parts, accepting an optional leading `v`, and throw on anything malformed
  (missing parts, leading zeros, empty pre-release).
- `compareVersions(a, b)` — return -1, 0 or 1 by semver precedence.
- `sortVersions(list, { descending })` — return a sorted copy.
- `latestVersion(list, { includePrerelease })` — the highest version, skipping pre-releases by default.

## Approach
Parse each version once with a regex into three numbers plus a list of pre-release identifiers, then compare
field by field and stop at the first difference. A version with no pre-release outranks the same version with
one (`2.0.0-rc.1 < 2.0.0`). Pre-release identifiers compare one at a time: two numbers compare as numbers, a number
always ranks below a word, two words compare by character code, and if one list runs out first it is the lower one.
Build metadata is kept but never affects order. `sortVersions` parses up front, so each comparison during the sort
is cheap. Compare: O(L) per pair; sort: O(n log n · L) time, O(n) space.

## Why it matters
A plain string sort puts `1.10.0` before `1.9.0`, and that bug really happens in deploy scripts that pick "the
newest tag". Patch and update tooling (package managers, firmware checks, an inventory of which machines are
behind) all depend on comparing versions correctly, and on not rolling out a release candidate by accident.

## Run it
```bash
node --test 'drills/2026-12-22-semver-sort/*.test.js'
```
