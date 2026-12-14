# Config Validator — catch every bad setting before the deploy does

**Topic:** Data handling · validation · **Difficulty:** medium · **Date:** 2026-12-14

## Problem
Write `validate(value, schema)`, which checks a parsed JSON value (say, a service's config file) against a
small schema and returns a list of **all** problems as `{ path, message }`, where `path` points at the bad
spot like `$.servers[1].port`. An empty list means the config is valid.
The schema supports `type` (`object`, `array`, `string`, `number`, `boolean`), plus:
objects — `properties`, `required`, and `additional: false` to reject unknown keys; arrays — `items`,
`minItems`, `maxItems`; strings — `minLength`, `pattern`; numbers — `min`, `max`, `integer`; and `enum` on
any type. `null` and arrays must not pass as objects, `NaN`/`Infinity` must not pass as numbers, and a missing
or non-object schema throws a `TypeError`.

## Approach
Walk the schema and the value together with recursion, building the path as you go (`.key` for object
properties, `[i]` for array items). Check the type first: if it's wrong, record one error and don't descend into
that branch, since its children can't be checked meaningfully, but keep checking its siblings so the caller
sees every problem in one run. Each rule just pushes an error instead of throwing, and each recursive call's
errors are merged into the parent's list.
Time O(n) for n nodes in the value; space O(d) for recursion depth plus the error list.

## Why it matters
A typo in a config file (`"port": "5432"`, `"env": "prd"`) is one of the most common causes of failed deploys
and outages. Validating at startup, and listing every problem at once with an exact path, turns a 2 a.m.
mystery crash into a one-line fix. This is the same idea behind JSON Schema, Kubernetes manifest validation
and form validation in web apps.

## Run it
```bash
node --test 'drills/2026-12-14-config-validator/*.test.js'
```
