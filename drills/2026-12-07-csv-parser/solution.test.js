import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCSV, parseCSVObjects } from './solution.js';

test('splits plain rows and fields', () => {
  assert.deepEqual(parseCSV('a,b,c\n1,2,3'), [['a', 'b', 'c'], ['1', '2', '3']]);
});

test('a trailing newline does not create an extra empty row', () => {
  assert.deepEqual(parseCSV('a,b\n1,2\n'), [['a', 'b'], ['1', '2']]);
});

test('handles CRLF line endings and a leading BOM', () => {
  assert.deepEqual(parseCSV('﻿host,ip\r\nweb01,10.0.0.5\r\n'), [['host', 'ip'], ['web01', '10.0.0.5']]);
});

test('quoted fields keep commas, newlines and escaped quotes', () => {
  const csv = 'name,note\n"Smith, Ann","said ""hi""\nthen left"\n';
  assert.deepEqual(parseCSV(csv), [['name', 'note'], ['Smith, Ann', 'said "hi"\nthen left']]);
});

test('empty fields and an empty quoted field are preserved', () => {
  assert.deepEqual(parseCSV(',x,\n"",,""'), [['', 'x', ''], ['', '', '']]);
});

test('empty input gives no rows', () => {
  assert.deepEqual(parseCSV(''), []);
});

test('supports a custom delimiter', () => {
  assert.deepEqual(parseCSV('a;b\n"1;2";3', { delimiter: ';' }), [['a', 'b'], ['1;2', '3']]);
});

test('throws on an unterminated quote', () => {
  assert.throws(() => parseCSV('a,"oops\n1,2'), /Unterminated/);
});

test('throws on text after a closing quote', () => {
  assert.throws(() => parseCSV('"abc"def,1'), /after closing quote/);
});

test('parseCSVObjects maps rows to header keys and fills missing cells', () => {
  const csv = 'user,dept,ext\njdoe,IT,4410\n\nasmith,Front Desk\n';
  assert.deepEqual(parseCSVObjects(csv), [
    { user: 'jdoe', dept: 'IT', ext: '4410' },
    { user: 'asmith', dept: 'Front Desk', ext: '' },
  ]);
});
