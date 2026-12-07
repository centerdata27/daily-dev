# CSV Parser — why `line.split(',')` breaks the moment someone types "Smith, Ann"

**Topic:** Data handling · parsing · **Difficulty:** medium · **Date:** 2026-12-07

## Problem
Write `parseCSV(text, { delimiter })` that turns CSV text into an array of rows (arrays of strings). It must
handle quoted fields that contain the delimiter, line breaks, or doubled quotes (`""` means one `"`), accept
both LF and CRLF line endings, ignore a leading byte-order mark, and not add an empty row for a trailing
newline. Malformed input (a quote that never closes, or text right after a closing quote) should throw.
Also write `parseCSVObjects(text)` that uses the first row as column names and returns one object per row.

## Approach
Scan the text once, character by character, building the current field and row. A single `inQuotes` flag
decides what each character means: outside quotes, the delimiter ends the field and a newline ends the row;
inside quotes, everything is literal until a lone `"` closes the quote, while `""` adds one quote character.
A small `quotedJustClosed` flag catches stray text after a closing quote and makes sure a final `""` field
is still counted. O(n) time, O(n) space.

## Why it matters
Exports from Active Directory, ticketing systems, and Excel are almost always CSV, and real names, notes and
addresses contain commas and line breaks. A naive split silently shifts columns, so a bulk user import or
inventory report ends up putting data in the wrong fields — a state machine like this one avoids that.

## Run it
```bash
node --test drills/2026-12-07-csv-parser
```
