import { config } from '@/config';

import { createFileStorage } from './storage';

/** Separate per environment, so staging data never mixes with production. */
export const appStorage = createFileStorage(`elowalls-${config.appEnv}`);
