import { sha256Hex } from './crypto';
import { Xorshift32 } from './prng';

export type Direction = 'L' | 'R';

export interface EngineResult {
  pegMap: number[][];
  pegMapHash: string;
  path: Direction[];
  binIndex: number;
  payoutMultiplier: number;
}

export const PAYTABLE: number[] = [
  5.0, 2.5, 1.8, 1.4, 1.2, 1.0, 0.8, 1.0, 1.2, 1.4, 1.8, 2.5, 5.0,
];

export const ROWS = 12;
export const BINS = 13;

function clamp01(x: number): number {
  if (x < 0) return 0;
  if (x > 1) return 1;
  return x;
}

export function generatePegMap(rows: number, rng: Xorshift32): number[][] {
  const pegMap: number[][] = [];
  for (let r = 0; r < rows; r++) {
    const row: number[] = [];
    for (let i = 0; i < r + 1; i++) {
      const raw = 0.5 + (rng.next() - 0.5) * 0.2;
      const rounded = Number(raw.toFixed(6));
      row.push(rounded);
    }
    pegMap.push(row);
  }
  return pegMap;
}

export function runEngine(
  rows: number,
  dropColumn: number,
  rng: Xorshift32,
): EngineResult {
  const pegMap = generatePegMap(rows, rng);
  const pegMapHash = sha256Hex(JSON.stringify(pegMap));

  const path: Direction[] = [];
  let pos = 0;

  const center = Math.floor(rows / 2);
  const adj = (dropColumn - center) * 0.01;

  for (let r = 0; r < rows; r++) {
    const pegIndex = Math.min(pos, r);
    const leftBias = pegMap[r][pegIndex];
    const biasPrime = clamp01(leftBias + adj);

    const rnd = rng.next();
    if (rnd < biasPrime) {
      path.push('L');
    } else {
      path.push('R');
      pos += 1;
    }
  }

  const binIndex = pos;
  const payoutMultiplier = PAYTABLE[binIndex] ?? 0;

  return {
    pegMap,
    pegMapHash,
    path,
    binIndex,
    payoutMultiplier,
  };
}
