import { Pressable, View } from 'react-native';

import { colors } from '@/theme/tokens';

import { Text } from './text';

type ColorDotProps = { name: string; hex: string; onPress: () => void; selected?: boolean };

/** `hex` is the colour itself, from the API, not a design token. */
export function ColorDot({ name, hex, onPress, selected = false }: ColorDotProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name}
      accessibilityState={{ selected }}
      hitSlop={{ left: 1, right: 1 }}
      onPress={onPress}
      className="min-w-46 items-center gap-6 active:opacity-70"
    >
      <View
        className="size-46 rounded-pill border-2"
        style={{
          backgroundColor: hex,
          borderColor: selected ? colors.primary : colors['glass-stroke'],
        }}
      />
      <Text variant="label-sm" tone={selected ? 'text' : 'muted'}>
        {name}
      </Text>
    </Pressable>
  );
}

/** The small row of colours on the detail sheet. Information only. */
export function Palette({ hexes }: { hexes: readonly string[] }) {
  if (hexes.length === 0) return null;
  return (
    <View accessible accessibilityLabel={`${hexes.length} main colours`} className="flex-row gap-8">
      {hexes.map((hex, i) => (
        <View
          key={`${hex}${i}`}
          className="size-18 rounded-pill border border-glass-stroke"
          style={{ backgroundColor: hex }}
        />
      ))}
    </View>
  );
}
