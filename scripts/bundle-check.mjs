/**
 * Builds the production JavaScript for a platform and scans it for secrets and for things
 * that must not ship. Usage: pnpm bundle:check [android|ios]   (default: both)
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const FORBIDDEN = {
  'private key': /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  'AWS key': /AKIA[0-9A-Z]{16}/,
  'GitHub token': /gh[pousr]_[A-Za-z0-9]{36}/,
  'Sentry token': /sntry[su]_[A-Za-z0-9+/=_-]{30,}/,
  'RevenueCat secret key': /\bsk_[A-Za-z0-9]{20,}/,
  'signed token': /eyJ[A-Za-z0-9_-]{15,}\.eyJ[A-Za-z0-9_-]{15,}\./,
  'server-only setting':
    /BETTER_AUTH_SECRET|DATABASE_URL|BUNNY_[A-Z_]*(KEY|PASSWORD)|STAGING_BASIC_AUTH/,
  'dashboard API': /\/api\/v1\/admin/,
  'component gallery': /component-gallery/,
};

/** Values of non-public names in .env.local, so a real secret is caught whatever it looks like. */
export function localSecrets(text) {
  return text.split('\n').flatMap((line) => {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*["']?(.*?)["']?\s*$/.exec(line);
    const isSecret =
      m && /SECRET|TOKEN|PASSWORD|AUTH|KEY/.test(m[1]) && !m[1].startsWith('EXPO_PUBLIC_');
    return isSecret && m[2].length >= 6 ? [{ name: m[1], value: m[2] }] : [];
  });
}

/** Returns the names of problems, never the secret itself. */
export function scan(code, secrets = []) {
  return [
    ...Object.entries(FORBIDDEN).flatMap(([name, re]) => (re.test(code) ? [name] : [])),
    ...secrets.flatMap(({ name, value }) => (code.includes(value) ? [`value of ${name}`] : [])),
  ];
}

const filesIn = (dir) =>
  readdirSync(dir, { recursive: true })
    .map((f) => join(dir, f))
    .filter((f) => statSync(f).isFile());

function main() {
  const platforms = process.argv.slice(2);
  const envFile = join(ROOT, '.env.local');
  const secrets = existsSync(envFile) ? localSecrets(readFileSync(envFile, 'utf8')) : [];
  const out = mkdtempSync(join(tmpdir(), 'elowalls-bundle-'));
  try {
    const flags = (platforms.length ? platforms : ['android', 'ios']).flatMap((p) => [
      '--platform',
      p,
    ]);
    const args = ['exec', 'expo', 'export', ...flags, '--no-bytecode', '--output-dir', out];
    const env = { ...process.env, APP_ENV: 'production', CI: '1' };
    const build = spawnSync('pnpm', args, { cwd: ROOT, env, stdio: 'inherit' });
    if (build.status !== 0) throw new Error('The bundle could not be built.');

    const scripts = filesIn(out).filter((f) => /\.(js|hbc|json)$/.test(f));
    if (!scripts.some((f) => f.endsWith('.js'))) throw new Error('No bundle found to scan.');
    for (const file of scripts) {
      const problems = scan(readFileSync(file, 'latin1'), secrets);
      if (problems.length) throw new Error(`The bundle contains: ${problems.join(', ')}.`);
      const mb = (statSync(file).size / 1e6).toFixed(1);
      if (file.endsWith('.js')) console.log(`Clean: ${file.slice(out.length + 1)} (${mb} MB)`);
    }
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try {
    main();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
