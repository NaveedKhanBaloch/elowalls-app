import { getRandomBytes } from 'expo-crypto';

import type { KeyValueStorage } from './storage';

const KEY = 'device-id';
/** What the API accepts in X-Device-Id. */
const VALID = /^[A-Za-z0-9_-]{22,128}$/;
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

/** base64url without padding. Expects a length divisible by three. */
export function toBase64Url(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i + 2 < bytes.length; i += 3) {
    const n = (bytes[i]! << 16) | (bytes[i + 1]! << 8) | bytes[i + 2]!;
    out +=
      ALPHABET[n >> 18]! + ALPHABET[(n >> 12) & 63]! + ALPHABET[(n >> 6) & 63]! + ALPHABET[n & 63]!;
  }
  return out;
}

/** Random, anonymous and stable for this install. Private: never log it or send it to analytics. */
export function getDeviceId(storage: KeyValueStorage): string {
  const saved = storage.getString(KEY);
  if (saved && VALID.test(saved)) return saved;
  const id = toBase64Url(getRandomBytes(24));
  storage.set(KEY, id);
  return id;
}
