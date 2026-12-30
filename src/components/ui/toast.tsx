import {
  createContext,
  type PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { AccessibilityInfo, Platform, Pressable, View } from 'react-native';
import Animated, { FadeInDown, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { layout, shadows } from '@/theme/tokens';

import { Glass } from './glass';
import { Text } from './text';

const VISIBLE_MS = 4000;

type ToastContent = { message: string; action?: { label: string; onPress: () => void } };

const ToastContext = createContext<((toast: ToastContent) => void) | null>(null);

/** Returns a function that shows a short message above the bottom nav. */
export function useToast() {
  const show = useContext(ToastContext);
  if (!show) throw new Error('useToast needs a ToastProvider above it.');
  return show;
}

/** One message at a time: a new one replaces the old one. */
export function ToastProvider({ children }: PropsWithChildren) {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<(ToastContent & { id: number }) | null>(null);
  const nextId = useRef(0);

  const show = useCallback((content: ToastContent) => {
    nextId.current += 1;
    setToast({ ...content, id: nextId.current });
    // Android reads it through the live region below.
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(content.message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;
    const hide = (ms: number) => {
      if (!cancelled) timer = setTimeout(() => setToast(null), ms);
    };
    // Android lets people ask for more time to read messages.
    AccessibilityInfo.getRecommendedTimeoutMillis(VISIBLE_MS).then(hide, () => hide(VISIBLE_MS));
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [toast]);

  const bottom = insets.bottom + layout.navGap + layout.navHeight + 12;
  return (
    <ToastContext.Provider value={show}>
      {children}
      {toast && (
        <View
          pointerEvents="box-none"
          className="absolute inset-x-20 items-center"
          style={{ bottom }}
        >
          <Animated.View
            key={toast.id}
            entering={FadeInDown.duration(200)}
            exiting={FadeOut.duration(150)}
            accessibilityLiveRegion="polite"
            style={{ borderRadius: 26, boxShadow: shadows.nav }}
          >
            <Glass surface="nav" radius={26}>
              <View className="min-h-50 flex-row items-center gap-12 px-20">
                <Text variant="label" className="shrink py-14">
                  {toast.message}
                </Text>
                {toast.action && (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => {
                      toast.action?.onPress();
                      setToast(null);
                    }}
                    className="min-h-48 min-w-48 items-center justify-center active:opacity-70"
                  >
                    <Text variant="label" tone="primary">
                      {toast.action.label}
                    </Text>
                  </Pressable>
                )}
              </View>
            </Glass>
          </Animated.View>
        </View>
      )}
    </ToastContext.Provider>
  );
}
