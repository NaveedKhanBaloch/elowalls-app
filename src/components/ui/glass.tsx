import { BlurTargetView, BlurView } from 'expo-blur';
import {
  type ComponentRef,
  createContext,
  type PropsWithChildren,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  AccessibilityInfo,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';

import { colors } from '@/theme/tokens';

/** Android blurs a named view, and that view must not contain the glass itself. */
export type BlurTarget = ComponentRef<typeof View> | null;
const BlurTargetContext = createContext<BlurTarget>(null);
export const BlurTargetProvider = BlurTargetContext.Provider;

/** `content` is what gets blurred. `children` lie on top of it and may use blurred glass. */
export function BlurScope({ content, children }: PropsWithChildren<{ content: ReactNode }>) {
  const [target, setTarget] = useState<BlurTarget>(null);
  return (
    <View style={styles.fill}>
      <BlurTargetView ref={setTarget} style={styles.fill}>
        {content}
      </BlurTargetView>
      <BlurTargetProvider value={target}>{children}</BlurTargetProvider>
    </View>
  );
}

function useReduceTransparency() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    if (Platform.OS !== 'ios') return;
    AccessibilityInfo.isReduceTransparencyEnabled().then(setReduce, () => undefined);
    const sub = AccessibilityInfo.addEventListener('reduceTransparencyChanged', setReduce);
    return () => sub.remove();
  }, []);
  return reduce;
}

const SURFACE = {
  glass: { tint: colors.glass, solid: colors['surface-2'], intensity: 20 },
  nav: { tint: colors['nav-surface'], solid: colors.surface, intensity: 30 },
};

type GlassProps = PropsWithChildren<{
  surface?: keyof typeof SURFACE;
  /** Leave off inside scrolling lists: many live blurs are slow. */
  blur?: boolean;
  radius: number;
  style?: StyleProp<ViewStyle>;
}>;

export function Glass({ surface = 'glass', blur = false, radius, style, children }: GlassProps) {
  const target = useContext(BlurTargetContext);
  const blurTarget = useMemo(() => ({ current: target }), [target]);
  const reduce = useReduceTransparency();
  const { tint, solid, intensity } = SURFACE[surface];
  const canBlur = Platform.OS !== 'android' || (target !== null && Number(Platform.Version) >= 31);
  const color = { backgroundColor: reduce ? solid : tint };

  if (!blur || !canBlur || reduce) {
    return <View style={[styles.glass, { borderRadius: radius }, color, style]}>{children}</View>;
  }
  return (
    <View style={[styles.glass, { borderRadius: radius }, style]}>
      <BlurView
        testID="blur"
        tint="dark"
        intensity={intensity}
        blurMethod="dimezisBlurViewSdk31Plus"
        blurTarget={blurTarget}
        style={StyleSheet.absoluteFill}
      />
      <View style={[StyleSheet.absoluteFill, color]} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  glass: { overflow: 'hidden', borderWidth: 1, borderColor: colors['glass-stroke'] },
});
