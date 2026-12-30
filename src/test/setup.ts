import { server } from './server';

jest.mock('expo-network', () => ({
  getNetworkStateAsync: async () => ({ isConnected: true }),
  addNetworkStateListener: () => ({ remove: () => undefined }),
}));

// Any request a test did not plan for is a failure, so tests can never touch a real server.
beforeAll(() => {
  for (const [name, value] of Object.entries((globalThis as { __nodeWeb?: object }).__nodeWeb!)) {
    Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
  }
  server.listen({ onUnhandledFrame: 'error' });
});
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
