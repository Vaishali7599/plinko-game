export function seedFromCombinedSeed(combinedSeedHex: string): number {
  if (combinedSeedHex.length < 8) {
    throw new Error('combinedSeedHex too short');
  }
  const bytes = Buffer.from(combinedSeedHex.slice(0, 8), 'hex');
  return (
    ((bytes[0] << 24) | (bytes[1] << 16) | (bytes[2] << 8) | bytes[3]) >>> 0
  );
}

export interface Xorshift32 {
  next(): number;
  getState(): number;
}

export function createXorshift32(seed: number): Xorshift32 {
  let state = seed >>> 0;

  function step(): number {
    state ^= (state << 13) & 0xffffffff;
    state ^= state >>> 17;
    state ^= (state << 5) & 0xffffffff;
    state >>>= 0;
    return state;
  }

  return {
    next() {
      const val = step();
      return val / 0x100000000;
    },
    getState() {
      return state;
    },
  };
}
