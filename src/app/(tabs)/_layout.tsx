import { Tabs } from 'expo-router';
import { useIsFocused } from 'expo-router/react-navigation';
import { BlurTargetView } from 'expo-blur';
import { type ComponentProps, type PropsWithChildren, useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';

import { BottomNav, type NavItem } from '@/components/ui/bottom-nav';
import { type BlurTarget, BlurTargetProvider } from '@/components/ui/glass';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

const ITEMS: readonly NavItem[] = [
  { key: 'index', label: 'Home', icon: 'home' },
  { key: 'explore', label: 'Explore', icon: 'explore' },
  { key: 'drops', label: 'Drops', icon: 'drops' },
  { key: 'saved', label: 'Saved', icon: 'heart' },
  { key: 'profile', label: 'Profile', icon: 'profile' },
];

function TabBar({ state, emitter, navigateToTab }: TabBarProps) {
  const active = state.routes[state.index];
  const keyOf = (name: string) => state.routes.find((r) => r.name === name)?.key;

  return (
    <BottomNav
      items={ITEMS}
      activeKey={active?.name ?? 'index'}
      onPress={(name) => {
        const target = keyOf(name);
        if (!target) return;
        // Screens listen for this event, for example to scroll to the top.
        const event = emitter.emit({ type: 'tabPress', target, canPreventDefault: true });
        if (target !== active?.key && !event.defaultPrevented) navigateToTab(target);
      }}
      onLongPress={(name) => {
        const target = keyOf(name);
        if (target) emitter.emit({ type: 'tabLongPress', target });
      }}
    />
  );
}

/** Reports the visible screen, because the nav blurs whichever tab is showing. */
function TabScreen({
  onVisible,
  children,
}: PropsWithChildren<{ onVisible: (view: BlurTarget) => void }>) {
  const [view, setView] = useState<BlurTarget>(null);
  const focused = useIsFocused();
  useEffect(() => {
    if (focused && view) onVisible(view);
  }, [focused, view, onVisible]);
  return (
    <BlurTargetView ref={setView} style={styles.fill}>
      {children}
    </BlurTargetView>
  );
}

export default function TabsLayout() {
  const [visible, setVisible] = useState<BlurTarget>(null);
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      screenLayout={({ children }) => <TabScreen onVisible={setVisible}>{children}</TabScreen>}
      tabBar={(props) => (
        <BlurTargetProvider value={visible}>
          <TabBar {...props} />
        </BlurTargetProvider>
      )}
    >
      {ITEMS.map(({ key, label }) => (
        <Tabs.Screen key={key} name={key} options={{ title: label }} />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
