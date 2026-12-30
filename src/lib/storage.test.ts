import { mkdtempSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { createFileStorage, createMemoryStorage, getJson, setJson } from './storage';

// The native file system is replaced by Node's, with the same method names.
jest.mock('expo-file-system', () => {
  const fs = jest.requireActual('node:fs');
  const path = jest.requireActual('node:path');
  class Entry {
    uri: string;
    constructor(...parts: (string | Entry)[]) {
      this.uri = path.join(...parts.map((p) => (typeof p === 'string' ? p : p.uri)));
    }
    get exists() {
      return fs.existsSync(this.uri);
    }
    get name() {
      return path.basename(this.uri);
    }
  }
  class File extends Entry {
    textSync = () => fs.readFileSync(this.uri, 'utf8');
    writeSync = (v: string) => fs.writeFileSync(this.uri, v);
    delete = () => fs.rmSync(this.uri);
    moveSync = (to: Entry, options?: { overwrite?: boolean }) => {
      if (to.exists && !options?.overwrite) throw new Error('exists');
      fs.renameSync(this.uri, to.uri);
    };
  }
  class Directory extends Entry {
    create = () => fs.mkdirSync(this.uri, { recursive: true });
    list = () => fs.readdirSync(this.uri).map((n: string) => new File(this, n));
  }
  return { File, Directory, Paths: { document: '' } };
});

let dir: string;
beforeEach(() => {
  dir = join(mkdtempSync(join(tmpdir(), 'elowalls-')), 'store');
});

describe.each([
  ['file', () => createFileStorage(dir)],
  ['memory', () => createMemoryStorage()],
])('%s storage', (_name, create) => {
  it('writes, overwrites, lists and deletes, including odd keys', () => {
    const s = create();
    s.set('a/b ü', '1');
    s.set('a/b ü', '2');
    s.set('c', '');
    expect(s.getString('a/b ü')).toBe('2');
    expect(s.getString('c')).toBe('');
    expect(s.keys().sort()).toEqual(['a/b ü', 'c']);
    s.delete('c');
    s.delete('never-existed');
    expect(s.getString('c')).toBeUndefined();
  });

  it('drops damaged JSON and keeps the rest', () => {
    const s = create();
    s.set('bad', '{oops');
    setJson(s, 'good', { n: 1 });
    expect(getJson(s, 'bad', (v) => v)).toBeUndefined();
    expect(getJson(s, 'good', (v) => v)).toEqual({ n: 1 });
    expect(s.keys()).toEqual(['good']);
  });
});

describe('file storage', () => {
  it('survives an app restart', () => {
    createFileStorage(dir).set('k', 'v');
    expect(createFileStorage(dir).getString('k')).toBe('v');
  });

  it('ignores a half-written file from a crash', () => {
    const s = createFileStorage(dir);
    s.set('k', 'old');
    writeFileSync(join(dir, 'k.tmp'), 'ha');
    expect(createFileStorage(dir).keys()).toEqual(['k']);
    s.set('k', 'new');
    expect(readdirSync(dir)).toEqual(['k.kv']);
  });
});
