import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { computeCommitHex, computeCombinedSeed } from '@/lib/crypto';
import { seedFromCombinedSeed, createXorshift32 } from '@/lib/prng';
import { runEngine, ROWS } from '@/lib/engine';

const VerifySchema = z.object({
  serverSeed: z.string().min(1),
  clientSeed: z.string().min(1),
  nonce: z.string().min(1),
  dropColumn: z.coerce.number().int().min(0).max(12),
  rows: z.coerce.number().int().min(1).max(64).default(ROWS),
});

export async function GET(req: NextRequest) {
  const params = Object.fromEntries(req.nextUrl.searchParams.entries());
  const parsed = VerifySchema.safeParse(params);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid params', details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { serverSeed, clientSeed, nonce, dropColumn, rows } = parsed.data;

  const commitHex = computeCommitHex(serverSeed, nonce);
  const combinedSeed = computeCombinedSeed(serverSeed, clientSeed, nonce);
  const seed = seedFromCombinedSeed(combinedSeed);
  const rng = createXorshift32(seed);
  const result = runEngine(rows, dropColumn, rng);

  return NextResponse.json({
    commitHex,
    combinedSeed,
    pegMapHash: result.pegMapHash,
    binIndex: result.binIndex,
    path: result.path,
    rows,
  });
}
