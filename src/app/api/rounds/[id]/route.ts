import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  const round = await prisma.round.findUnique({ where: { id: params.id } });
  if (!round) {
    return NextResponse.json({ error: 'Round not found' }, { status: 404 });
  }

  const safe = {
    id: round.id,
    createdAt: round.createdAt,
    status: round.status,
    nonce: round.nonce,
    commitHex: round.commitHex,
    serverSeed: round.status === 'REVEALED' ? round.serverSeed : null,
    clientSeed: round.clientSeed,
    combinedSeed:
      round.status === 'REVEALED' || round.status === 'STARTED'
        ? round.combinedSeed
        : null,
    pegMapHash: round.pegMapHash,
    rows: round.rows,
    dropColumn: round.dropColumn,
    binIndex: round.binIndex,
    payoutMultiplier: round.payoutMultiplier,
    betCents: round.betCents,
    path: round.pathJson,
    revealedAt: round.revealedAt,
  };

  return NextResponse.json(safe);
}
