import { View } from 'react-native';

import { ConnectionCard } from '@/components/connection-card';
import { PlaceholderScreen } from '@/components/placeholder-screen';
import { Text } from '@/components/ui/text';

export default function HomeScreen() {
  return (
    <PlaceholderScreen title="Elowalls">
      <View>
        <Text variant="display-lg">Wallpapers for</Text>
        <Text variant="display-lg-italic" tone="primary">
          your mood
        </Text>
      </View>
      <ConnectionCard />
    </PlaceholderScreen>
  );
}
