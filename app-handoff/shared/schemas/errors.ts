// Copied from website repo 44e0fd0ee8f0d0b15ba85c036cdb95240dcf7ca9 on 2026-12-30. Source of truth is the website; re-export, don't edit.
import { z } from "zod";

export const ERROR_CODES = {
  bad_request: 400,
  validation_error: 422,
  unauthorized: 401,
  forbidden: 403,
  not_found: 404,
  conflict: 409,
  gone: 410,
  payload_too_large: 413,
  unsupported_media_type: 415,
  rate_limited: 429,
  internal_error: 500,
  service_unavailable: 503,
} as const;

export type ErrorCode = keyof typeof ERROR_CODES;

/** The one error shape every API response uses. */
export const errorBodySchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.unknown().optional(),
    requestId: z.string().optional(),
  }),
});
export type ErrorBody = z.infer<typeof errorBodySchema>;

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly details: unknown;
  /** Safe to show to the client. Internal errors are replaced with a generic message. */
  readonly expose: boolean;

  constructor(code: ErrorCode, message: string, details?: unknown) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = ERROR_CODES[code];
    this.details = details;
    this.expose = this.status < 500;
  }
}

/** Convert anything thrown into the public error body + status. Never leaks internals. */
export function toErrorResponse(
  err: unknown,
  requestId?: string,
): { status: number; body: ErrorBody } {
  if (err instanceof AppError) {
    return {
      status: err.status,
      body: {
        error: {
          code: err.code,
          message: err.expose ? err.message : "Something went wrong.",
          ...(err.expose && err.details !== undefined ? { details: err.details } : {}),
          ...(requestId ? { requestId } : {}),
        },
      },
    };
  }
  if (err instanceof z.ZodError) {
    return {
      status: 422,
      body: {
        error: {
          code: "validation_error",
          message: "Some fields are invalid.",
          details: err.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
          ...(requestId ? { requestId } : {}),
        },
      },
    };
  }
  return {
    status: 500,
    body: {
      error: {
        code: "internal_error",
        message: "Something went wrong.",
        ...(requestId ? { requestId } : {}),
      },
    },
  };
}
