import { configBody } from '@/test/fixtures';

import { appConfigSchema } from './schemas';

const parse = (change: object) => appConfigSchema.safeParse({ ...configBody.data, ...change });

describe('appConfigSchema', () => {
  it('accepts the documented example', () => {
    expect(parse({}).data).toEqual(configBody.data);
  });

  it('ignores placements, flags and fields it does not know', () => {
    const result = parse({
      placements: ['home_grid', 'explore_sponsor', 7],
      flags: { new_home: true, Weird: false, broken: 'yes' },
      ios: { minimumVersion: 3 },
    });
    expect(result.data?.placements).toEqual(['home_grid']);
    expect(result.data?.flags).toEqual({ new_home: true, Weird: false });
  });

  it.each([
    { minimumVersion: 0 },
    { minimumVersion: '5' },
    { minimumVersion: undefined },
    { playStoreUrl: 'https://evil.test/app' },
    { playStoreUrl: 'http://play.google.com/store' },
  ])('rejects unsafe values that could lock people out: %j', (change) => {
    expect(parse(change).success).toBe(false);
  });
});
