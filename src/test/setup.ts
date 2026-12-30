import '@shopify/flash-list/jestSetup';

import { server } from './server';

jest.mock('expo-network', () => ({
  getNetworkStateAsync: async () => ({ isConnected: true }),
  addNetworkStateListener: () => ({ remove: () => undefined }),
}));

// The mocks these libraries ship: their native parts do not exist in Jest.
jest.mock('react-native-worklets', () => jest.requireActual('react-native-worklets/src/mock'));
// Otherwise the Reanimated mock still starts the real native module.
jest.mock('react-native-reanimated/src/initializers', () =>
  jest.requireActual('react-native-reanimated/src/initializers.ts'),
);
jest.mock('react-native-reanimated', () => jest.requireActual('react-native-reanimated/mock'));
jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);

// Any request a test did not plan for is a failure, so tests can never touch a real server.
beforeAll(() => {
  for (const [name, value] of Object.entries((globalThis as { __nodeWeb?: object }).__nodeWeb!)) {
    Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
  }
  server.listen({ onUnhandledFrame: 'error' });
});
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
