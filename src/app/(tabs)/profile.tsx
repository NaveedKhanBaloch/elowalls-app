import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useRef } from 'react';
import { Pressable } from 'react-native';

import { PlaceholderScreen } from '@/components/placeholder-screen';
import { Text } from '@/components/ui/text';
import { config } from '@/config';

const TAPS_TO_OPEN = 7;

export default function ProfileScreen() {
  const taps = useRef(0);
  const version = `Version ${Constants.expoConfig?.version ?? '?'}`;
  return (
    <PlaceholderScreen title="Profile">
      <Text tone="muted">This screen comes in Phase 3.</Text>
      <Pressable
        accessible={false}
        disabled={config.isProduction}
        onPress={() => {
          taps.current += 1;
          if (taps.current < TAPS_TO_OPEN) return;
          taps.current = 0;
          router.push('/dev/components');
        }}
        className="min-h-48 justify-center"
      >
        <Text variant="body-sm" tone="muted">
          {version}
        </Text>
      </Pressable>
    </PlaceholderScreen>
  );
}
