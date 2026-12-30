import { type PropsWithChildren, useEffect } from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { colors, radius } from '@/theme/tokens';

type SkeletonProps = { style: StyleProp<ViewStyle>; rounded?: keyof typeof radius };

export function Skeleton({ style, rounded = 'tile' }: SkeletonProps) {
  const still = useReducedMotion();
  const glow = useSharedValue(0);

  useEffect(() => {
    if (still) return;
    glow.set(
      withRepeat(withTiming(1, { duration: 900, easing: Easing.inOut(Easing.ease) }), -1, true),
    );
  }, [glow, still]);

  const pulse = useAnimatedStyle(() => ({ opacity: glow.get() }));
  return (
    <View
      style={[
        { borderRadius: radius[rounded], overflow: 'hidden', backgroundColor: colors.surface },
        style,
      ]}
    >
      <Animated.View
        style={[StyleSheet.absoluteFill, { backgroundColor: colors['surface-2'] }, pulse]}
      />
    </View>
  );
}

/** Wrap a group of skeletons, so a screen reader hears "Loading" once. */
export function Loading({ children }: PropsWithChildren) {
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Loading"
      accessibilityState={{ busy: true }}
    >
      {children}
    </View>
  );
}
