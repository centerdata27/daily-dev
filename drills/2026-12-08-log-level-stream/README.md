# Log Level Stream — count ERRORs in a 2 GB log without loading 2 GB into memory

**Topic:** Node.js · streams · **Difficulty:** medium · **Date:** 2026-12-08

## Problem
Write `createLineSplitter()`, a Node.js `Transform` stream that takes raw chunks (Buffers or strings) of any size
and emits one string per complete line. Chunks can cut a line — or even a single multi-byte UTF-8 character — in
half, lines may end in LF or CRLF, and the last line may have no newline at all.
Then write `countLogLevels(source)` that reads a stream (or any iterable of chunks), skips blank lines, and
returns how many lines are `ERROR`, `WARN` (also accepting `WARNING`), `INFO`, `DEBUG`, or `other`, plus a total.
Matching is case-insensitive and must be on whole words, so `INFORMATION` or `ERRORS=0` don't count.
If the source stream fails (e.g. the file doesn't exist), the promise should reject.

## Approach
The splitter keeps only the unfinished "tail" of the previous chunk. Each new chunk is appended to the tail, split
on `\n`, and every piece except the last is a complete line to push; the last piece becomes the new tail. `flush()`
pushes whatever is left at the end. A `StringDecoder` holds back incomplete UTF-8 bytes until the rest arrive, so
`é` split across two Buffers is still `é`. `countLogLevels` consumes the lines with `for await` and a word-boundary
regex. O(n) time; memory is O(longest line), not O(file size).

## Why it matters
Real logs (syslog, IIS, firewall exports) are often far bigger than RAM, and `fs.readFileSync(...).split('\n')`
falls over on them. Streaming line-by-line is the same pattern behind `tail -f` tools, log shippers and alerting
scripts — and the chunk-boundary bugs this drill tests are exactly the ones that make a homegrown parser drop or
mangle the one line you needed during an incident.

## Run it
```bash
node --test 'drills/2026-12-08-log-level-stream/*.test.js'
```
