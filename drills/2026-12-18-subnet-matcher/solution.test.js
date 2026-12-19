import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSubnetMatcher, ipToInt, parseCidr } from './solution.js';

const office = [
  ['10.0.0.0/8', 'corporate'],
  ['10.20.0.0/16', 'brooklyn'],
  ['10.20.30.0/24', 'guest-wifi'],
  ['10.20.30.7/32', 'lobby-printer'],
];

test('the most specific subnet wins, whatever the entry order', () => {
  for (const entries of [office, office.toReversed()]) {
    const find = createSubnetMatcher(entries);
    assert.equal(find('10.20.30.7').value, 'lobby-printer');
    assert.equal(find('10.20.30.8').value, 'guest-wifi');
    assert.equal(find('10.20.31.1').value, 'brooklyn');
    assert.equal(find('10.99.0.1').value, 'corporate');
  }
});

test('returns null when nothing matches or the table is empty', () => {
  assert.equal(createSubnetMatcher(office)('192.168.1.1'), null);
  assert.equal(createSubnetMatcher([])('10.0.0.1'), null);
});

test('includes the first and last address of a block, not their neighbours', () => {
  const find = createSubnetMatcher([['192.168.1.64/26', 'cameras']]);
  assert.equal(find('192.168.1.63'), null);
  assert.equal(find('192.168.1.64').value, 'cameras');
  assert.equal(find('192.168.1.127').value, 'cameras');
  assert.equal(find('192.168.1.128'), null);
});

test('/0 is a default route that matches every address', () => {
  const find = createSubnetMatcher([['0.0.0.0/0', 'internet'], ...office]);
  assert.deepEqual(find('8.8.8.8'), { cidr: '0.0.0.0/0', value: 'internet' });
  assert.equal(find('255.255.255.255').value, 'internet');
  assert.equal(find('10.20.30.7').value, 'lobby-printer');
});

test('addresses above 127.x stay unsigned', () => {
  assert.equal(ipToInt('0.0.0.0'), 0);
  assert.equal(ipToInt('255.255.255.255'), 4294967295);
  assert.deepEqual(parseCidr('192.168.0.0/16'), { network: 3232235520, bits: 16 });
});

test('host bits are cleared and the last duplicate network wins', () => {
  assert.deepEqual(parseCidr('10.0.5.9/24'), parseCidr('10.0.5.0/24'));
  const find = createSubnetMatcher([['10.0.5.0/24', 'old'], ['10.0.5.9/24', 'new']]);
  assert.equal(find('10.0.5.200').value, 'new');
});

test('falsy values still count as a match', () => {
  assert.equal(createSubnetMatcher([['10.0.0.0/8', 0]])('10.1.1.1').value, 0);
});

test('rejects malformed addresses and blocks', () => {
  for (const ip of ['', '10.0.0', '10.0.0.0.1', '10.0.0.256', '10.0.0.-1', '10.0.0.010', '10.0..1', ' 10.0.0.1', undefined]) {
    assert.throws(() => ipToInt(ip), TypeError, `should reject ${ip}`);
  }
  for (const cidr of ['10.0.0.0', '10.0.0.0/', '10.0.0.0/33', '10.0.0.0/08', '10.0.0/8', '/8', undefined]) {
    assert.throws(() => parseCidr(cidr), TypeError, `should reject ${cidr}`);
  }
});
