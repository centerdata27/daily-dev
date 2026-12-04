# Bracket Checker — point at the exact spot a config file breaks

**Topic:** Stacks · **Difficulty:** easy–medium · **Date:** 2026-12-04

## Problem
Given a piece of text (a JSON config, a script, a query), check that every `(`, `[` and `{` is closed by
the right partner in the right order. If something is wrong, don't just say "invalid": report what went
wrong (a stray closer, the wrong closer, something left open, or a quote that never ends) along with the
line and column, so a person can jump straight to it. Brackets inside quoted strings don't count.

## Approach
Scan the text once and keep a stack of open brackets, each with its line and column. An opener goes on
the stack; a closer must match whatever is on top, otherwise that's the error. While inside a string,
skip everything until the matching quote, treating a backslash as "skip the next character". At the end,
a leftover string or a non-empty stack means something was never closed. O(n) time, O(depth) space.

## Why it matters
"Unexpected token at position 4123" is the classic broken-config moment when a service won't start
after an edit. A stack is how parsers, linters and editors match brackets, and knowing it lets you write
a quick pre-deploy check that names the exact line instead of failing the rollout.

## Run it
```bash
node --test drills/2026-12-04-bracket-checker/solution.test.js
```
