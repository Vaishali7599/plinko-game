import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const limitParam = req.nextUrl.searchParams.get('limit');
  const limit = limitParam ? Math.min(50, Math.max(1, Number(limitParam))) : 20;

  const rounds = await prisma.round.findMany({
    orderBy: { createdAt: 'desc' },
    take: limit,
  });

  const safe = rounds.map((r) => ({
    id: r.id,
    createdAt: r.createdAt,
    status: r.status,
    nonce: r.nonce,
    commitHex: r.commitHex,
    serverSeed: r.status === 'REVEALED' ? r.serverSeed : null,
    clientSeed: r.clientSeed,
    combinedSeed:
      r.status === 'REVEALED' || r.status === 'STARTED' ? r.combinedSeed : null,
    pegMapHash: r.pegMapHash,
    rows: r.rows,
    dropColumn: r.dropColumn,
    binIndex: r.binIndex,
    payoutMultiplier: r.payoutMultiplier,
    betCents: r.betCents,
    path: r.pathJson,
    revealedAt: r.revealedAt,
  }));

  return NextResponse.json(safe);
}
