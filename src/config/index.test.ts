import type { config as Config } from '.';

function load(publicEnv: unknown, hostUri?: string): typeof Config {
  let loaded: typeof Config | undefined;
  jest.isolateModules(() => {
    jest.doMock('expo-constants', () => ({
      __esModule: true,
      default: { expoConfig: { extra: { publicEnv }, hostUri } },
    }));
    loaded = (jest.requireActual('.') as { config: typeof Config }).config;
  });
  return loaded!;
}

it('copes with empty values that Expo Go delivers as objects', () => {
  expect(
    load({ appEnv: 'development', apiOrigin: {}, sentryDsn: {} }, '192.168.1.8:8081'),
  ).toMatchObject({ apiOrigin: 'http://192.168.1.8:3000', sentryDsn: undefined });
});

it('reads production values', () => {
  expect(load({ appEnv: 'production', apiOrigin: 'https://elowalls.com' })).toMatchObject({
    isProduction: true,
    apiOrigin: 'https://elowalls.com',
  });
});

it('refuses to start without an address outside development', () => {
  expect(() => load({ appEnv: 'preview', apiOrigin: {} })).toThrow(/missing/);
});
