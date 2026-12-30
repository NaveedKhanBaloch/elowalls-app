import { metaSchema } from '@handoff/shared/schemas/mobile-contracts';
import createClient from 'openapi-fetch';
import type { z } from 'zod';

import { ApiError, httpError } from './errors';
import type { paths } from './generated/schema';

export const TIMEOUT_MS = 15_000;

function isJson(text: string): boolean {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}

/** Adds a time limit that also covers reading the body, and keeps the caller's own cancel signal. */
function fetchWithTimeout(timeoutMs: number) {
  return async (request: Request): Promise<Response> => {
    const controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);
    const cancel = () => controller.abort();
    if (request.signal?.aborted) cancel();
    else request.signal?.addEventListener('abort', cancel);
    try {
      const response = await fetch(request, { signal: controller.signal });
      const text = await response.text();
      // A login or error page from a proxy can arrive with status 200.
      if (response.ok && !isJson(text)) {
        throw new ApiError('invalid', 'Unexpected answer from the server.', response.status);
      }
      return new Response(response.status === 204 ? null : text, {
        status: response.status,
        headers: response.headers,
      });
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (timedOut) throw new ApiError('timeout', 'The server took too long to answer.');
      if (request.signal?.aborted) throw error;
      throw new ApiError('offline', 'Could not reach the server.');
    } finally {
      clearTimeout(timer);
      request.signal?.removeEventListener('abort', cancel);
    }
  };
}

/** `origin` has no path: the generated paths already contain /api/v1. */
export function createApi(origin: string, timeoutMs = TIMEOUT_MS) {
  return createClient<paths>({
    baseUrl: origin,
    fetch: fetchWithTimeout(timeoutMs),
    // The session is added by hand in Phase 5; never let the system send cookies by itself.
    credentials: 'omit',
    headers: { Accept: 'application/json' },
  });
}
export type Api = ReturnType<typeof createApi>;

interface RawResult {
  data?: unknown;
  error?: unknown;
  response: Response;
}

function envelope(result: RawResult): Record<string, unknown> {
  const { response, data } = result;
  if (!response.ok) throw httpError(response, result.error);
  if (data && typeof data === 'object' && 'data' in data) return data as Record<string, unknown>;
  throw new ApiError('invalid', 'Unexpected answer from the server.', response.status);
}

function parseWith<S extends z.ZodType>(schema: S, value: unknown, status: number): z.output<S> {
  const parsed = schema.safeParse(value);
  if (parsed.success) return parsed.data;
  const where = parsed.error.issues[0]?.path.join('.') || 'data';
  throw new ApiError('invalid', `Unexpected answer from the server (${where}).`, status);
}

/** Checks and returns the `data` part of a response. */
export async function unwrap<S extends z.ZodType>(
  request: Promise<RawResult>,
  schema: S,
): Promise<z.output<S>> {
  const result = await request;
  return parseWith(schema, envelope(result).data, result.response.status);
}

/** Same, for lists that come with page information. */
export async function unwrapPage<S extends z.ZodType>(request: Promise<RawResult>, schema: S) {
  const result = await request;
  const body = envelope(result);
  return {
    data: parseWith(schema, body.data, result.response.status),
    meta: parseWith(metaSchema, body.meta, result.response.status),
  };
}
