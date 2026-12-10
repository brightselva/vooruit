import { ESLint } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, expect, it } from 'vitest';

// E01-S01 acceptance: lint fails on forbidden imports (architecture §4 rules).
// Probe files don't exist on disk, so type-aware rules (which need the TS project) are switched off.
const eslint = new ESLint({ overrideConfig: tseslint.configs.disableTypeChecked });

async function ruleIds(filePath: string, code: string): Promise<string[]> {
  const [result] = await eslint.lintText(code, { filePath });
  return (result?.messages ?? []).map((m) => m.ruleId ?? m.message);
}

describe('architecture boundaries', () => {
  it('rule 1: core cannot import ui', async () => {
    expect(await ruleIds('src/core/probe.ts', "import { cn } from '@/ui/cn';\nexport const x = cn;\n")).toContain(
      'import-x/no-restricted-paths',
    );
  });

  it('rule 1: core cannot import React', async () => {
    expect(
      await ruleIds('src/core/probe.ts', "import { useState } from 'react';\nexport const x = useState;\n"),
    ).toContain('no-restricted-imports');
  });

  it('rule 1: core cannot touch the DOM or network', async () => {
    expect(await ruleIds('src/core/probe.ts', 'export const x = () => fetch("/api/session");\n')).toContain(
      'no-restricted-globals',
    );
  });

  it('rule 2: a feature cannot import another feature', async () => {
    const code = "import { SettingsPage } from '@/features/settings';\nexport const x = SettingsPage;\n";
    expect(await ruleIds('src/features/auth/probe.ts', code)).toContain('import-x/no-restricted-paths');
  });

  it('rule 3: functions cannot import src outside core/schema', async () => {
    const code = "import { cn } from '../src/ui/cn';\nexport const x = cn;\n";
    expect(await ruleIds('functions/probe.ts', code)).toContain('import-x/no-restricted-paths');
  });

  it('shared ui cannot import a feature', async () => {
    const code = "import { SettingsPage } from '@/features/settings';\nexport const x = SettingsPage;\n";
    expect(await ruleIds('src/ui/probe.ts', code)).toContain('import-x/no-restricted-paths');
  });

  it('allows features to use shared ui', async () => {
    const code = "import { cn } from '@/ui/cn';\nexport const x = cn;\n";
    expect(await ruleIds('src/features/auth/probe.ts', code)).toEqual([]);
  });
});
