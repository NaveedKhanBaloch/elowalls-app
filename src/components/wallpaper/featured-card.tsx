import { Pressable, View } from 'react-native';

import { Text } from '@/components/ui/text';

import { Art, type ArtProps } from './art';

const KIND = {
  drop: { overline: "Today's drop", action: 'View drop' },
  collection: { overline: 'Collection', action: 'View collection' },
  pack: { overline: 'Pack', action: 'View pack' },
};

type FeaturedCardProps = ArtProps & {
  kind: keyof typeof KIND;
  title: string;
  detail?: string;
  onPress: () => void;
};

export function FeaturedCard({ kind, title, detail, onPress, ...art }: FeaturedCardProps) {
  const { overline, action } = KIND[kind];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[overline, title, detail].filter(Boolean).join(', ')}
      accessibilityHint={action}
      onPress={onPress}
      className="min-h-188 w-300 justify-end gap-6 overflow-hidden rounded-sheet bg-surface p-20 active:opacity-80"
    >
      <Art {...art} scrim="featured" />
      <Text variant="overline" tone="primary">
        {overline}
      </Text>
      <Text variant="display-md" numberOfLines={2}>
        {title}
      </Text>
      {detail && (
        <Text variant="body-sm" tone="muted" numberOfLines={1}>
          {detail}
        </Text>
      )}
      <View className="self-start rounded-pill bg-primary px-14 py-8">
        <Text variant="label-sm" tone="on-primary">
          {action}
        </Text>
      </View>
    </Pressable>
  );
}
