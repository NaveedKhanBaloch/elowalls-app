import { getDeviceId, toBase64Url } from './device-id';
import { createMemoryStorage } from './storage';

jest.mock('expo-crypto', () => ({
  getRandomBytes: (n: number) => jest.requireActual('node:crypto').randomBytes(n),
}));

describe('device id', () => {
  it('matches standard base64url', () => {
    const bytes = Uint8Array.from({ length: 24 }, (_, i) => (i * 37 + 200) % 256);
    expect(toBase64Url(bytes)).toBe(Buffer.from(bytes).toString('base64url'));
  });

  it('is accepted by the API, stable, and different per environment', () => {
    const staging = createMemoryStorage();
    const id = getDeviceId(staging);
    expect(id).toMatch(/^[A-Za-z0-9_-]{32}$/);
    expect(getDeviceId(staging)).toBe(id);
    expect(getDeviceId(createMemoryStorage())).not.toBe(id);
  });

  it('replaces a damaged value', () => {
    const storage = createMemoryStorage();
    storage.set('device-id', 'short');
    expect(getDeviceId(storage)).toHaveLength(32);
  });
});
