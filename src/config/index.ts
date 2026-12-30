import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { developmentOrigin, parseAppEnv, type PublicEnv } from './env';

const extra = Constants.expoConfig?.extra as { publicEnv?: PublicEnv } | undefined;
if (!extra?.publicEnv) throw new Error('App config is missing. Start the app through Expo.');

/** Expo Go can deliver an empty value as an object, so only accept real text. */
const text = (value: unknown) => (typeof value === 'string' && value ? value : undefined);

const appEnv = parseAppEnv(text(extra.publicEnv.appEnv));
const apiOrigin = text(extra.publicEnv.apiOrigin);
if (!apiOrigin && appEnv !== 'development') throw new Error('The API address is missing.');

export const config = {
  appEnv,
  isProduction: appEnv === 'production',
  apiOrigin: apiOrigin ?? developmentOrigin(Constants.expoConfig?.hostUri, Platform.OS),
  sentryDsn: text(extra.publicEnv.sentryDsn),
} as const;
