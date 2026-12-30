import { QueryClient } from '@tanstack/react-query';
import type { PersistedClient, Persister } from '@tanstack/react-query-persist-client';

import type { KeyValueStorage } from '@/lib/storage';

import { ApiError } from './errors';

const MAX_RETRIES = 2;
const DAY_MS = 86_400_000;
export const CACHE_MAX_AGE = 7 * DAY_MS;
const CACHE_KEY = 'query-cache';

/** Reads only. 4xx answers will not change by asking again, except "slow down". */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (failureCount >= MAX_RETRIES || !(error instanceof ApiError)) return false;
  if (error.kind === 'invalid') return false;
  if (error.kind === 'http') return error.status === 429 || (error.status ?? 0) >= 500;
  return true;
}

export function retryDelay(attempt: number, error: unknown): number {
  if (error instanceof ApiError && error.retryAfterMs !== undefined) {
    return Math.min(error.retryAfterMs, 60_000);
  }
  const base = Math.min(1000 * 2 ** attempt, 10_000);
  return base / 2 + Math.random() * (base / 2);
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      // Never dropped while the app is open, so the saved copy stays complete.
      queries: { staleTime: 30_000, gcTime: Infinity, retry: shouldRetry, retryDelay },
      // Unlocks, downloads and purchases must never repeat by themselves.
      mutations: { retry: false },
    },
  });
}

/** Keeps `meta: { persist: true }` queries on the phone for offline use. */
export function createPersister(storage: KeyValueStorage): Persister {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return {
    persistClient(client) {
      clearTimeout(timer);
      timer = setTimeout(() => {
        try {
          storage.set(CACHE_KEY, JSON.stringify(client));
        } catch {
          // A full disk must not crash the app; the cache is optional.
        }
      }, 1000);
    },
    restoreClient() {
      const raw = storage.getString(CACHE_KEY);
      if (!raw) return undefined;
      try {
        return JSON.parse(raw) as PersistedClient;
      } catch {
        storage.delete(CACHE_KEY);
        return undefined;
      }
    },
    removeClient() {
      clearTimeout(timer);
      storage.delete(CACHE_KEY);
    },
  };
}
