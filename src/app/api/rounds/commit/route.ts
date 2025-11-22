import { NextRequest, NextResponse } from 'next/server';
import { randomBytes } from 'crypto';
import { prisma } from '@/lib/prisma';
import { computeCommitHex } from '@/lib/crypto';

export async function POST(_req: NextRequest) {
  const serverSeed = randomBytes(32).toString('hex');
  const nonce = String(Math.floor(Math.random() * 1e12));

  const commitHex = computeCommitHex(serverSeed, nonce);

  const round = await prisma.round.create({
    data: {
      status: 'CREATED',
      nonce,
      commitHex,
      serverSeedSecret: serverSeed,
    },
  });

  return NextResponse.json({
    roundId: round.id,
    commitHex,
    nonce,
  });
}
