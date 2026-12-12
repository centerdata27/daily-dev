/**
 * Parse command-line arguments (like `process.argv.slice(2)`) into flags and positionals.
 *
 * Supported forms:
 *   --name=value   --name value   --flag (true)   --no-flag (false)
 *   -v (short)     -abc (bundle of short booleans)   -p 8080 (short with a value)
 *   --             everything after it is positional, even if it starts with "-"
 * A non-boolean flag given more than once collects its values into an array.
 *
 * Approach: one left-to-right pass with an index pointer. Each token is classified by its prefix;
 * a flag that needs a value "peeks" at the next token and consumes it by advancing the pointer.
 * Aliases are resolved to their long name first, so every rule only deals with canonical names.
 * Time: O(n) over the tokens. Space: O(n) for the result.
 *
 * @param {string[]} argv
 * @param {{ boolean?: string[], number?: string[], alias?: Record<string, string>, defaults?: Record<string, unknown> }} [options]
 * @returns {{ flags: Record<string, unknown>, positionals: string[] }}
 */
export function parseArgs(argv, options = {}) {
  if (!Array.isArray(argv)) throw new TypeError('argv must be an array of strings');
  const booleans = new Set(options.boolean ?? []);
  const numbers = new Set(options.number ?? []);
  const alias = options.alias ?? {};
  const flags = {};
  const positionals = [];

  const canonical = (name) => alias[name] ?? name;
  const looksLikeValue = (token) => token !== undefined && (!token.startsWith('-') || /^-\d/.test(token));

  const set = (name, raw) => {
    let value = raw;
    if (numbers.has(name) && typeof raw === 'string') {
      value = Number(raw);
      if (Number.isNaN(value)) throw new TypeError(`--${name} expects a number, got "${raw}"`);
    }
    if (name in flags && !booleans.has(name)) {
      flags[name] = [].concat(flags[name], value); // repeated flag -> array
    } else {
      flags[name] = value;
    }
  };

  // Handles a flag with no inline "=value": booleans are true, others try to take the next token.
  const takeValue = (name, i) => {
    if (!booleans.has(name) && looksLikeValue(argv[i + 1])) {
      set(name, argv[i + 1]);
      return i + 1; // consumed the next token
    }
    set(name, true);
    return i;
  };

  for (let i = 0; i < argv.length; i++) {
    const token = String(argv[i]);

    if (token === '--') {
      positionals.push(...argv.slice(i + 1).map(String));
      break;
    } else if (token.startsWith('--')) {
      const eq = token.indexOf('=');
      if (eq !== -1) {
        set(canonical(token.slice(2, eq)), token.slice(eq + 1));
      } else if (token.startsWith('--no-')) {
        set(canonical(token.slice(5)), false);
      } else {
        i = takeValue(canonical(token.slice(2)), i);
      }
    } else if (token.startsWith('-') && token.length > 1 && !/^-\d/.test(token)) {
      const letters = token.slice(1);
      for (const ch of letters.slice(0, -1)) set(canonical(ch), true); // bundled: all but last are booleans
      i = takeValue(canonical(letters.at(-1)), i); // only the last letter may take a value
    } else {
      positionals.push(token);
    }
  }

  for (const [name, value] of Object.entries(options.defaults ?? {})) {
    if (!(name in flags)) flags[name] = value;
  }
  return { flags, positionals };
}
