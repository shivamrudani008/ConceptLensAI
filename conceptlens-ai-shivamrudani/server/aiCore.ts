import type { ApiErrorPayload } from '../src/types/simulation.ts';

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

/**
 * Simple bounded in-memory LRU cache with TTL for Gemini responses.
 * Prevents duplicate API calls for identical concept/quiz queries.
 */
export class TtlCache<T> {
  private readonly store = new Map<string, CacheEntry<T>>();
  private readonly maxEntries: number;
  private readonly ttlMs: number;

  constructor(maxEntries = 100, ttlMs = 1000 * 60 * 60 * 6) {
    this.maxEntries = maxEntries;
    this.ttlMs = ttlMs;
  }

  get(key: string, now = Date.now()): T | null {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (now > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    // Refresh recency for LRU
    this.store.delete(key);
    this.store.set(key, entry);
    return entry.value;
  }

  set(key: string, value: T, now = Date.now()): void {
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
    }
    this.store.set(key, { value, expiresAt: now + this.ttlMs });
  }

  size(): number {
    return this.store.size;
  }
}

/**
 * Sliding-window per-client rate limiter to prevent accidental quota exhaustion.
 */
export class SlidingWindowLimiter {
  private readonly hits = new Map<string, number[]>();
  private readonly maxRequests: number;
  private readonly windowMs: number;

  constructor(maxRequests = 15, windowMs = 60_000) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  check(clientKey: string, now = Date.now()): { allowed: boolean; retryAfterSec: number } {
    const prev = this.hits.get(clientKey) ?? [];
    const recent = prev.filter((ts) => now - ts < this.windowMs);

    if (recent.length >= this.maxRequests) {
      const oldest = recent[0];
      const retryAfterSec = Math.max(1, Math.ceil((this.windowMs - (now - oldest)) / 1000));
      this.hits.set(clientKey, recent);
      return { allowed: false, retryAfterSec };
    }

    recent.push(now);
    this.hits.set(clientKey, recent);
    return { allowed: true, retryAfterSec: 0 };
  }
}

/**
 * Checks whether GEMINI_API_KEY looks configured (non-empty and not the placeholder).
 */
export function isApiKeyConfigured(rawKey: string | undefined): boolean {
  if (!rawKey) return false;
  const trimmed = rawKey.trim();
  if (!trimmed || trimmed === 'MY_GEMINI_API_KEY' || trimmed === 'YOUR_API_KEY') {
    return false;
  }
  return trimmed.length >= 10;
}

/**
 * Classifies Gemini SDK / HTTP errors into clean, honest API responses.
 */
export function classifyGeminiError(err: unknown): { status: number; payload: ApiErrorPayload } {
  const msg =
    err instanceof Error
      ? err.message
      : typeof err === 'string'
        ? err
        : JSON.stringify(err ?? '');
  const lower = msg.toLowerCase();

  if (
    lower.includes('429') ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('rate limit')
  ) {
    return {
      status: 429,
      payload: {
        code: 'QUOTA_EXHAUSTED',
        error:
          'Gemini API quota limit was reached. Cached concepts and all 8 offline interactive simulations remain available while quota resets.',
        retryAfterSec: 60,
      },
    };
  }

  if (
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('permission_denied') ||
    lower.includes('403') ||
    lower.includes('401') ||
    lower.includes('invalid api key')
  ) {
    return {
      status: 503,
      payload: {
        code: 'AI_NOT_CONFIGURED',
        error:
          'The server Gemini API key is missing or invalid. Configure a valid GEMINI_API_KEY in Settings > Secrets (or server environment variables). Offline simulations continue to work normally.',
      },
    };
  }

  return {
    status: 502,
    payload: {
      code: 'UPSTREAM_ERROR',
      error:
        'Could not reach the Gemini AI service right now. Please try again in a moment, or explore the 8 built-in offline simulations.',
    },
  };
}

/**
 * Normalizes a topic string for cache deduplication.
 */
export function normalizeCacheKey(prefix: string, input: string): string {
  return `${prefix}:${input.toLowerCase().replace(/\s+/g, ' ').trim()}`;
}
