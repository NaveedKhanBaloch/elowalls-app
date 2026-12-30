import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { validateSpec, withoutAdmin } from './api-sync.mjs';
import { localSecrets, scan } from './bundle-check.mjs';

const at = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const snapshot = readFileSync(at('app-handoff/api/openapi.json'), 'utf8');

test('accepts the handoff spec and removes dashboard paths', () => {
  const spec = withoutAdmin(validateSpec(snapshot));
  assert.ok(spec.paths['/api/v1/config']);
  assert.ok(!Object.keys(spec.paths).some((p) => p.includes('admin')));
});

test('refuses login pages, other versions and incomplete specs', () => {
  assert.throws(() => validateSpec('<!DOCTYPE html>'), /not JSON/);
  assert.throws(() => validateSpec('{"openapi":"3.0.3","paths":{}}'), /3\.1/);
  assert.throws(() => validateSpec('{"openapi":"3.1.0","paths":{}}'), /Missing/);
});

test('a bad answer from the server changes no files and fails the command', async () => {
  const files = ['api-spec/openapi.json', 'src/api/generated/schema.d.ts'].map(at);
  const hash = () => files.map((f) => createHash('sha1').update(readFileSync(f)).digest('hex'));
  const before = hash();
  const server = createServer((_req, res) => res.end('<h1>Sign in</h1>'));
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { spawn } = await import('node:child_process');
  const run = spawn(process.execPath, [at('scripts/api-sync.mjs')], {
    env: {
      ...process.env,
      STAGING_BASIC_AUTH: '',
      API_SYNC_ORIGIN: `http://127.0.0.1:${server.address().port}`,
    },
  });
  const code = await new Promise((r) => run.on('close', r));
  server.close();
  assert.equal(code, 1);
  assert.deepEqual(hash(), before);
});

test('never sends the staging password over plain http', () => {
  const run = spawnSync(process.execPath, [at('scripts/api-sync.mjs')], {
    env: { ...process.env, STAGING_BASIC_AUTH: 'u:hunter2', API_SYNC_ORIGIN: 'http://127.0.0.1:9' },
    encoding: 'utf8',
  });
  assert.equal(run.status, 1);
  assert.match(run.stderr, /over http/);
  assert.doesNotMatch(run.stderr, /hunter2/);
});

test('the scan finds secrets by shape and by value, and does not repeat them', () => {
  const secrets = localSecrets('EXPO_PUBLIC_KEY=public-value\nSTAGING_BASIC_AUTH="u:hunter2"\n');
  assert.deepEqual(secrets, [{ name: 'STAGING_BASIC_AUTH', value: 'u:hunter2' }]);
  assert.deepEqual(scan('x="u:hunter2"', secrets), ['value of STAGING_BASIC_AUTH']);
  assert.deepEqual(scan(`ghp_${'a'.repeat(36)}`), ['GitHub token']);
  assert.deepEqual(scan('const a = 1;', secrets), []);
});
