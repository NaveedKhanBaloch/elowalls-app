import { queryOptions, useQuery } from '@tanstack/react-query';

import { api, queryScope } from '.';
import { unwrap } from './client';
import { appConfigSchema } from './schemas';

export const configQuery = queryOptions({
  queryKey: [...queryScope, 'config'],
  queryFn: ({ signal }) => unwrap(api.GET('/api/v1/config', { signal }), appConfigSchema),
  staleTime: 15 * 60_000,
  meta: { persist: true },
});

export const useAppConfig = () => useQuery(configQuery);
