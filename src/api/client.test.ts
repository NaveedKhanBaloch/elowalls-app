import { delay, http, HttpResponse } from 'msw';
import { z } from 'zod';

import { configBody, ORIGIN } from '@/test/fixtures';
import { server } from '@/test/server';

import { createApi, unwrap, unwrapPage } from './client';
import { ApiError } from './errors';
import { appConfigSchema } from './schemas';

const URL_CONFIG = `${ORIGIN}/api/v1/config`;
const getConfig = (timeout?: number) =>
  unwrap(createApi(ORIGIN, timeout).GET('/api/v1/config'), appConfigSchema);
const failure = (p: Promise<unknown>) =>
  p.then(
    () => Promise.reject(new Error('expected a failure')),
    (e: unknown) => e as ApiError,
  );

describe('api client', () => {
  it('calls the origin once with a single /api/v1 and no identity headers', async () => {
    let seen: Request | undefined;
    server.use(
      http.get(URL_CONFIG, ({ request }) => {
        seen = request;
        return HttpResponse.json(configBody);
      }),
    );
    await expect(getConfig()).resolves.toEqual(configBody.data);
    expect(seen?.url).toBe(URL_CONFIG);
    expect(seen?.headers.get('cookie')).toBeNull();
    expect(seen?.headers.get('x-device-id')).toBeNull();
  });

  it.each([
    [401, 'unauthorized'],
    [403, 'forbidden'],
    [404, 'not_found'],
    [409, 'conflict'],
    [422, 'validation_error'],
    [500, 'internal_error'],
    [503, 'service_unavailable'],
  ])('reads the error envelope of a %i', async (status, code) => {
    server.use(
      http.get(URL_CONFIG, () =>
        HttpResponse.json({ error: { code, message: 'Nope.', requestId: 'r1' } }, { status }),
      ),
    );
    expect(await failure(getConfig())).toMatchObject({
      kind: 'http',
      status,
      code,
      message: 'Nope.',
      requestId: 'r1',
    });
  });

  it('reads how long to wait after a 429', async () => {
    server.use(
      http.get(URL_CONFIG, () =>
        HttpResponse.json(
          { error: { code: 'rate_limited', message: 'Slow down.' } },
          { status: 429, headers: { 'Retry-After': '7' } },
        ),
      ),
    );
    expect(await failure(getConfig())).toMatchObject({ status: 429, retryAfterMs: 7000 });
  });

  it('survives HTML and empty errors', async () => {
    server.use(http.get(URL_CONFIG, () => HttpResponse.html('<h1>Bad</h1>', { status: 502 })));
    expect(await failure(getConfig())).toMatchObject({ kind: 'http', status: 502 });
    server.use(http.get(URL_CONFIG, () => new HttpResponse(null, { status: 500 })));
    expect(await failure(getConfig())).toMatchObject({ kind: 'http', status: 500 });
  });

  it.each([
    ['an HTML page', () => HttpResponse.html('<h1>Login</h1>')],
    ['no data field', () => HttpResponse.json({ ok: true })],
    [
      'a wrong type',
      () => HttpResponse.json({ data: { ...configBody.data, minimumVersion: 'x' } }),
    ],
    ['an empty body', () => new HttpResponse('')],
  ])('reports a 200 with %s as invalid', async (_name, respond) => {
    server.use(http.get(URL_CONFIG, respond));
    expect(await failure(getConfig())).toMatchObject({ kind: 'invalid' });
  });

  it('reports no connection and slow answers differently', async () => {
    server.use(http.get(URL_CONFIG, () => HttpResponse.error()));
    expect(await failure(getConfig())).toMatchObject({ kind: 'offline' });
    server.use(
      http.get(URL_CONFIG, async () => {
        await delay(300);
        return HttpResponse.json(configBody);
      }),
    );
    expect(await failure(getConfig(20))).toMatchObject({ kind: 'timeout' });
  });

  it('passes on a cancel from the screen instead of calling it offline', async () => {
    server.use(
      http.get(URL_CONFIG, async () => {
        await delay(300);
        return HttpResponse.json(configBody);
      }),
    );
    const controller = new AbortController();
    const request = createApi(ORIGIN).GET('/api/v1/config', { signal: controller.signal });
    setTimeout(() => controller.abort(), 10);
    expect(await failure(request)).not.toBeInstanceOf(ApiError);
  });

  it('returns page information', async () => {
    const meta = { page: 1, pageSize: 24, total: 0, totalPages: 1 };
    server.use(
      http.get(`${ORIGIN}/api/v1/wallpapers`, () => HttpResponse.json({ data: [], meta })),
    );
    await expect(
      unwrapPage(createApi(ORIGIN).GET('/api/v1/wallpapers'), z.array(z.unknown())),
    ).resolves.toEqual({ data: [], meta });
  });
});
