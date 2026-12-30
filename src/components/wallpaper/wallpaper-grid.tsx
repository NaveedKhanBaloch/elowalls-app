import { FlashList } from '@shopify/flash-list';
import type { ReactElement } from 'react';
import { RefreshControl, View } from 'react-native';

import { Loading, Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/states';
import { colors, layout } from '@/theme/tokens';

import { TILE_RATIO, WallpaperTile, type WallpaperTileProps } from './wallpaper-tile';

export type GridItem = Omit<WallpaperTileProps, 'onPress' | 'onToggleSave'> & { id: string };

const HALF_GAP = layout.gridGap / 2;

function SkeletonGrid({ rows }: { rows: number }) {
  return (
    <Loading>
      {Array.from({ length: rows }, (_, row) => (
        <View key={row} className="flex-row">
          {[0, 1].map((column) => (
            <View key={column} className="flex-1 px-6 pb-12">
              <Skeleton style={{ aspectRatio: TILE_RATIO }} />
            </View>
          ))}
        </View>
      ))}
    </Loading>
  );
}

type WallpaperGridProps = {
  items: readonly GridItem[];
  status: 'loading' | 'error' | 'ready';
  onOpen: (id: string) => void;
  onToggleSave: (id: string) => void;
  /** Shown when there is nothing to list. */
  empty: ReactElement;
  errorMessage?: string;
  onRetry: () => void;
  header?: ReactElement;
  refreshing?: boolean;
  onRefresh?: () => void;
  onEndReached?: () => void;
  loadingMore?: boolean;
  topSpace?: number;
  bottomSpace?: number;
};

/** The two-column grid with its loading, empty and error states. */
export function WallpaperGrid({
  items,
  status,
  onOpen,
  onToggleSave,
  empty,
  errorMessage = 'Please try again.',
  onRetry,
  header,
  refreshing = false,
  onRefresh,
  onEndReached,
  loadingMore = false,
  topSpace = 0,
  bottomSpace = 0,
}: WallpaperGridProps) {
  const placeholder =
    status === 'loading' ? (
      <SkeletonGrid rows={2} />
    ) : status === 'error' ? (
      <ErrorState message={errorMessage} onRetry={onRetry} />
    ) : (
      empty
    );
  return (
    <FlashList
      data={items}
      numColumns={2}
      keyExtractor={(item) => item.id}
      renderItem={({ item: { id, ...tile } }) => (
        <View className="px-6 pb-12">
          <WallpaperTile
            {...tile}
            onPress={() => onOpen(id)}
            onToggleSave={() => onToggleSave(id)}
          />
        </View>
      )}
      ListHeaderComponent={header ? <View className="px-6">{header}</View> : null}
      ListEmptyComponent={placeholder}
      ListFooterComponent={loadingMore && items.length > 0 ? <SkeletonGrid rows={1} /> : null}
      onEndReached={onEndReached}
      onEndReachedThreshold={1}
      refreshControl={
        onRefresh && (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
            progressBackgroundColor={colors.surface}
          />
        )
      }
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingHorizontal: layout.margin - HALF_GAP,
        paddingTop: topSpace,
        paddingBottom: bottomSpace,
      }}
    />
  );
}
