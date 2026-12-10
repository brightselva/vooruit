import { existsSync } from 'node:fs';
import { readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { buildDataset, type LicenceStatus } from './build.ts';
import { measureDataset } from './measure.ts';
import { writeSyntheticExports } from './synth.ts';
import { uploadDataset } from './upload.ts';
import { verifyDataset } from './verify.ts';

const USAGE = `Usage: npm run data:<command> -- [options]
  data:build   --input <dir> --out <dir> --version <YYYY.MM.N> [--only EURUSD,XAUUSD] [--licence pending-confirmation|cleared|synthetic]
  data:verify  --out <dir> [--version <v>]
  data:upload  --out <dir> [--version <v>] [--no-current]     (needs tools/data-pipeline/.env)
  data:measure --out <dir> [--version <v>]                     (partition sizes, decode time, delta-encoding trial)
  data:synth   --out <dir>                                      (synthetic MT5 exports for tests)`;

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    input: { type: 'string' },
    out: { type: 'string' },
    version: { type: 'string' },
    only: { type: 'string' },
    licence: { type: 'string' },
    'no-current': { type: 'boolean' },
  },
});

async function datasetDir(): Promise<string> {
  const out = resolve(values.out ?? '.data-out');
  if (values.version) return join(out, 'datasets', values.version);
  const versions = existsSync(join(out, 'datasets'))
    ? (await readdir(join(out, 'datasets'))).filter((n) => !n.endsWith('.partial'))
    : [];
  if (versions.length !== 1) throw new Error(`Pass --version: found ${versions.length} dataset versions in ${out}`);
  return join(out, 'datasets', versions[0] ?? '');
}

const need = <T>(value: T | undefined, flag: string): T => {
  if (value === undefined) throw new Error(`Missing --${flag}\n${USAGE}`);
  return value;
};

async function main(): Promise<number> {
  const [command] = positionals;
  if (command === 'build') {
    const result = await buildDataset({
      input: resolve(need(values.input, 'input')),
      out: resolve(values.out ?? '.data-out'),
      version: need(values.version, 'version'),
      ...(values.only ? { only: values.only.split(',') } : {}),
      ...(values.licence ? { licence: values.licence as LicenceStatus } : {}),
      log: (m) => console.log(m),
    });
    for (const c of result.tzChecks) console.log(`${c.passed ? 'PASS' : 'FAIL'} ${c.id} ${c.name}: ${c.detail}`);
    if (!result.ok) {
      for (const i of result.issues) console.error(`${i.file}:${i.line} ${i.rule} ${i.message}`);
      console.error(`Build failed: ${result.reason}`);
      return 1;
    }
    console.log(`Built ${result.manifest.instruments.length} instruments → ${result.dir}`);
    return 0;
  }
  if (command === 'verify') {
    const dir = await datasetDir();
    const result = await verifyDataset(dir);
    result.errors.forEach((e) => console.error(e));
    console.log(`${result.ok ? 'Verified' : 'FAILED'}: ${result.partitions} partitions, ${result.bars} bars in ${dir}`);
    return result.ok ? 0 : 1;
  }
  if (command === 'upload') {
    if (existsSync('tools/data-pipeline/.env')) process.loadEnvFile('tools/data-pipeline/.env');
    const env = (name: string): string => need(process.env[name] || undefined, name);
    const { objects } = await uploadDataset({
      dir: await datasetDir(),
      config: {
        accountId: env('R2_ACCOUNT_ID'),
        bucket: env('R2_BUCKET'),
        accessKeyId: env('R2_ACCESS_KEY_ID'),
        secretAccessKey: env('R2_SECRET_ACCESS_KEY'),
      },
      makeCurrent: !values['no-current'],
      log: (m) => console.log(m),
    });
    console.log(`Uploaded ${objects} objects.`);
    return 0;
  }
  if (command === 'measure') {
    console.log(JSON.stringify(await measureDataset(await datasetDir()), null, 2));
    return 0;
  }
  if (command === 'synth') {
    console.log((await writeSyntheticExports(resolve(need(values.out, 'out')))).join('\n'));
    return 0;
  }
  console.error(USAGE);
  return 2;
}

main().then(
  (code) => process.exit(code),
  (error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  },
);
