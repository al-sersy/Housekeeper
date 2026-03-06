import { Position, Command, Direction } from '../types';

class IntervalUnion {
  private intervals: Array<[number, number]> = [];

  contains(value: number): boolean {
    const arr = this.intervals;
    let low = 0, high = arr.length - 1;

    while (low <= high) {
      const mid = (low + high) >> 1;
      const [start, end] = arr[mid];
      if (value < start) high = mid - 1;
      else if (value > end) low = mid + 1;
      else return true;
    }
    return false;
  }

  addInterval(rangeStart: number, rangeEnd: number): Array<[number, number]> {
    if (rangeStart > rangeEnd) [rangeStart, rangeEnd] = [rangeEnd, rangeStart];

    const newParts: Array<[number, number]> = [];

    let gapStart = rangeStart;
    for (const [start, end] of this.intervals) {
      if (end < gapStart) continue;
      if (start > rangeEnd) break;

      if (start > gapStart) {
        const gapEnd = Math.min(rangeEnd, start - 1);
        if (gapStart <= gapEnd) newParts.push([gapStart, gapEnd]);
      }
      gapStart = Math.max(gapStart, end + 1);
      if (gapStart > rangeEnd) break;
    }
    if (gapStart <= rangeEnd) newParts.push([gapStart, rangeEnd]);

    const updatedIntervals: Array<[number, number]> = [];
    let inserted = false;
    let mergedStart = rangeStart, mergedEnd = rangeEnd;

    for (const [start, end] of this.intervals) {
      if (end < mergedStart - 1) {
        updatedIntervals.push([start, end]);
        continue;
      }
      if (start > mergedEnd + 1) {
        if (!inserted) {
          updatedIntervals.push([mergedStart, mergedEnd]);
          inserted = true;
        }
        updatedIntervals.push([start, end]);
        continue;
      }
      mergedStart = Math.min(mergedStart, start);
      mergedEnd = Math.max(mergedEnd, end);
    }
    if (!inserted) updatedIntervals.push([mergedStart, mergedEnd]);

    this.intervals = updatedIntervals;
    return newParts;
  }
}

function findInsertionIndex(arr: number[], x: number): number {
  let low = 0, high = arr.length;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (arr[mid] < x) low = mid + 1;
    else high = mid;
  }
  return low;
}

function insertSortedUnique(arr: number[], key: number): void {
  const i = findInsertionIndex(arr, key);
  if (i < arr.length && arr[i] === key) return;
  arr.splice(i, 0, key);
}

export class RobotCleaningService {
  private static readonly MAX_TRACKABLE_STEPS = 10_000_000;

  private encodePosition(x: number, y: number): number {
    const a = x >= 0 ? 2 * x : -2 * x - 1;
    const b = y >= 0 ? 2 * y : -2 * y - 1;
    return a >= b ? a * a + a + b : b * b + a;
  }

  private getDirectionDelta(direction: Direction): Position {
    const deltas: Record<Direction, Position> = {
      north: { x: 0, y: 1 },
      east: { x: 1, y: 0 },
      south: { x: 0, y: -1 },
      west: { x: -1, y: 0 },
    };
    return deltas[direction];
  }

  async calculateUniquePlacesCleaned(start: Position, commands: Command[]): Promise<number> {
    if (commands.length === 0) return 1;

    let totalSteps = 0;
    for (const c of commands) totalSteps += c.steps;

    if (totalSteps <= RobotCleaningService.MAX_TRACKABLE_STEPS) {
      return this.calculateWithSet(start, commands);
    }
    return this.calculateWithIntervalUnions(start, commands);
  }

  private calculateWithSet(start: Position, commands: Command[]): number {
    const visited = new Set<number>();

    let x = start.x;
    let y = start.y;

    visited.add(this.encodePosition(x, y));

    for (const cmd of commands) {
      const { x: dx, y: dy } = this.getDirectionDelta(cmd.direction);

      for (let i = 0; i < cmd.steps; i++) {
        x += dx;
        y += dy;
        visited.add(this.encodePosition(x, y));
      }
    }
    return visited.size;
  }

  private calculateWithIntervalUnions(start: Position, commands: Command[]): number {
    const cleanedXIntervals = new Map<number, IntervalUnion>();
    const cleanedYIntervals = new Map<number, IntervalUnion>();

    const sortedYs: number[] = [];
    const sortedXs: number[] = [];

    const getCleanedXIntervals = (y: number): IntervalUnion => {
      let union = cleanedXIntervals.get(y);
      if (!union) {
        union = new IntervalUnion();
        cleanedXIntervals.set(y, union);
        insertSortedUnique(sortedYs, y);
      }
      return union;
    };

    const getCleanedYIntervals = (x: number): IntervalUnion => {
      let union = cleanedYIntervals.get(x);
      if (!union) {
        union = new IntervalUnion();
        cleanedYIntervals.set(x, union);
        insertSortedUnique(sortedXs, x);
      }
      return union;
    };

    getCleanedXIntervals(start.y).addInterval(start.x, start.x);
    getCleanedYIntervals(start.x).addInterval(start.y, start.y);
    let total = 1;

    let currentX = start.x;
    let currentY = start.y;

    for (const cmd of commands) {
      const delta = this.getDirectionDelta(cmd.direction);
      const nextX = currentX + delta.x * cmd.steps;
      const nextY = currentY + delta.y * cmd.steps;

      if (delta.y === 0) {
        const y = currentY;
        const xMin = Math.min(currentX, nextX);
        const xMax = Math.max(currentX, nextX);

        const row = getCleanedXIntervals(y);
        const newParts = row.addInterval(xMin, xMax);

        let added = 0;
        for (const [rangeStart, rangeEnd] of newParts) {
          added += (rangeEnd - rangeStart + 1);

          const startIdx = findInsertionIndex(sortedXs, rangeStart);
          for (let i = startIdx; i < sortedXs.length; i++) {
            const xCoord = sortedXs[i];
            if (xCoord > rangeEnd) break;
            if (cleanedYIntervals.get(xCoord)!.contains(y)) added -= 1;
          }
        }

        total += added;
      } else {
        const x = currentX;
        const yMin = Math.min(currentY, nextY);
        const yMax = Math.max(currentY, nextY);

        const col = getCleanedYIntervals(x);
        const newParts = col.addInterval(yMin, yMax);

        let added = 0;
        for (const [rangeStart, rangeEnd] of newParts) {
          added += (rangeEnd - rangeStart + 1);

          const startIdx = findInsertionIndex(sortedYs, rangeStart);
          for (let i = startIdx; i < sortedYs.length; i++) {
            const yCoord = sortedYs[i];
            if (yCoord > rangeEnd) break;
            if (cleanedXIntervals.get(yCoord)!.contains(x)) added -= 1;
          }
        }

        total += added;
      }

      currentX = nextX;
      currentY = nextY;
    }

    return total;
  }
}
