import { Children, type PropsWithChildren } from 'react';
import { Pressable, View } from 'react-native';

import { Icon, type IconName } from './icon';
import { Text } from './text';

type ListRowProps = {
  label: string;
  onPress: () => void;
  icon?: IconName;
  value?: string;
  tone?: 'text' | 'danger';
};

export function ListRow({ label, onPress, icon, value, tone = 'text' }: ListRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={value ? `${label}, ${value}` : label}
      onPress={onPress}
      className="min-h-56 flex-row items-center gap-12 px-18 py-10 active:bg-surface-2"
    >
      {icon && <Icon name={icon} color={tone === 'danger' ? 'danger' : 'text-muted'} />}
      <Text tone={tone} className="flex-1">
        {label}
      </Text>
      {value && (
        <Text variant="body-sm" tone="muted" className="shrink text-right">
          {value}
        </Text>
      )}
      {tone !== 'danger' && <Icon name="forward" size={18} color="text-muted" />}
    </Pressable>
  );
}

/** Rows on one rounded surface with lines between them. */
export function ListGroup({ children }: PropsWithChildren) {
  return (
    <View className="overflow-hidden rounded-card bg-surface">
      {Children.toArray(children).map((row, i) => (
        <View key={i} className={i > 0 ? 'border-t border-border' : ''}>
          {row}
        </View>
      ))}
    </View>
  );
}
