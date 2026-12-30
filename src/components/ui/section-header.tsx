import { Pressable, View } from 'react-native';

import { Text } from './text';

type SectionHeaderProps = {
  title: string;
  size?: 'lg' | 'sm';
  /** Both or neither. The label is read together with the title: "See all, Categories". */
  action?: { label: string; onPress: () => void };
};

export function SectionHeader({ title, size = 'lg', action }: SectionHeaderProps) {
  return (
    <View className="flex-row items-center justify-between gap-12">
      <Text
        accessibilityRole="header"
        variant={size === 'lg' ? 'title-lg' : 'title-sm'}
        className="shrink"
      >
        {title}
      </Text>
      {action && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${action.label}, ${title}`}
          hitSlop={{ top: 15, bottom: 15, left: 12, right: 12 }}
          onPress={action.onPress}
          className="active:opacity-70"
        >
          <Text variant="label" tone="primary">
            {action.label}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
