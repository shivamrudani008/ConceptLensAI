import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyGeminiError,
  isApiKeyConfigured,
  normalizeCacheKey,
  SlidingWindowLimiter,
  TtlCache,
} from './aiCore';

test('TtlCache deduplicates entries, respects TTL, and evicts oldest entry at capacity', () => {
  const cache = new TtlCache<string>(2, 1000);
  cache.set('a', 'first', 100);
  cache.set('b', 'second', 200);
  assert.equal(cache.get('a', 300), 'first'); // refreshes 'a', so 'b' is oldest
  cache.set('c', 'third', 400);
  assert.equal(cache.get('b', 450), null); // evicted
  assert.equal(cache.get('a', 450), 'first');
  assert.equal(cache.get('a', 1500), null); // expired
});

test('SlidingWindowLimiter blocks excess requests and recovers after window passes', () => {
  const limiter = new SlidingWindowLimiter(2, 10_000);
  assert.equal(limiter.check('1.2.3.4', 1000).allowed, true);
  assert.equal(limiter.check('1.2.3.4', 2000).allowed, true);
  const blocked = limiter.check('1.2.3.4', 3000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSec >= 7);
  assert.equal(limiter.check('1.2.3.4', 11_500).allowed, true);
});

test('isApiKeyConfigured rejects empty and placeholder keys', () => {
  assert.equal(isApiKeyConfigured(undefined), false);
  assert.equal(isApiKeyConfigured(''), false);
  assert.equal(isApiKeyConfigured('MY_GEMINI_API_KEY'), false);
  assert.equal(isApiKeyConfigured('AIzaSyFakeExampleKeyValue12345'), true);
});

test('classifyGeminiError accurately detects quota vs auth vs upstream failures', () => {
  const quota = classifyGeminiError(new Error('429 RESOURCE_EXHAUSTED: quota exceeded'));
  assert.equal(quota.status, 429);
  assert.equal(quota.payload.code, 'QUOTA_EXHAUSTED');

  const auth = classifyGeminiError(new Error('403 PERMISSION_DENIED: API_KEY_INVALID'));
  assert.equal(auth.status, 503);
  assert.equal(auth.payload.code, 'AI_NOT_CONFIGURED');

  const net = classifyGeminiError(new Error('ECONNRESET'));
  assert.equal(net.status, 502);
  assert.equal(net.payload.code, 'UPSTREAM_ERROR');
});

test('normalizeCacheKey collapses casing and whitespace', () => {
  assert.equal(
    normalizeCacheKey('concept', '  Electromagnetic   Induction '),
    'concept:electromagnetic induction',
  );
});
