import type { PropsWithChildren } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useNavSpace } from '@/components/ui/bottom-nav';
import { PageGlow } from '@/components/ui/page-glow';
import { Text } from '@/components/ui/text';

/** Temporary page for tabs that are built in Phase 3. */
export function PlaceholderScreen({ title, children }: PropsWithChildren<{ title: string }>) {
  const insets = useSafeAreaInsets();
  const navSpace = useNavSpace();
  return (
    <View className="flex-1 bg-bg">
      <PageGlow />
      <ScrollView
        contentContainerClassName="gap-22 px-20"
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: navSpace }}
      >
        <Text accessibilityRole="header" variant="display-md">
          {title}
        </Text>
        {children ?? <Text tone="muted">This screen comes in Phase 3.</Text>}
      </ScrollView>
    </View>
  );
}
