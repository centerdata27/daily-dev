import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseArgs } from './solution.js';

test('long flags: --name=value, --name value, bare --flag and --no-flag', () => {
  const { flags, positionals } = parseArgs(['--host=db01', '--user', 'admin', '--dry-run', '--no-color', 'restart']);
  assert.deepEqual(flags, { host: 'db01', user: 'admin', 'dry-run': true, color: false });
  assert.deepEqual(positionals, ['restart']);
});

test('declared booleans never swallow the next token', () => {
  const { flags, positionals } = parseArgs(['--dry-run', 'restart', 'nginx'], { boolean: ['dry-run'] });
  assert.deepEqual(flags, { 'dry-run': true });
  assert.deepEqual(positionals, ['restart', 'nginx']);
});

test('short flags, bundles and aliases', () => {
  const { flags, positionals } = parseArgs(['-vf', '-p', '8443', 'deploy'], {
    boolean: ['verbose', 'force'],
    number: ['port'],
    alias: { v: 'verbose', f: 'force', p: 'port' },
  });
  assert.deepEqual(flags, { verbose: true, force: true, port: 8443 });
  assert.deepEqual(positionals, ['deploy']);
});

test('number flags convert, and bad numbers throw a helpful error', () => {
  assert.deepEqual(parseArgs(['--retries', '3', '--offset=-2'], { number: ['retries', 'offset'] }).flags, {
    retries: 3,
    offset: -2,
  });
  assert.throws(() => parseArgs(['--retries', 'lots'], { number: ['retries'] }), /expects a number/);
});

test('repeated flags collect into an array', () => {
  const { flags } = parseArgs(['--tag', 'web', '--tag=prod', '-t', 'east'], { alias: { t: 'tag' } });
  assert.deepEqual(flags.tag, ['web', 'prod', 'east']);
});

test('"--" ends flag parsing and negative numbers count as values/positionals', () => {
  const { flags, positionals } = parseArgs(['--delta', '-5', 'grep', '--', '--not-a-flag', '-x', '-3']);
  assert.deepEqual(flags, { delta: '-5' });
  assert.deepEqual(positionals, ['grep', '--not-a-flag', '-x', '-3']);
});

test('defaults fill only what was not given; a lone "-" is a positional (stdin)', () => {
  const { flags, positionals } = parseArgs(['--timeout', '10', '-'], {
    number: ['timeout'],
    defaults: { timeout: 30, format: 'table' },
  });
  assert.deepEqual(flags, { timeout: 10, format: 'table' });
  assert.deepEqual(positionals, ['-']);
});

test('edge cases: empty argv, flag at the very end, bad input', () => {
  assert.deepEqual(parseArgs([]), { flags: {}, positionals: [] });
  assert.deepEqual(parseArgs(['--verbose']).flags, { verbose: true });
  assert.deepEqual(parseArgs(['--name=']).flags, { name: '' });
  assert.throws(() => parseArgs('--verbose'), TypeError);
});
