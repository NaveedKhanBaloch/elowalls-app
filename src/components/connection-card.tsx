import { View } from 'react-native';

import { useAppConfig } from '@/api/config-query';
import { ApiError } from '@/api/errors';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { config } from '@/config';

function describe(error: unknown): string {
  if (!(error instanceof ApiError)) return 'Something went wrong.';
  if (error.kind === 'offline') return `Could not reach ${config.apiOrigin}.`;
  return error.message;
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View accessible className="flex-row justify-between gap-12">
      <Text variant="body-sm" tone="muted">
        {label}
      </Text>
      <Text variant="label" className="shrink text-right">
        {value}
      </Text>
    </View>
  );
}

/** Phase 1 proof that the phone reads the real API. Removed when Home is built in Phase 3. */
export function ConnectionCard() {
  const { data, error, isFetching, isPaused, refetch } = useAppConfig();
  const status = isFetching
    ? 'Checking…'
    : error
      ? 'Not connected'
      : isPaused
        ? 'Offline'
        : data
          ? 'Connected'
          : 'Waiting';

  return (
    <View className="gap-12 rounded-card border border-border bg-surface p-20">
      <Text accessibilityLiveRegion="polite" variant="title-lg">
        {status}
      </Text>
      <Row label="Environment" value={config.appEnv} />
      <Row label="Server" value={config.apiOrigin.replace(/^https?:\/\//, '')} />
      {data && (
        <>
          <Row label="Minimum version" value={String(data.minimumVersion)} />
          <Row label="Ad placements" value={data.placements.join(', ') || 'none'} />
        </>
      )}
      {error && (
        <Text variant="body-sm" tone="danger">
          {describe(error)}
        </Text>
      )}
      <Button label="Check again" loading={isFetching} onPress={() => void refetch()} />
    </View>
  );
}
