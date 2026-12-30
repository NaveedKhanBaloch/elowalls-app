import type { PropsWithChildren } from 'react';
import { ScrollView, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Temporary page for tabs that are built in Phase 3. */
export function PlaceholderScreen({ title, children }: PropsWithChildren<{ title: string }>) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      className="flex-1 bg-bg"
      contentContainerClassName="gap-22 px-20 pb-24"
      contentContainerStyle={{ paddingTop: insets.top + 8 }}
    >
      <Text accessibilityRole="header" className="font-display text-display-md text-text">
        {title}
      </Text>
      {children ?? (
        <Text className="font-sans text-body text-text-muted">This screen comes in Phase 3.</Text>
      )}
    </ScrollView>
  );
}
