import { View } from 'react-native';

import { Button } from './button';
import { Icon, type IconName } from './icon';
import { Text } from './text';

type StateProps = {
  icon: IconName;
  title: string;
  message?: string;
  action?: { label: string; onPress: () => void; loading?: boolean };
};

export function EmptyState({ icon, title, message, action }: StateProps) {
  return (
    <View className="items-center gap-12 px-20 py-40">
      <View className="size-72 items-center justify-center rounded-pill bg-primary-soft">
        <Icon name={icon} size={28} color="primary" />
      </View>
      <Text accessibilityRole="header" variant="title-lg" className="text-center">
        {title}
      </Text>
      {message && (
        <Text tone="muted" className="max-w-300 text-center">
          {message}
        </Text>
      )}
      {action && (
        <View className="pt-10">
          <Button {...action} />
        </View>
      )}
    </View>
  );
}

type ErrorStateProps = {
  title?: string;
  message: string;
  onRetry: () => void;
  retrying?: boolean;
};

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
  retrying,
}: ErrorStateProps) {
  return (
    <View accessibilityLiveRegion="polite">
      <EmptyState
        icon="alert"
        title={title}
        message={message}
        action={{ label: 'Try again', onPress: onRetry, loading: retrying }}
      />
    </View>
  );
}

export function OfflineBanner() {
  return (
    <View
      accessible
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      className="flex-row items-center justify-center gap-8 bg-surface-2 px-20 py-8"
    >
      <Icon name="offline" size={16} color="warning" />
      <Text variant="body-sm" className="shrink">
        You’re offline. Showing saved content.
      </Text>
    </View>
  );
}
