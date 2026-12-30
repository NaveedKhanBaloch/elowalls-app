import { renderRouter, screen, testRouter } from 'expo-router/testing-library';

import { configBody } from './fixtures';

jest.mock('@/config', () => ({
  config: {
    appEnv: 'preview',
    apiOrigin: 'https://api.test',
    isProduction: false,
    sentryDsn: undefined,
  },
}));
jest.mock('@/lib/app-storage', () => ({
  appStorage: jest.requireActual('../lib/storage').createMemoryStorage(),
}));
jest.mock('@/lib/sentry', () => ({ initSentry: jest.fn(), reportError: jest.fn() }));
// The request has its own tests in connection-card.test.tsx. renderRouter uses fake timers,
// which would hold it back here.
jest.mock('@/api/config-query', () => ({
  useAppConfig: () => ({ data: mockConfig.data, error: null, isFetching: false, isPaused: false }),
}));
const mockConfig = configBody;

it('opens Home, visits every tab, and handles an unknown address', async () => {
  await renderRouter('./src/app');
  expect(screen.getByText('Wallpapers for')).toBeOnTheScreen();
  expect(screen.getByText('Connected')).toBeOnTheScreen();

  for (const [path, title] of [
    ['/explore', 'Explore'],
    ['/drops', 'Drops'],
    ['/saved', 'Saved'],
    ['/profile', 'Profile'],
  ] as const) {
    await testRouter.navigate(path);
    expect(screen.getByRole('header', { name: title })).toBeOnTheScreen();
  }

  await testRouter.push('/nope');
  expect(screen.getByText('Page not found')).toBeOnTheScreen();
});
