import { Directory, File, Paths } from 'expo-file-system';

/**
 * Small synchronous key-value storage. Phases 1–3 use files because MMKV does not run in
 * Expo Go; Phase 4 replaces only `createFileStorage`. Not for sessions or tokens: those go
 * in expo-secure-store.
 */
export interface KeyValueStorage {
  getString(key: string): string | undefined;
  set(key: string, value: string): void;
  delete(key: string): void;
  keys(): string[];
}

const EXTENSION = '.kv';

/** One file per key, so a damaged file loses one value and not everything. */
export function createFileStorage(name: string): KeyValueStorage {
  const dir = new Directory(Paths.document, name);
  const cache = new Map<string, string>();
  if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
  const fileFor = (key: string) => new File(dir, `${encodeURIComponent(key)}${EXTENSION}`);

  return {
    getString(key) {
      const hit = cache.get(key);
      if (hit !== undefined) return hit;
      const file = fileFor(key);
      if (!file.exists) return undefined;
      try {
        const value = file.textSync();
        cache.set(key, value);
        return value;
      } catch {
        return undefined;
      }
    },
    set(key, value) {
      if (cache.get(key) === value) return;
      // Write beside the target, then swap, so a crash cannot leave half a value.
      const temp = new File(dir, `${encodeURIComponent(key)}.tmp`);
      if (temp.exists) temp.delete();
      temp.writeSync(value);
      temp.moveSync(fileFor(key), { overwrite: true });
      cache.set(key, value);
    },
    delete(key) {
      cache.delete(key);
      const file = fileFor(key);
      if (file.exists) file.delete();
    },
    keys() {
      return dir
        .list()
        .filter((f) => f.name.endsWith(EXTENSION))
        .map((f) => decodeURIComponent(f.name.slice(0, -EXTENSION.length)));
    },
  };
}

export function createMemoryStorage(): KeyValueStorage {
  const map = new Map<string, string>();
  return {
    getString: (key) => map.get(key),
    set: (key, value) => void map.set(key, value),
    delete: (key) => void map.delete(key),
    keys: () => [...map.keys()],
  };
}

/** Reads JSON, returning undefined for missing or damaged values. */
export function getJson<T>(
  storage: KeyValueStorage,
  key: string,
  parse: (value: unknown) => T,
): T | undefined {
  const raw = storage.getString(key);
  if (raw === undefined) return undefined;
  try {
    return parse(JSON.parse(raw));
  } catch {
    storage.delete(key);
    return undefined;
  }
}

export function setJson(storage: KeyValueStorage, key: string, value: unknown): void {
  storage.set(key, JSON.stringify(value));
}
