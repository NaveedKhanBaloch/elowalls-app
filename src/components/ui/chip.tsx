import { Pressable } from 'react-native';

import { Icon } from './icon';
import { Text } from './text';

type ChipProps = {
  label: string;
  onPress: () => void;
  selected?: boolean;
  /** An active filter: shows a cross, and pressing it removes the filter. */
  removable?: boolean;
};

export function Chip({ label, onPress, selected = false, removable = false }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={removable ? `Remove filter ${label}` : label}
      accessibilityState={removable ? undefined : { selected }}
      hitSlop={{ top: 5, bottom: 5, left: 4, right: 4 }}
      onPress={onPress}
      className={`flex-row items-center gap-6 rounded-pill border px-18 py-10 active:opacity-70 ${
        selected ? 'border-text bg-text' : 'border-border bg-glass'
      }`}
    >
      <Text variant="label" tone={selected ? 'on-primary' : 'text'}>
        {label}
      </Text>
      {removable && <Icon name="close" size={14} color={selected ? 'on-primary' : 'text'} />}
    </Pressable>
  );
}
