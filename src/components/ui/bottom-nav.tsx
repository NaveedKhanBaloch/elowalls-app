import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, layout, shadows } from '@/theme/tokens';

import { Glass } from './glass';
import { Icon, type IconName } from './icon';
import { MAX_FONT_SCALE, Text } from './text';

export type NavItem = { key: string; label: string; icon: IconName };

type BottomNavProps = {
  items: readonly NavItem[];
  activeKey: string;
  onPress: (key: string) => void;
  onLongPress?: (key: string) => void;
};

/** Room to leave under scrolling content, so the last row can move clear of the nav. */
export function useNavSpace() {
  return useSafeAreaInsets().bottom + layout.navGap + layout.navHeight + layout.margin;
}

const LABELS_WIDTH = 190; // all five labels at normal text size
const INNER_MARGINS = 2 * layout.margin + 2 * 14 + 2;

/** Large text on a narrow phone: less padding first, then a lower limit on the text size. */
export function navFit(width: number, fontScale: number, items: number) {
  const scale = Math.min(fontScale, MAX_FONT_SCALE);
  const room = width - INNER_MARGINS;
  const padding = room >= LABELS_WIDTH * scale + items * 20 ? 10 : 4;
  const maxScale = Math.max(
    1,
    Math.min(MAX_FONT_SCALE, (room - items * 2 * padding) / LABELS_WIDTH),
  );
  return { padding, maxScale };
}

export function BottomNav({ items, activeKey, onPress, onLongPress }: BottomNavProps) {
  const insets = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const { padding, maxScale } = navFit(width, fontScale, items.length);
  return (
    <View pointerEvents="box-none" className="absolute inset-x-0 bottom-0">
      <LinearGradient
        colors={[`${colors.bg}00`, colors.bg]}
        pointerEvents="none"
        style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 160 }}
      />
      <View
        style={{
          marginHorizontal: layout.margin,
          marginBottom: insets.bottom + layout.navGap,
          borderRadius: layout.navHeight / 2,
          boxShadow: shadows.nav,
        }}
      >
        <Glass blur surface="nav" radius={layout.navHeight / 2}>
          <View
            accessibilityRole="tablist"
            className="flex-row items-center justify-between px-14"
            style={{ minHeight: layout.navHeight - 2 }}
          >
            {items.map(({ key, label, icon }) => {
              const active = key === activeKey;
              return (
                <Pressable
                  key={key}
                  accessibilityRole="tab"
                  accessibilityLabel={label}
                  accessibilityState={{ selected: active }}
                  onPress={() => onPress(key)}
                  onLongPress={() => onLongPress?.(key)}
                  className={`min-h-58 min-w-48 items-center justify-center gap-4 rounded-pill py-8 ${
                    active ? 'bg-primary-soft' : 'active:opacity-70'
                  }`}
                  style={{ paddingHorizontal: padding }}
                >
                  <Icon name={icon} size={22} color={active ? 'primary' : 'text-muted'} />
                  <Text
                    variant="label-sm"
                    tone={active ? 'primary' : 'muted'}
                    numberOfLines={1}
                    maxFontSizeMultiplier={maxScale}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Glass>
      </View>
    </View>
  );
}
