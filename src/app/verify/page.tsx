'use client';

import { useState } from 'react';
import type { Direction } from '@/lib/engine';

interface VerifyResult {
  commitHex: string;
  combinedSeed: string;
  pegMapHash: string;
  binIndex: number;
  path: Direction[];
  rows: number;
}

export default function VerifyPage() {
  const [serverSeed, setServerSeed] = useState('');
  const [clientSeed, setClientSeed] = useState('');
  const [nonce, setNonce] = useState('');
  const [dropColumn, setDropColumn] = useState('6');
  const [roundId, setRoundId] = useState('');
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [roundData, setRoundData] = useState<any | null>(null);
  const [match, setMatch] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMatch(null);
    setResult(null);
    setRoundData(null);

    const params = new URLSearchParams({
      serverSeed,
      clientSeed,
      nonce,
      dropColumn,
    });

    const verifyRes = await fetch(`/api/verify?${params.toString()}`);
    if (!verifyRes.ok) {
      setLoading(false);
      return;
    }
    const verifyData: VerifyResult = await verifyRes.json();
    setResult(verifyData);

    if (roundId) {
      const rdRes = await fetch(`/api/rounds/${roundId}`);
      if (rdRes.ok) {
        const rd = await rdRes.json();
        setRoundData(rd);
        const ok =
          rd.commitHex === verifyData.commitHex &&
          rd.pegMapHash === verifyData.pegMapHash &&
          rd.binIndex === verifyData.binIndex &&
          rd.dropColumn === Number(dropColumn);
        setMatch(ok);
      }
    }

    setLoading(false);
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-xl font-semibold mb-3">Verifier</h2>
      <p className="text-sm text-slate-300 mb-4">
        Recompute the outcome from inputs and optionally compare with a stored round.
      </p>

      <form
        onSubmit={handleSubmit}
        className="border border-slate-800 rounded-xl p-3 bg-slate-900/70 flex flex-col gap-2 text-xs"
      >
        <label className="flex flex-col gap-1">
          Server seed (hex)
          <input
            className="px-2 py-1 rounded bg-slate-950 border border-slate-700 font-mono text-[11px]"
            value={serverSeed}
            onChange={(e) => setServerSeed(e.target.value)}
            required
          />
        </label>
        <label className="flex flex-col gap-1">
          Client seed
          <input
            className="px-2 py-1 rounded bg-slate-950 border border-slate-700 font-mono text-[11px]"
            value={clientSeed}
            onChange={(e) => setClientSeed(e.target.value)}
            required
          />
        </label>
        <label className="flex flex-col gap-1">
          Nonce
          <input
            className="px-2 py-1 rounded bg-slate-950 border border-slate-700 font-mono text-[11px]"
            value={nonce}
            onChange={(e) => setNonce(e.target.value)}
            required
          />
        </label>
        <label className="flex flex-col gap-1">
          Drop column (0–12)
          <input
            className="px-2 py-1 rounded bg-slate-950 border border-slate-700 font-mono text-[11px]"
            type="number"
            min={0}
            max={12}
            value={dropColumn}
            onChange={(e) => setDropColumn(e.target.value)}
            required
          />
        </label>
        <label className="flex flex-col gap-1">
          Stored round ID (optional, to compare)
          <input
            className="px-2 py-1 rounded bg-slate-950 border border-slate-700 font-mono text-[11px]"
            value={roundId}
            onChange={(e) => setRoundId(e.target.value)}
          />
        </label>

        <button
          type="submit"
          className="mt-2 px-3 py-2 rounded-lg bg-emerald-500 text-slate-950 font-semibold text-xs self-start disabled:opacity-50"
          disabled={loading}
        >
          {loading ? 'Verifying…' : 'Verify'}
        </button>
      </form>

      {result && (
        <div className="mt-4 border border-slate-800 rounded-xl p-3 bg-slate-900/60 text-xs">
          <div className="font-semibold mb-1">Recomputed Result</div>
          <div className="break-all">
            <span className="text-slate-400">Commit:</span>{' '}
            <span className="font-mono">{result.commitHex}</span>
          </div>
          <div className="break-all">
            <span className="text-slate-400">Combined seed:</span>{' '}
            <span className="font-mono">{result.combinedSeed}</span>
          </div>
          <div className="break-all">
            <span className="text-slate-400">Peg map hash:</span>{' '}
            <span className="font-mono">{result.pegMapHash}</span>
          </div>
          <div>
            <span className="text-slate-400">Bin index:</span>{' '}
            <span className="font-mono">{result.binIndex}</span>
          </div>
          <div className="mt-2">
            <span className="text-slate-400">Path:</span>{' '}
            <span className="font-mono">
              {result.path.join('')}
            </span>
          </div>
        </div>
      )}

      {roundData && (
        <div className="mt-4 border border-slate-800 rounded-xl p-3 bg-slate-900/60 text-xs">
          <div className="flex items-center justify-between mb-1">
            <span className="font-semibold">Stored Round</span>
            {match != null && (
              <span
                className={
                  match ? 'text-emerald-400 font-semibold' : 'text-red-400'
                }
              >
                {match ? '✅ Match' : '❌ Mismatch'}
              </span>
            )}
          </div>
          <div className="break-all">
            <span className="text-slate-400">Round ID:</span>{' '}
            <span className="font-mono">{roundData.id}</span>
          </div>
          <div className="break-all">
            <span className="text-slate-400">Commit:</span>{' '}
            <span className="font-mono">{roundData.commitHex}</span>
          </div>
          <div>
            <span className="text-slate-400">Drop column:</span>{' '}
            <span className="font-mono">{roundData.dropColumn}</span>
          </div>
          <div>
            <span className="text-slate-400">Bin index:</span>{' '}
            <span className="font-mono">{roundData.binIndex}</span>
          </div>
        </div>
      )}
    </div>
  );
}
