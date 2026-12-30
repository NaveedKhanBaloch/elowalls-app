import { Pressable, Text, View } from 'react-native';

import { useAppConfig } from '@/api/config-query';
import { ApiError } from '@/api/errors';
import { config } from '@/config';

function describe(error: unknown): string {
  if (!(error instanceof ApiError)) return 'Something went wrong.';
  if (error.kind === 'offline') return `Could not reach ${config.apiOrigin}.`;
  return error.message;
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View accessible className="flex-row justify-between gap-12">
      <Text className="font-sans text-body-sm text-text-muted">{label}</Text>
      <Text className="shrink text-right font-medium text-label text-text">{value}</Text>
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
      <Text accessibilityLiveRegion="polite" className="font-semibold text-title-lg text-text">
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
      {error && <Text className="font-sans text-body-sm text-danger">{describe(error)}</Text>}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ busy: isFetching, disabled: isFetching }}
        disabled={isFetching}
        onPress={() => void refetch()}
        className="min-h-52 items-center justify-center rounded-pill bg-primary px-24 active:opacity-80"
      >
        <Text className="font-semibold text-title-sm text-on-primary">Check again</Text>
      </Pressable>
    </View>
  );
}
