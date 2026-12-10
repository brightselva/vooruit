import { readdirSync } from 'node:fs';
import js from '@eslint/js';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import { importX } from 'eslint-plugin-import-x';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const features = readdirSync('src/features', { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

// Architecture §4 dependency rules.
const boundaryZones = [
  // 1. The core is pure: nothing from features, services, app or ui.
  ...['features', 'services', 'app', 'ui', 'workers'].map((layer) => ({
    target: './src/core',
    from: `./src/${layer}`,
    message: 'src/core is pure TypeScript (architecture §4 rule 1).',
  })),
  // 2. A feature never imports another feature. Shared code moves to core, ui or services.
  ...features.map((feature) => ({
    target: `./src/features/${feature}`,
    from: './src/features',
    except: [`./${feature}`],
    message: 'Features do not import each other (architecture §4 rule 2).',
  })),
  // 3. Functions may import only src/core/schema from src.
  { target: './functions', from: './src', except: ['./core/schema'], message: 'Architecture §4 rule 3.' },
  // Shared layers stay shared.
  ...['features', 'app'].flatMap((layer) =>
    ['ui', 'services'].map((shared) => ({
      target: `./src/${shared}`,
      from: `./src/${layer}`,
      message: `src/${shared} is shared and must not depend on src/${layer}.`,
    })),
  ),
];

export default tseslint.config(
  { ignores: ['dist', 'coverage', 'playwright-report', 'test-results', '.wrangler', 'node_modules'] },
  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  {
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
  },
  {
    plugins: { 'import-x': importX },
    settings: {
      'import-x/resolver-next': [createTypeScriptImportResolver({ project: './tsconfig.app.json' })],
    },
    rules: {
      'import-x/no-restricted-paths': ['error', { zones: boundaryZones }],
      'import-x/no-default-export': 'error',
      'import-x/no-cycle': 'error',
      'no-restricted-syntax': [
        'error',
        { selector: 'TSEnumDeclaration', message: 'Use an `as const` object or a union (engineering standards §2).' },
      ],
      '@typescript-eslint/no-explicit-any': 'error',
      // `onClick={() => setOpen(true)}` is idiomatic React.
      '@typescript-eslint/no-confusing-void-expression': ['error', { ignoreArrowShorthand: true }],
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [jsxA11y.flatConfigs.strict, reactHooks.configs.flat.recommended],
    plugins: { 'react-refresh': reactRefresh },
    languageOptions: { globals: globals.browser },
    rules: {
      'react-refresh/only-export-components': [
        'error',
        { allowExportNames: ['buttonVariants', 'countUpEnabled', 'enterOffset', 'overallProgress'] },
      ],
    },
  },
  {
    // Rule 1, continued: no React, DOM, network or UI libraries in the core.
    files: ['src/core/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['react', 'react-*', 'react/*', 'motion', 'motion/*', 'radix-ui', 'zustand', 'dexie', 'sonner'],
              message: 'src/core is pure TypeScript with no React or DOM (architecture §4 rule 1).',
            },
          ],
        },
      ],
      'no-restricted-globals': [
        'error',
        ...['window', 'document', 'navigator', 'localStorage', 'sessionStorage', 'indexedDB', 'fetch'].map((name) => ({
          name,
          message: 'src/core has no DOM or network access.',
        })),
      ],
    },
  },
  {
    files: ['functions/**/*.ts'],
    languageOptions: { globals: globals.serviceworker },
  },
  {
    files: ['**/*.test.{ts,tsx}', '**/test-utils.tsx', 'tests/**'],
    rules: { '@typescript-eslint/no-non-null-assertion': 'off', 'react-refresh/only-export-components': 'off' },
  },
  {
    // Tool configs must use default exports.
    files: ['*.config.{js,ts}'],
    rules: { 'import-x/no-default-export': 'off' },
  },
  {
    files: ['**/*.{js,mjs}'],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: { globals: globals.node },
  },
);
