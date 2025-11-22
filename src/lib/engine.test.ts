import { describe, it, expect } from 'vitest';
import {
  computeCommitHex,
  computeCombinedSeed,
} from './crypto';
import { seedFromCombinedSeed, createXorshift32 } from './prng';
import { ROWS, runEngine } from './engine';

describe('Provably fair combiner + PRNG', () => {
  const serverSeed =
    'b2a5f3f32a4d9c6ee7a8c1d33456677890abcdeffedcba0987654321ffeeddcc';
  const nonce = '42';
  const clientSeed = 'candidate-hello';

  it('matches commitHex test vector', () => {
    const commitHex = computeCommitHex(serverSeed, nonce);
    expect(commitHex).toBe(
      'bb9acdc67f3f18f3345236a01f0e5072596657a9005c7d8a22cff061451a6b34',
    );
  });

  it('matches combinedSeed test vector', () => {
    const combinedSeed = computeCombinedSeed(serverSeed, clientSeed, nonce);
    expect(combinedSeed).toBe(
      'e1dddf77de27d395ea2be2ed49aa2a59bd6bf12ee8d350c16c008abd406c07e0',
    );
  });

  it('xorshift32 first 5 rand() match reference', () => {
    const combinedSeed = computeCombinedSeed(serverSeed, clientSeed, nonce);
    const seed = seedFromCombinedSeed(combinedSeed);
    const rng = createXorshift32(seed);

    const vals = Array.from({ length: 5 }, () => rng.next());
    const rounded = vals.map((v) => Number(v.toFixed(10)));

    expect(rounded).toEqual([
      0.1106166649,
      0.7625129214,
      0.0439292176,
      0.4578678815,
      0.3438999297,
    ]);
  });

  it('engine returns binIndex=6 for center drop', () => {
    const combinedSeed = computeCombinedSeed(serverSeed, clientSeed, nonce);
    const seed = seedFromCombinedSeed(combinedSeed);
    const rng = createXorshift32(seed);

    const res = runEngine(ROWS, 6, rng);
    expect(res.binIndex).toBe(6);
  });
});
