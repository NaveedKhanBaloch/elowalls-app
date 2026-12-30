import type { ExpoConfig } from 'expo/config';

import { type AppEnv, resolvePublicEnv } from './src/config/env.ts';
import { colors } from './src/theme/tokens.ts';

const publicEnv = resolvePublicEnv(process.env);

const variants: Record<AppEnv, { name: string; id: string; scheme: string }> = {
  development: { name: 'Elowalls Dev', id: 'com.elowalls.app.dev', scheme: 'elowalls-dev' },
  preview: { name: 'Elowalls Preview', id: 'com.elowalls.app.preview', scheme: 'elowalls-preview' },
  production: { name: 'Elowalls', id: 'com.elowalls.app', scheme: 'elowalls' },
};
const variant = variants[publicEnv.appEnv];

const config: ExpoConfig = {
  name: variant.name,
  slug: 'elowalls',
  version: '0.1.0',
  scheme: variant.scheme,
  orientation: 'portrait',
  userInterfaceStyle: 'dark',
  backgroundColor: colors.bg,
  platforms: ['android', 'ios'],
  android: { package: variant.id },
  ios: { bundleIdentifier: variant.id, supportsTablet: false },
  plugins: [
    'expo-router',
    'expo-font',
    ['expo-splash-screen', { backgroundColor: colors.bg }],
    '@sentry/react-native/expo',
  ],
  experiments: { typedRoutes: true },
  // Public values only: anything here can be read from the installed app.
  extra: { publicEnv },
};

export default config;
