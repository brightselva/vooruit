// Fails if dev-only code reached the production build (UI design system §5; later E03-S04-T02 adds E2E_AUTH).
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const FORBIDDEN = [
  { marker: '/__ui', reason: 'dev-only component gallery route' },
  { marker: 'UI gallery', reason: 'dev-only component gallery page' },
];

const files = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && /\.(js|html)$/.test(entry.name))
  .map((entry) => join(entry.parentPath, entry.name));

const hits = files.flatMap((file) => {
  const text = readFileSync(file, 'utf8');
  return FORBIDDEN.filter(({ marker }) => text.includes(marker)).map(({ reason }) => `${file}: ${reason}`);
});

if (hits.length > 0) {
  console.error(`Dev-only code found in dist/:\n${hits.join('\n')}`);
  process.exit(1);
}
console.log(`Production bundle clean (${files.length} files checked).`);
