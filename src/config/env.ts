/** Pure environment rules, shared by app.config.ts (Node) and the app. No Expo imports here. */
export const APP_ENVS = ['development', 'preview', 'production'] as const;
export type AppEnv = (typeof APP_ENVS)[number];

export const PRODUCTION_ORIGIN = 'https://elowalls.com';
const LOCAL_API_PORT = 3000;

export interface PublicEnv {
  appEnv: AppEnv;
  /**
   * Missing only in development, where the address depends on the device.
   * Never null: Expo Go receives null as an empty object.
   */
  apiOrigin?: string;
  sentryDsn?: string;
}

export function parseAppEnv(value: string | undefined): AppEnv {
  if (!value) return 'development';
  const found = APP_ENVS.find((e) => e === value);
  if (!found) throw new Error(`APP_ENV must be one of ${APP_ENVS.join(', ')}. Got "${value}".`);
  return found;
}

/** Accepts "https://host" only: a path would produce /api/v1/api/v1. */
export function parseOrigin(value: string, allowHttp: boolean): string {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error('EXPO_PUBLIC_API_ORIGIN is not a valid URL.');
  }
  if (url.username || url.password) {
    throw new Error('EXPO_PUBLIC_API_ORIGIN must not contain a username or password.');
  }
  if (url.pathname !== '/' || url.search || url.hash) {
    throw new Error('EXPO_PUBLIC_API_ORIGIN must be an origin only, without /api/v1.');
  }
  if (url.protocol !== 'https:' && !(allowHttp && url.protocol === 'http:')) {
    throw new Error('EXPO_PUBLIC_API_ORIGIN must use https.');
  }
  return `${url.protocol}//${url.host}`;
}

export function resolvePublicEnv(vars: Record<string, string | undefined>): PublicEnv {
  const appEnv = parseAppEnv(vars.APP_ENV);
  const custom = vars.EXPO_PUBLIC_API_ORIGIN?.trim();
  const dsn = vars.EXPO_PUBLIC_SENTRY_DSN?.trim();
  const sentry = dsn ? { sentryDsn: dsn } : {};

  if (appEnv === 'production') {
    // A leftover staging address in .env.local must never reach production.
    return { appEnv, apiOrigin: PRODUCTION_ORIGIN, ...sentry };
  }
  if (appEnv === 'preview') {
    if (!custom) {
      throw new Error(
        'APP_ENV=preview needs EXPO_PUBLIC_API_ORIGIN (the staging address). It never falls back to production.',
      );
    }
    const apiOrigin = parseOrigin(custom, false);
    if (/^(www\.)?elowalls\.com$/.test(new URL(apiOrigin).hostname)) {
      throw new Error('APP_ENV=preview must not point at production.');
    }
    return { appEnv, apiOrigin, ...sentry };
  }
  return { appEnv, ...(custom ? { apiOrigin: parseOrigin(custom, true) } : {}), ...sentry };
}

/**
 * Where the website runs during development. A phone cannot reach "localhost" on the Mac,
 * so use the address it already uses for the Expo dev server.
 */
export function developmentOrigin(devServerHost: string | undefined, platform: string): string {
  const host = devServerHost?.split(':')[0];
  const isLan =
    host && host !== 'localhost' && host !== '127.0.0.1' && !host.endsWith('.exp.direct');
  if (isLan) return `http://${host}:${LOCAL_API_PORT}`;
  return `http://${platform === 'android' ? '10.0.2.2' : 'localhost'}:${LOCAL_API_PORT}`;
}
