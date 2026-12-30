/** Removes anything private before a report leaves the phone. */
const PRIVATE_KEY =
  /^(cookie|set-cookie|authorization|x-device-id|device_?id|email|password|token|session(_?id)?|ip_address|username|location)$/i;
const EMAIL = /[^\s@"'<>]+@[^\s@"'<>]+\.[a-z]{2,}/gi;
/** Signed download links and tracking values live in the query string. */
const URL_QUERY = /(https?:\/\/[^\s?#"'<>]+)[?#][^\s"'<>]*/gi;
const MAX_DEPTH = 8;

export function scrubText(text: string): string {
  return text.replace(URL_QUERY, '$1?[removed]').replace(EMAIL, '[email]');
}

export function scrub<T>(value: T, depth = 0): T {
  if (typeof value === 'string') return scrubText(value) as T;
  if (value === null || typeof value !== 'object') return value;
  if (depth >= MAX_DEPTH) return '[removed]' as T;
  if (Array.isArray(value)) return value.map((v) => scrub(v, depth + 1)) as T;
  return Object.fromEntries(
    Object.entries(value).map(([k, v]) => [
      k,
      PRIVATE_KEY.test(k) ? '[removed]' : scrub(v, depth + 1),
    ]),
  ) as T;
}
