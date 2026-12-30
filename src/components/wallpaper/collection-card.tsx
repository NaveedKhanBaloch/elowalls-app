import { Pressable, View } from 'react-native';

import { Text } from '@/components/ui/text';

import { Art, type ArtProps } from './art';

type CollectionCardProps = ArtProps & { name: string; detail?: string; onPress: () => void };

/** For categories and collections. Fills the width it is given. */
export function CollectionCard({ name, detail, onPress, ...art }: CollectionCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[name, detail].filter(Boolean).join(', ')}
      onPress={onPress}
      className="h-170 overflow-hidden rounded-card bg-surface active:opacity-80"
    >
      <Art {...art} scrim="tile" />
      <View className="absolute inset-x-14 bottom-14 gap-2">
        <Text variant="title-sm" numberOfLines={2}>
          {name}
        </Text>
        {detail && (
          <Text variant="label-sm" tone="muted" numberOfLines={1}>
            {detail}
          </Text>
        )}
      </View>
    </Pressable>
  );
}
