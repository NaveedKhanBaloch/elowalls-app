import { Pressable, View } from 'react-native';

import { Badge, knownTier, tierLabel } from '@/components/ui/badge';
import { IconButton } from '@/components/ui/icon-button';
import { Text } from '@/components/ui/text';

import { Art, type ArtProps } from './art';

export const TILE_RATIO = 176 / 312;

export type WallpaperTileProps = ArtProps & {
  title: string;
  /** Second line, usually the category. */
  meta?: string;
  tier: string;
  saved: boolean;
  onPress: () => void;
  onToggleSave: () => void;
};

/** Fills the width it is given. */
export function WallpaperTile({
  title,
  meta,
  tier,
  saved,
  onPress,
  onToggleSave,
  ...art
}: WallpaperTileProps) {
  const known = knownTier(tier);
  return (
    <View className="overflow-hidden rounded-tile bg-surface" style={{ aspectRatio: TILE_RATIO }}>
      {/* The heart is beside this button, not inside it, so screen readers can reach both. */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={[title, meta, known && tierLabel[known]].filter(Boolean).join(', ')}
        onPress={onPress}
        className="absolute inset-0 active:opacity-80"
      >
        <Art {...art} scrim="tile" />
        <View className="absolute left-10 top-10">
          <Badge tier={tier} />
        </View>
        <View className="absolute inset-x-14 bottom-14 gap-2">
          <Text variant="title-sm" numberOfLines={2}>
            {title}
          </Text>
          {meta && (
            <Text variant="label-sm" tone="muted" numberOfLines={1}>
              {meta}
            </Text>
          )}
        </View>
      </Pressable>
      <View className="absolute right-10 top-10">
        <IconButton
          icon="heart"
          size={36}
          active={saved}
          label={saved ? `Remove ${title} from saved` : `Save ${title}`}
          onPress={onToggleSave}
        />
      </View>
    </View>
  );
}
