import { View } from 'react-native';

import { Icon } from './icon';
import { Text } from './text';

/** The API's tier names. `exclusive` is called Plus everywhere in the app. */
export type Tier = 'free' | 'unlock' | 'exclusive';

export const tierLabel: Record<Tier, string> = {
  free: 'Free',
  unlock: 'Unlock',
  exclusive: 'Plus',
};

/** A tier this version does not know shows nothing instead of a wrong promise. */
export const knownTier = (tier: string): Tier | null =>
  Object.hasOwn(tierLabel, tier) ? (tier as Tier) : null;

export function Badge({ tier }: { tier: string }) {
  const known = knownTier(tier);
  if (!known) return null;
  const plus = known === 'exclusive';
  return (
    <View
      className={`flex-row items-center gap-4 self-start rounded-pill px-10 py-5 ${plus ? 'bg-accent' : 'bg-scrim'}`}
    >
      {plus && <Icon name="crown" size={13} color="on-accent" />}
      {known === 'unlock' && <Icon name="lock" size={13} />}
      <Text variant="label-sm" tone={plus ? 'on-accent' : 'text'}>
        {tierLabel[known]}
      </Text>
    </View>
  );
}
