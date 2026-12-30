import { createMemoryStorage } from '@/lib/storage';

import { ApiError } from './errors';
import { createPersister, createQueryClient, retryDelay, shouldRetry } from './query-client';

const httpFail = (status: number, retryAfterMs?: number) =>
  new ApiError('http', 'x', status, undefined, undefined, retryAfterMs);

describe('retry rules', () => {
  it.each([400, 401, 403, 404, 409, 422])('does not repeat a %i', (status) => {
    expect(shouldRetry(0, httpFail(status))).toBe(false);
  });

  it('repeats temporary problems twice at most', () => {
    for (const e of [httpFail(429), httpFail(503), new ApiError('offline', 'x')]) {
      expect([0, 1, 2].map((n) => shouldRetry(n, e))).toEqual([true, true, false]);
    }
  });

  it('does not repeat contract mismatches or bugs', () => {
    expect(shouldRetry(0, new ApiError('invalid', 'x', 200))).toBe(false);
    expect(shouldRetry(0, new TypeError('bug'))).toBe(false);
  });

  it('waits as long as the server asks, up to a minute', () => {
    expect(retryDelay(0, httpFail(429, 7000))).toBe(7000);
    expect(retryDelay(0, httpFail(429, 9_999_999))).toBe(60_000);
  });

  it('never repeats changes such as unlocks and purchases', () => {
    expect(createQueryClient().getDefaultOptions().mutations?.retry).toBe(false);
  });
});

describe('persister', () => {
  const client = { timestamp: 1, buster: '', clientState: { mutations: [], queries: [] } };

  it('saves once after a burst of changes and restores it', () => {
    jest.useFakeTimers();
    const storage = createMemoryStorage();
    const set = jest.spyOn(storage, 'set');
    const persister = createPersister(storage);
    void persister.persistClient(client);
    void persister.persistClient({ ...client, timestamp: 2 });
    jest.runAllTimers();
    jest.useRealTimers();
    expect(set).toHaveBeenCalledTimes(1);
    expect(persister.restoreClient()).toMatchObject({ timestamp: 2 });
  });

  it('starts fresh when the saved data is damaged', () => {
    const storage = createMemoryStorage();
    storage.set('query-cache', '{oops');
    expect(createPersister(storage).restoreClient()).toBeUndefined();
    expect(storage.keys()).toEqual([]);
  });
});
