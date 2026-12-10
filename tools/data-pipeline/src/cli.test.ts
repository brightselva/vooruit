import { execFile } from 'node:child_process';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';
import { describe, expect, it } from 'vitest';
import { withTempDir } from './test-utils.ts';

const run = promisify(execFile);
const script = resolve('tools/data-pipeline/src/cli.ts');
const noR2 = { R2_ACCOUNT_ID: '', R2_BUCKET: '', R2_ACCESS_KEY_ID: '', R2_SECRET_ACCESS_KEY: '' };

// Runs from an empty directory with no R2 variables, so a developer's real .env can never be picked up.
const cli = (cwd: string, ...args: string[]) =>
  run('node', [script, ...args], { cwd, env: { ...process.env, ...noR2 } }).then(
    (r) => ({ code: 0, out: r.stdout, err: r.stderr }),
    (error: unknown) => {
      const e = error as { code: number; stdout: string; stderr: string };
      return { code: e.code, out: e.stdout, err: e.stderr };
    },
  );

describe('data-pipeline CLI', () => {
  it(
    'synth → build → verify, with exit codes',
    () =>
      withTempDir(async (dir) => {
        const input = join(dir, 'in');
        const out = join(dir, 'out');
        expect((await cli(dir, 'synth', '--out', input)).code).toBe(0);
        const build = await cli(
          dir,
          'build',
          '--input',
          input,
          '--out',
          out,
          '--version',
          '2024.01.1',
          '--licence',
          'synthetic',
        );
        expect(build.code).toBe(0);
        expect(build.out).toContain('PASS T-TZ-4');
        const verify = await cli(dir, 'verify', '--out', out);
        expect(verify.code).toBe(0);
        expect(verify.out).toContain('Verified: 2 partitions');
        expect((await cli(dir, 'build', '--input', input, '--out', out, '--version', '2024.01.1')).code).toBe(1);
        expect((await cli(dir, 'upload', '--out', out)).err).toContain('R2_ACCOUNT_ID');
      }),
    90_000,
  );

  it('prints usage for unknown commands and missing flags', () =>
    withTempDir(async (dir) => {
      expect((await cli(dir, 'nope')).code).toBe(2);
      const missing = await cli(dir, 'build');
      expect(missing.code).toBe(1);
      expect(missing.err).toContain('Missing --input');
    }));
});
