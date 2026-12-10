import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { decodeVbar } from '#core/market-data/vbar.ts';
import { manifestSchema } from '#core/schema/manifest.ts';

/**
 * E02-S03-T01: measures partition sizes and decode time, and prototypes delta encoding to decide whether
 * VBAR v2 is worth it (market data spec §6.2). A measurement tool, not shipped code.
 */
export interface Measurement {
  partitions: number;
  totalGzBytes: number;
  /** Largest and median partition, gzip bytes. */
  maxGzBytes: number;
  medianGzBytes: number;
  /** Median / worst `DecompressionStream` + decode time over all partitions, milliseconds (this machine, not a phone). */
  decodeMsMedian: number;
  decodeMsMax: number;
  /** gzip size of the same data with delta + zigzag + varint columns, summed over a sample of partitions. */
  sampleV1GzBytes: number;
  sampleV2GzBytes: number;
}

const median = (values: number[]): number => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)] ?? 0;

async function gunzip(gz: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([gz as BlobPart]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** Prototype of VBAR v2: every column as zigzag-varint deltas. */
function deltaVarint(columns: ArrayLike<number>[]): Uint8Array {
  const out: number[] = [];
  for (const column of columns) {
    let previous = 0;
    for (let i = 0; i < column.length; i++) {
      const delta = (column[i] ?? 0) - previous;
      previous = column[i] ?? 0;
      let value = delta >= 0 ? delta * 2 : -delta * 2 - 1;
      while (value >= 128) {
        out.push((value % 128) | 128);
        value = Math.floor(value / 128);
      }
      out.push(value);
    }
  }
  return Uint8Array.from(out);
}

export async function measureDataset(dir: string, sampleEvery = 8): Promise<Measurement> {
  const manifest = manifestSchema.parse(JSON.parse(await readFile(join(dir, 'manifest.json'), 'utf8')));
  const sizes: number[] = [];
  const times: number[] = [];
  let sampleV1 = 0;
  let sampleV2 = 0;
  let index = 0;
  for (const inst of manifest.instruments) {
    for (const p of inst.partitions) {
      const gz = await readFile(join(dir, `${p.id}.vbar.gz`));
      sizes.push(gz.length);
      const started = performance.now();
      const decoded = decodeVbar(await gunzip(gz));
      times.push(performance.now() - started);
      if (!decoded.ok) throw new Error(`${p.id}: ${decoded.error}`);
      if (index++ % sampleEvery === 0) {
        const { bars } = decoded.value;
        sampleV1 += gz.length;
        sampleV2 += gzipSync(deltaVarint([bars.t, bars.o, bars.h, bars.l, bars.c, bars.tv, bars.sp]), {
          level: 9,
        }).length;
      }
    }
  }
  return {
    partitions: sizes.length,
    totalGzBytes: sizes.reduce((a, b) => a + b, 0),
    maxGzBytes: Math.max(...sizes),
    medianGzBytes: median(sizes),
    decodeMsMedian: median(times),
    decodeMsMax: Math.max(...times),
    sampleV1GzBytes: sampleV1,
    sampleV2GzBytes: sampleV2,
  };
}
