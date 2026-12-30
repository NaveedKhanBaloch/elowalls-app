import { configSchema } from '@handoff/shared/schemas/mobile-contracts';
import { z } from 'zod';

const placement = configSchema.shape.placements.element;

/**
 * The handoff schema rejects the whole config if the server adds one new placement. An
 * installed app must keep working, so unknown entries are dropped instead. The values the
 * app acts on (version, links) stay strict.
 */
export const appConfigSchema = configSchema.extend({
  flags: z
    .record(z.string(), z.unknown())
    .transform((flags) =>
      Object.fromEntries(
        Object.entries(flags).filter((e): e is [string, boolean] => typeof e[1] === 'boolean'),
      ),
    ),
  placements: z.array(z.unknown()).transform((list) =>
    list.flatMap((p) => {
      const known = placement.safeParse(p);
      return known.success ? [known.data] : [];
    }),
  ),
});
export type AppConfig = z.output<typeof appConfigSchema>;
