/**
 * Parse CSV text (RFC 4180 style) into an array of rows, each an array of strings.
 *
 * Approach: a single left-to-right scan with one flag, `inQuotes`. Outside quotes, a comma ends a
 * field and a newline (LF or CRLF) ends a row. Inside quotes, everything is literal except `""`,
 * which stands for one quote character, and a lone `"`, which closes the quoted part.
 * Throws if a quoted field is never closed or if text follows a closing quote.
 *
 * Time: O(n) over the input length. Space: O(n) for the output.
 *
 * @param {string} text
 * @param {{ delimiter?: string }} [options]
 * @returns {string[][]}
 */
export function parseCSV(text, { delimiter = ',' } = {}) {
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1); // strip a UTF-8 BOM (Excel adds one)
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  let quotedJustClosed = false;

  const endField = () => { row.push(field); field = ''; quotedJustClosed = false; };
  const endRow = () => { endField(); rows.push(row); row = []; };

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch !== '"') field += ch;
      else if (text[i + 1] === '"') { field += '"'; i++; }
      else { inQuotes = false; quotedJustClosed = true; }
    } else if (ch === delimiter) endField();
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      endRow();
    } else if (quotedJustClosed) {
      throw new SyntaxError(`Unexpected character after closing quote at index ${i}`);
    } else if (ch === '"' && field === '') inQuotes = true;
    else field += ch;
  }

  if (inQuotes) throw new SyntaxError('Unterminated quoted field');
  // Flush the last row unless the input ended with a newline (or was empty).
  if (field !== '' || row.length > 0 || quotedJustClosed) endRow();
  return rows;
}

/**
 * Parse CSV whose first row is a header into an array of objects keyed by column name.
 * Missing trailing cells become ''. Blank lines are skipped.
 *
 * @param {string} text
 * @param {{ delimiter?: string }} [options]
 * @returns {Record<string, string>[]}
 */
export function parseCSVObjects(text, options) {
  const [header = [], ...body] = parseCSV(text, options);
  return body
    .filter((r) => !(r.length === 1 && r[0] === ''))
    .map((r) => Object.fromEntries(header.map((name, i) => [name, r[i] ?? ''])));
}
