import crypto from 'crypto';

export function sha256Hex(input: string): string {
  return crypto.createHash('sha256').update(input, 'utf8').digest('hex');
}

export function computeCommitHex(serverSeed: string, nonce: string): string {
  return sha256Hex(`${serverSeed}:${nonce}`);
}

export function computeCombinedSeed(
  serverSeed: string,
  clientSeed: string,
  nonce: string,
): string {
  return sha256Hex(`${serverSeed}:${clientSeed}:${nonce}`);
}
