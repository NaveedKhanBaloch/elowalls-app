import { Link } from 'expo-router';
import { Text, View } from 'react-native';

export default function NotFoundScreen() {
  return (
    <View className="flex-1 items-center justify-center gap-12 bg-bg px-24">
      <Text accessibilityRole="header" className="font-display text-display-md text-text">
        Page not found
      </Text>
      <Link href="/" className="p-14 font-semibold text-title-sm text-primary">
        Go to Home
      </Link>
    </View>
  );
}
