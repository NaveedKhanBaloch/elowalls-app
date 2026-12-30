import { Pressable, View } from 'react-native';

import { Text } from './text';

type PlanCardProps = {
  name: string;
  detail: string;
  /** Exactly as the store returns it, already in the buyer's currency. */
  price: string;
  tag?: string;
  selected: boolean;
  onSelect: () => void;
};

export function PlanCard({ name, detail, price, tag, selected, onSelect }: PlanCardProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={[name, tag, price, detail].filter(Boolean).join(', ')}
      accessibilityState={{ checked: selected }}
      onPress={onSelect}
      className={`rounded-card active:opacity-80 ${
        selected
          ? 'min-h-74 border-2 border-primary bg-primary-soft'
          : 'min-h-72 border border-border bg-surface'
      } flex-row items-center gap-12 px-16 py-12`}
    >
      <View
        className={`size-20 rounded-pill ${selected ? 'bg-primary' : 'border-2 border-text-muted'}`}
      />
      <View className="flex-1 gap-2">
        <View className="flex-row flex-wrap items-center gap-8">
          <Text variant="title-sm">{name}</Text>
          {tag && (
            <View className="rounded-pill bg-primary px-8 py-3">
              <Text variant="label-sm" tone="on-primary">
                {tag}
              </Text>
            </View>
          )}
        </View>
        <Text variant="body-sm" tone="muted">
          {detail}
        </Text>
      </View>
      <Text variant="title-sm">{price}</Text>
    </Pressable>
  );
}
