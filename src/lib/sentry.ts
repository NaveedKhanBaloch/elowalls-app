import * as Sentry from '@sentry/react-native';

import { config } from '@/config';

import { scrub } from './scrub';

/** Does nothing until a DSN is configured. */
export function initSentry(): void {
  if (!config.sentryDsn) return;
  Sentry.init({
    dsn: config.sentryDsn,
    environment: config.appEnv,
    sendDefaultPii: false,
    attachScreenshot: false,
    tracesSampleRate: config.isProduction ? 0.1 : 0,
    beforeSend: ({ user: _user, ...event }) => scrub(event),
    beforeSendTransaction: ({ user: _user, ...event }) => scrub(event),
    beforeBreadcrumb: (crumb) => scrub(crumb),
  });
}

export function reportError(error: unknown): void {
  if (config.sentryDsn) Sentry.captureException(error);
  else if (__DEV__) console.warn(error);
}
