import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  const roundId = params.id;
  const round = await prisma.round.findUnique({ where: { id: roundId } });
  if (!round) {
    return NextResponse.json({ error: 'Round not found' }, { status: 404 });
  }

  if (round.status !== 'STARTED') {
    return NextResponse.json(
      { error: 'Round not in STARTED state' },
      { status: 400 },
    );
  }

  const updated = await prisma.round.update({
    where: { id: roundId },
    data: {
      status: 'REVEALED',
      serverSeed: round.serverSeedSecret,
      revealedAt: new Date(),
    },
  });

  return NextResponse.json({
    serverSeed: updated.serverSeed,
  });
}
