import type { Direction } from './engine';

export interface RoundPathPayload {
  path: Direction[];
  binIndex: number;
  payoutMultiplier: number;
}
