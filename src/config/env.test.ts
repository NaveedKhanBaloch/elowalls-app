import { developmentOrigin, parseAppEnv, resolvePublicEnv } from './env';

const staging = 'https://staging.example.test';

describe('resolvePublicEnv', () => {
  it('uses production only when asked, and ignores a leftover custom address', () => {
    expect(
      resolvePublicEnv({ APP_ENV: 'production', EXPO_PUBLIC_API_ORIGIN: staging }).apiOrigin,
    ).toBe('https://elowalls.com');
  });

  it('fails when preview has no address instead of using production', () => {
    expect(() => resolvePublicEnv({ APP_ENV: 'preview' })).toThrow(/never falls back/);
    expect(() => resolvePublicEnv({ APP_ENV: 'preview', EXPO_PUBLIC_API_ORIGIN: ' ' })).toThrow();
  });

  it.each(['https://elowalls.com', 'https://www.elowalls.com', 'https://ELOWALLS.com/'])(
    'refuses preview pointed at production: %s',
    (origin) => {
      expect(() =>
        resolvePublicEnv({ APP_ENV: 'preview', EXPO_PUBLIC_API_ORIGIN: origin }),
      ).toThrow(/production/);
    },
  );

  it.each([
    'http://staging.example.test',
    'https://staging.example.test/api/v1',
    'https://user:pass@staging.example.test',
    'not a url',
  ])('refuses an unsafe or malformed address: %s', (origin) => {
    expect(() =>
      resolvePublicEnv({ APP_ENV: 'preview', EXPO_PUBLIC_API_ORIGIN: origin }),
    ).toThrow();
  });

  it('never repeats the password in the error', () => {
    expect(() =>
      resolvePublicEnv({ APP_ENV: 'preview', EXPO_PUBLIC_API_ORIGIN: 'https://u:hunter2@a.test' }),
    ).toThrow(expect.objectContaining({ message: expect.not.stringContaining('hunter2') }));
  });

  it('accepts staging, and defaults to development', () => {
    expect(
      resolvePublicEnv({ APP_ENV: 'preview', EXPO_PUBLIC_API_ORIGIN: `${staging}/` }),
    ).toStrictEqual({ appEnv: 'preview', apiOrigin: staging });
    expect(resolvePublicEnv({})).toStrictEqual({ appEnv: 'development' });
  });

  it('rejects unknown names', () => {
    expect(() => parseAppEnv('prod')).toThrow(/APP_ENV/);
  });
});

describe('developmentOrigin', () => {
  it('uses the Mac address a phone already knows', () => {
    expect(developmentOrigin('192.168.1.8:8081', 'android')).toBe('http://192.168.1.8:3000');
  });
  it('falls back to the emulator and simulator addresses', () => {
    expect(developmentOrigin(undefined, 'android')).toBe('http://10.0.2.2:3000');
    expect(developmentOrigin('localhost:8081', 'ios')).toBe('http://localhost:3000');
    expect(developmentOrigin('abc.exp.direct', 'ios')).toBe('http://localhost:3000');
  });
});
