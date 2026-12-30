import '../global.css';

import { useFonts } from 'expo-font';
import { DarkTheme, SplashScreen, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { ApiProvider } from '@/api/provider';
import { initSentry, reportError } from '@/lib/sentry';
import { fontFiles } from '@/theme/fonts';
import { colors } from '@/theme/tokens';

initSentry();
void SplashScreen.preventAutoHideAsync();

const theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.bg,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
    primary: colors.primary,
  },
};

export default function RootLayout() {
  const [loaded, error] = useFonts(fontFiles);
  const ready = loaded || error !== null;

  useEffect(() => {
    if (error) reportError(error);
    // Without the brand fonts the app is still usable, so never block on them.
    if (ready) void SplashScreen.hideAsync();
  }, [ready, error]);

  if (!ready) return null;

  return (
    <ApiProvider>
      <ThemeProvider value={theme}>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false }} />
      </ThemeProvider>
    </ApiProvider>
  );
}
