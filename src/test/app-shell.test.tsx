import { fireEvent, renderRouter, screen, testRouter } from 'expo-router/testing-library';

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
jest.mock('@gorhom/bottom-sheet', () => jest.requireActual('@gorhom/bottom-sheet/mock'));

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

it('switches tabs from the bottom nav, and opens the gallery with seven taps', async () => {
  await renderRouter('./src/app');
  await fireEvent.press(screen.getByRole('tab', { name: 'Profile' }));
  expect(screen.getByRole('header', { name: 'Profile' })).toBeOnTheScreen();
  expect(screen.getByRole('tab', { name: 'Profile' })).toBeSelected();

  for (let i = 0; i < 6; i++) await fireEvent.press(screen.getByText(/^Version/));
  expect(screen).toHavePathname('/profile');
  await fireEvent.press(screen.getByText(/^Version/));
  expect(screen).toHavePathname('/dev/components');
  expect(screen.getByTestId('component-gallery')).toBeOnTheScreen();
});
