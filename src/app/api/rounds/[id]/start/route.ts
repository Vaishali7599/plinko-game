import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { computeCombinedSeed } from '@/lib/crypto';
import { seedFromCombinedSeed, createXorshift32 } from '@/lib/prng';
import { ROWS, runEngine } from '@/lib/engine';

const StartSchema = z.object({
  clientSeed: z.string().min(1).max(256),
  betCents: z.number().int().min(1).max(1000000),
  dropColumn: z.number().int().min(0).max(12),
});

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const roundId = params.id;
  const json = await req.json();
  const parsed = StartSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid payload', details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { clientSeed, betCents, dropColumn } = parsed.data;

  const round = await prisma.round.findUnique({ where: { id: roundId } });
  if (!round) {
    return NextResponse.json({ error: 'Round not found' }, { status: 404 });
  }
  if (round.status !== 'CREATED') {
    return NextResponse.json(
      { error: 'Round already started or revealed' },
      { status: 400 },
    );
  }

  const combinedSeed = computeCombinedSeed(
    round.serverSeedSecret,
    clientSeed,
    round.nonce,
  );
  const seed = seedFromCombinedSeed(combinedSeed);
  const rng = createXorshift32(seed);

  const engineRes = runEngine(ROWS, dropColumn, rng);

  const updated = await prisma.round.update({
    where: { id: roundId },
    data: {
      status: 'STARTED',
      clientSeed,
      combinedSeed,
      pegMapHash: engineRes.pegMapHash,
      dropColumn,
      binIndex: engineRes.binIndex,
      payoutMultiplier: engineRes.payoutMultiplier,
      betCents,
      pathJson: engineRes.path,
    },
  });

  return NextResponse.json({
    roundId: updated.id,
    pegMapHash: updated.pegMapHash,
    rows: updated.rows,
    binIndex: updated.binIndex,
    payoutMultiplier: updated.payoutMultiplier,
    path: engineRes.path,
  });
}
