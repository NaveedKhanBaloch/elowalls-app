import { config } from '@/config';

import { createApi } from './client';

export const api = createApi(config.apiOrigin);

/** First part of every query key: data from two environments never mixes. */
export const queryScope = [config.appEnv, config.apiOrigin] as const;
