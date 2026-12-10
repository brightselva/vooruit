import { createReadStream } from 'node:fs';
import { readdir } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { createInterface } from 'node:readline';
import { checkHeader, parseRow, type RuleIssue } from '#core/market-data/normalise/mt5-row.ts';
import type { SeriesBuilder } from '#core/market-data/normalise/series.ts';

export interface FileIssue extends RuleIssue {
  file: string;
  /** 1-based line number; 0 for problems with the file itself. */
  line: number;
}

const FILE_NAME = /^([A-Z]{6})_M1_\d+_\d+\.csv$/;
const MAX_ISSUES_PER_FILE = 10;

/** Finds `SYMBOL_M1_<from>_<to>.csv` exports under `dir`, grouped by symbol and sorted by name (= by start date). */
export async function discoverFiles(dir: string): Promise<{ bySymbol: Map<string, string[]>; skipped: string[] }> {
  const bySymbol = new Map<string, string[]>();
  const skipped: string[] = [];
  const walk = async (current: string): Promise<void> => {
    for (const entry of await readdir(current, { withFileTypes: true })) {
      const path = join(current, entry.name);
      if (entry.isDirectory()) await walk(path);
      else if (entry.name.toLowerCase().endsWith('.csv')) {
        const symbol = FILE_NAME.exec(entry.name)?.[1];
        if (symbol === undefined) skipped.push(entry.name);
        else bySymbol.set(symbol, [...(bySymbol.get(symbol) ?? []), path]);
      }
    }
  };
  await walk(dir);
  for (const paths of bySymbol.values()) paths.sort((a, b) => basename(a).localeCompare(basename(b)));
  return { bySymbol, skipped };
}

/** Streams one MT5 export into the series (V-01…V-07). Stops reading a file after 10 problems. */
export async function ingestFile(
  path: string,
  digits: number,
  series: SeriesBuilder,
): Promise<{ file: string; rows: number; issues: FileIssue[] }> {
  const file = basename(path);
  const issues: FileIssue[] = [];
  const lines = createInterface({ input: createReadStream(path, { encoding: 'utf8' }), crlfDelay: Infinity });
  series.startFile(file);
  let lineNo = 0;
  let rows = 0;
  for await (const line of lines) {
    lineNo++;
    if (lineNo === 1) {
      const header = checkHeader(line);
      if (!header.ok) {
        issues.push({ ...header.error, file, line: 1 });
        break;
      }
      continue;
    }
    if (line === '') continue;
    const row = parseRow(line, digits);
    const problem = row.ok ? series.add(row.value) : row.error;
    if (problem) {
      issues.push({ ...problem, file, line: lineNo });
      if (issues.length >= MAX_ISSUES_PER_FILE) break;
    } else rows++;
  }
  lines.close();
  return { file, rows, issues };
}
