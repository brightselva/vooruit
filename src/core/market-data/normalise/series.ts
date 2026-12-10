import { BarsBuilder, type Bar, type Bars } from '../bars.ts';
import type { RuleIssue } from './mt5-row.ts';

export interface Overlap {
  /** Name of the later export, which wins. */
  file: string;
  from: number;
  to: number;
  droppedBars: number;
}

/**
 * Merges the exports of one symbol into a single strictly increasing series.
 * V-06: timestamps strictly increase within a file. V-08: when an export overlaps the previous one,
 * the later export wins and the overlap is reported.
 */
export class SeriesBuilder {
  private readonly builder = new BarsBuilder();
  private readonly overlapList: Overlap[] = [];
  private file = '';
  private fileBars = 0;

  startFile(name: string): void {
    this.file = name;
    this.fileBars = 0;
  }

  add(bar: Bar): RuleIssue | null {
    const last = this.builder.lastTime;
    if (this.fileBars === 0 && last !== undefined && bar.t <= last) {
      const dropped = this.builder.truncateFrom(bar.t);
      this.overlapList.push({ file: this.file, from: bar.t, to: last, droppedBars: dropped });
    } else if (last !== undefined && bar.t <= last) {
      return {
        rule: 'V-06',
        message: `timestamp ${bar.t} is not after the previous bar (${last}): duplicate or out of order`,
      };
    }
    this.builder.push(bar);
    this.fileBars++;
    return null;
  }

  get overlaps(): readonly Overlap[] {
    return this.overlapList;
  }

  build(): Bars {
    return this.builder.build();
  }
}
