import '../global.css';

import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { useFonts } from 'expo-font';
import { DarkTheme, SplashScreen, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { ApiProvider } from '@/api/provider';
import { ToastProvider } from '@/components/ui/toast';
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
    <GestureHandlerRootView style={styles.fill}>
      <ApiProvider>
        <ThemeProvider value={theme}>
          <StatusBar style="light" />
          {/* The toast is outside the sheets, so a message still shows while one is open. */}
          <ToastProvider>
            <BottomSheetModalProvider>
              <Stack screenOptions={{ headerShown: false }} />
            </BottomSheetModalProvider>
          </ToastProvider>
        </ThemeProvider>
      </ApiProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
