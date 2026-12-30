import { scrub } from './scrub';

describe('scrub', () => {
  it('removes identity, sessions, email addresses and signed links at any depth', () => {
    const out = JSON.stringify(
      scrub({
        message: 'Failed for ann@example.test at https://files.test/a.jpg?token=abc&expires=1',
        request: { headers: { Cookie: 'session=abc', 'X-Device-Id': 'dev-1', Accept: 'json' } },
        extra: [{ deviceId: 'dev-1', password: 'p', Location: 'https://files.test/x?sig=1' }],
      }),
    );
    for (const secret of ['ann@', 'abc', 'dev-1', '"p"', 'sig=1', 'expires']) {
      expect(out).not.toContain(secret);
    }
    expect(out).toContain('https://files.test/a.jpg');
    expect(out).toContain('"Accept":"json"');
  });

  it('copes with endless nesting', () => {
    const loop: Record<string, unknown> = {};
    loop.self = loop;
    expect(() => scrub(loop)).not.toThrow();
  });
});
