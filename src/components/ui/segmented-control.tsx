import { Pressable, View } from 'react-native';

import { haptic } from '@/lib/haptics';

import { Glass } from './glass';
import { Text } from './text';

type SegmentedControlProps<T extends string> = {
  /** What is being chosen, for screen readers. */
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  blur?: boolean;
};

export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  blur,
}: SegmentedControlProps<T>) {
  return (
    <Glass blur={blur} radius={999} style={{ width: '100%', maxWidth: 310, padding: 4 }}>
      <View accessibilityRole="radiogroup" accessibilityLabel={label} className="flex-row">
        {options.map((o) => {
          const selected = o.value === value;
          return (
            <Pressable
              key={o.value}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              hitSlop={{ top: 8, bottom: 8 }}
              onPress={() => {
                if (selected) return;
                haptic('select');
                onChange(o.value);
              }}
              className={`min-h-32 flex-1 items-center justify-center rounded-pill px-4 ${selected ? 'bg-text' : ''}`}
            >
              <Text
                variant="label-sm"
                tone={selected ? 'on-primary' : 'text'}
                numberOfLines={2}
                className="text-center"
              >
                {o.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </Glass>
  );
}
