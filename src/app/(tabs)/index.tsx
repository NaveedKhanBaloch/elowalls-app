import { Text, View } from 'react-native';

import { ConnectionCard } from '@/components/connection-card';
import { PlaceholderScreen } from '@/components/placeholder-screen';

export default function HomeScreen() {
  return (
    <PlaceholderScreen title="Elowalls">
      <View>
        <Text className="font-display text-display-lg text-text">Wallpapers for</Text>
        <Text className="font-display-italic text-display-lg text-primary">your mood</Text>
      </View>
      <ConnectionCard />
    </PlaceholderScreen>
  );
}
