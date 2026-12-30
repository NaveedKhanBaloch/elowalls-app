import { errorBodySchema } from '@handoff/shared/schemas/errors';

/**
 * offline: no answer. timeout: too slow. http: the server refused.
 * invalid: the server answered with something that does not match the contract.
 */
export type ApiErrorKind = 'offline' | 'timeout' | 'http' | 'invalid';

export class ApiError extends Error {
  override readonly name = 'ApiError';
  constructor(
    readonly kind: ApiErrorKind,
    message: string,
    readonly status?: number,
    /** Server code such as "not_found". Undefined for proxy and framework errors. */
    readonly code?: string,
    readonly requestId?: string,
    readonly retryAfterMs?: number,
  ) {
    super(message);
  }
}

function parseRetryAfter(value: string | null): number | undefined {
  if (!value) return undefined;
  const seconds = Number(value);
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);
  const at = Date.parse(value);
  return Number.isNaN(at) ? undefined : Math.max(0, at - Date.now());
}

/** `body` may be the JSON envelope, HTML from a proxy, or nothing. */
export function httpError(response: Response, body: unknown): ApiError {
  const parsed = errorBodySchema.safeParse(body);
  const error = parsed.success ? parsed.data.error : undefined;
  return new ApiError(
    'http',
    error?.message ?? `Request failed (${response.status}).`,
    response.status,
    error?.code,
    error?.requestId ?? response.headers.get('x-request-id') ?? undefined,
    parseRetryAfter(response.headers.get('retry-after')),
  );
}
