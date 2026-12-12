# CLI Argument Parser — turn `--host=db01 -vf -p 8443 deploy` into a clean object

**Topic:** Node.js · CLI parsing · **Difficulty:** medium · **Date:** 2026-12-11

## Problem
Write `parseArgs(argv, options)` that takes raw command-line tokens (what `process.argv.slice(2)` gives you) and
returns `{ flags, positionals }`. It should understand:

- `--name=value` and `--name value`; a bare `--flag` becomes `true`, and `--no-flag` becomes `false`
- short flags like `-v`, bundles like `-vf` (each letter is a boolean), and `-p 8443` (the last letter may take a value)
- `options.alias` to map short letters to long names, `options.boolean` for flags that must never eat the next token,
  `options.number` for flags whose values should become numbers (throw if they aren't), and `options.defaults`
- a non-boolean flag repeated several times collects its values into an array
- `--` stops flag parsing: everything after it is positional. Negative numbers like `-5` and a lone `-` (stdin) are values, not flags.

## Approach
Walk the tokens once with an index `i`. Look at each token's prefix: `--` alone ends parsing, `--x` is a long flag,
`-x` is a short flag (unless it's a negative number), anything else is a positional. When a flag needs a value and
has no `=`, peek at `argv[i + 1]`: if it looks like a value (doesn't start with `-`, or is a negative number), store
it and bump `i` to consume it. Aliases are resolved to the long name up front, so booleans, numbers and repeats all
work the same for `-p` and `--port`. Defaults are applied last, only for missing keys.
Time O(n), space O(n).

## Why it matters
Every ops script eventually grows options: `--dry-run`, `--host`, `--retries 3`. The ambiguity in `--dry-run restart`
(is "restart" the flag's value or the command?) is exactly why real parsers let you declare booleans — getting it
wrong can turn a dry run into a real one. Node ships `util.parseArgs`, and knowing how it works under the hood makes
its options, and its error messages, much easier to reason about.

## Run it
```bash
node --test 'drills/2026-12-11-cli-arg-parser/*.test.js'
```
