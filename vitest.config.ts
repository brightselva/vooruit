import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config.ts';

const strict = { lines: 90, branches: 90, functions: 90, statements: 90 };

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      projects: [
        {
          extends: true,
          test: {
            name: 'unit',
            environment: 'node',
            include: ['src/core/**/*.test.ts', 'tools/**/*.test.ts', 'tests/lint/**/*.test.ts'],
          },
        },
        {
          extends: true,
          test: {
            name: 'dom',
            environment: 'jsdom',
            include: ['src/{app,features,ui,services}/**/*.test.{ts,tsx}'],
            setupFiles: ['tests/setup/dom.ts'],
          },
        },
        {
          extends: true,
          // Plain Node for now; @cloudflare/vitest-pool-workers joins when D1/R2 bindings arrive (E03-S01-T01).
          test: { name: 'api', environment: 'node', include: ['functions/**/*.test.ts'] },
        },
      ],
      coverage: {
        provider: 'v8',
        include: ['src/**/*.{ts,tsx}', 'functions/**/*.ts', 'tools/**/*.ts'],
        exclude: [
          '**/*.test.{ts,tsx}',
          '**/test-utils.{ts,tsx}',
          'src/main.tsx',
          'src/app/gallery/**',
          'tools/**/cli.ts',
        ],
        // Testing strategy §2: ≥ 90% on the pure core and the API library, ≥ 80% on the pipeline.
        thresholds: {
          'src/core/**': strict,
          'functions/_lib/**': strict,
          'tools/**': { lines: 80, branches: 80, functions: 80, statements: 80 },
        },
      },
    },
  }),
);
