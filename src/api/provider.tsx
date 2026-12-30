import { defaultShouldDehydrateQuery, focusManager, onlineManager } from '@tanstack/react-query';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import Constants from 'expo-constants';
import { addNetworkStateListener, getNetworkStateAsync } from 'expo-network';
import { type PropsWithChildren, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { appStorage } from '@/lib/app-storage';

import { CACHE_MAX_AGE, createPersister, createQueryClient } from './query-client';

const persister = createPersister(appStorage);

export function ApiProvider({ children }: PropsWithChildren) {
  const [client] = useState(createQueryClient);

  useEffect(() => {
    const update = (s: { isConnected?: boolean }) => onlineManager.setOnline(s.isConnected ?? true);
    getNetworkStateAsync().then(update, () => undefined);
    const network = addNetworkStateListener(update);
    const app = AppState.addEventListener('change', (s) => focusManager.setFocused(s === 'active'));
    return () => {
      network.remove();
      app.remove();
    };
  }, []);

  return (
    <PersistQueryClientProvider
      client={client}
      persistOptions={{
        persister,
        maxAge: CACHE_MAX_AGE,
        // A new app version may expect a different shape.
        buster: Constants.expoConfig?.version ?? '',
        dehydrateOptions: {
          shouldDehydrateQuery: (q) => q.meta?.persist === true && defaultShouldDehydrateQuery(q),
        },
      }}
    >
      {children}
    </PersistQueryClientProvider>
  );
}
