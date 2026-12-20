import { test } from 'node:test';
import assert from 'node:assert/strict';
import { circuitBreaker, CircuitOpenError } from './solution.js';

/** A fake service whose health and clock the test controls. */
function setup(options = {}) {
  const env = { t: 0, calls: 0, error: null };
  env.call = circuitBreaker(async (x) => {
    env.calls += 1;
    if (env.error) throw env.error;
    return x;
  }, { maxFailures: 2, resetMs: 100, now: () => env.t, ...options });
  env.trip = async () => {
    env.error = new Error('down');
    await assert.rejects(env.call(), /down/);
    await assert.rejects(env.call(), /down/);
    assert.equal(env.call.state, 'open');
  };
  return env;
}

test('passes arguments and results through while closed', async () => {
  const env = setup();
  assert.equal(await env.call('hi'), 'hi');
  assert.equal(env.call.state, 'closed');
});

test('opens after maxFailures in a row and stops calling the service', async () => {
  const env = setup();
  await env.trip();
  env.t = 40;
  await assert.rejects(env.call(), (err) => err instanceof CircuitOpenError && err.retryInMs === 60);
  assert.equal(env.calls, 2);
});

test('a success in between resets the failure count', async () => {
  const env = setup();
  for (let i = 0; i < 3; i++) {
    env.error = new Error('blip');
    await assert.rejects(env.call(), /blip/);
    env.error = null;
    await env.call();
  }
  assert.equal(env.call.state, 'closed');
});

test('a successful trial call closes the circuit, exactly at the reset boundary', async () => {
  const env = setup();
  await env.trip();
  env.error = null;
  env.t = 99;
  await assert.rejects(env.call(), CircuitOpenError);
  env.t = 100;
  assert.equal(await env.call('back'), 'back');
  assert.equal(env.call.state, 'closed');
});

test('a failed trial call re-opens the circuit for a full new wait', async () => {
  const env = setup();
  await env.trip();
  env.t = 100;
  await assert.rejects(env.call(), /down/);
  assert.equal(env.call.state, 'open');
  env.t = 199;
  await assert.rejects(env.call(), CircuitOpenError);
  assert.equal(env.calls, 3);
});

test('only one trial call goes through while half-open', async () => {
  const env = setup();
  await env.trip();
  env.error = null;
  env.t = 100;
  const results = await Promise.allSettled([env.call('a'), env.call('b'), env.call('c')]);
  assert.deepEqual(results.map((r) => r.status), ['fulfilled', 'rejected', 'rejected']);
  assert.equal(env.calls, 3);
});

test('a slow success from before the outage does not close the circuit', async () => {
  const slow = Promise.withResolvers();
  const call = circuitBreaker((job) => job, { maxFailures: 1, resetMs: 100, now: () => 0 });
  const early = call(slow.promise);
  await assert.rejects(call(Promise.reject(new Error('down'))), /down/);
  slow.resolve('late');
  assert.equal(await early, 'late');
  assert.equal(call.state, 'open');
});

test('errors that isFailure rejects do not count, and can end an outage', async () => {
  const env = setup({ isFailure: (err) => err.status !== 404 });
  await env.trip();
  env.t = 100;
  env.error = Object.assign(new Error('no such user'), { status: 404 });
  for (let i = 0; i < 3; i++) await assert.rejects(env.call(), /no such user/);
  assert.equal(env.call.state, 'closed');
});

test('counts synchronous throws and rejects bad options', async () => {
  const call = circuitBreaker(() => { throw new Error('sync'); }, { maxFailures: 1 });
  await assert.rejects(call(), /sync/);
  assert.equal(call.state, 'open');
  assert.throws(() => circuitBreaker(() => {}, { maxFailures: 0 }), RangeError);
  assert.throws(() => circuitBreaker(() => {}, { resetMs: 0 }), RangeError);
});
