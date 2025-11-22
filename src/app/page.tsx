'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PlinkoBoard } from '@/components/PlinkoBoard';
import { Paytable } from '@/components/Paytable';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { Direction } from '@/lib/engine';

type RoundState = {
  id: string | null;
  commitHex: string | null;
  nonce: string | null;
  status: 'READY' | 'STARTED' | 'REVEALED' | 'IDLE';
};

const ROWS = 12;
const BINS = 13;
const CENTER_BIN = 6;

export default function GamePage() {
  const [round, setRound] = useState<RoundState>({
    id: null,
    commitHex: null,
    nonce: null,
    status: 'IDLE',
  });

  const [dropColumn, setDropColumn] = useState<number>(CENTER_BIN);
  const [bet, setBet] = useState<string>('100');
  const [clientSeed, setClientSeed] = useState<string>('player-seed');
  const [path, setPath] = useState<Direction[] | null>(null);
  const [binIndex, setBinIndex] = useState<number | null>(null);
  const [payoutMultiplier, setPayoutMultiplier] = useState<number | null>(null);
  const [isDropping, setIsDropping] = useState(false);
  const [mute, setMute] = useState(false);
  const [tilt, setTilt] = useState(false);
  const [debug, setDebug] = useState(false);
  const [lastBins, setLastBins] = useState<number[]>([]);
  const reducedMotion = useReducedMotion();

  const tickSoundRef = useRef<HTMLAudioElement | null>(null);
  const winSoundRef = useRef<HTMLAudioElement | null>(null);

  // Load sounds
  useEffect(() => {
    if (typeof Audio !== 'undefined') {
      tickSoundRef.current = new Audio('/sounds/tick.mp3');
      winSoundRef.current = new Audio('/sounds/win.mp3');
    }
  }, []);

  // Golden ball if last 3 land at center
  const golden = useMemo(
    () =>
      lastBins.length >= 3 &&
      lastBins.slice(-3).every((b) => b === CENTER_BIN),
    [lastBins],
  );

  async function createRound() {
    const res = await fetch('/api/rounds/commit', { method: 'POST' });
    if (!res.ok) return;
    const data = await res.json();
    setRound({
      id: data.roundId,
      commitHex: data.commitHex,
      nonce: data.nonce,
      status: 'READY',
    });
    setPath(null);
    setBinIndex(null);
    setPayoutMultiplier(null);
  }

  useEffect(() => {
    createRound();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleDrop() {
    if (!round.id || round.status !== 'READY') return;
    if (isDropping) return;

    const betCents = Number(bet);
    if (!Number.isFinite(betCents) || betCents <= 0) return;

    setIsDropping(true);

    const payload = {
      clientSeed: clientSeed.trim() || 'anon',
      betCents,
      dropColumn,
    };

    const res = await fetch(`/api/rounds/${round.id}/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      setIsDropping(false);
      return;
    }

    const data = await res.json();
    setRound((prev) => ({ ...prev, status: 'STARTED' }));
    setPath(data.path);
    setBinIndex(data.binIndex);
    setPayoutMultiplier(data.payoutMultiplier);

    if (!mute && tickSoundRef.current && !reducedMotion) {
      tickSoundRef.current.currentTime = 0;
      tickSoundRef.current.play().catch(() => {});
    }
  }

  async function handleLanded() {
    setIsDropping(false);
    if (!round.id) return;

    if (!mute && winSoundRef.current) {
      winSoundRef.current.currentTime = 0;
      winSoundRef.current.play().catch(() => {});
    }

    if (binIndex != null) {
      setLastBins((prev) => [...prev.slice(-4), binIndex]);
    }

    const res = await fetch(`/api/rounds/${round.id}/reveal`, {
      method: 'POST',
    });
    if (res.ok) {
      await res.json();
      setRound((prev) => ({
        ...prev,
        status: 'REVEALED',
      }));
    }

    setTimeout(() => {
      createRound();
    }, 500);
  }

  // Keyboard controls
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setDropColumn((c) => Math.max(0, c - 1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setDropColumn((c) => Math.min(BINS - 1, c + 1));
      } else if (e.key === ' ') {
        e.preventDefault();
        handleDrop();
      } else if (e.key === 'm' || e.key === 'M') {
        setMute((m) => !m);
      } else if (e.key === 't' || e.key === 'T') {
        setTilt((t) => !t); // TILT mode
      } else if (e.key === 'g' || e.key === 'G') {
        setDebug((d) => !d); // Debug grid
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handleDrop]);

  const effectivePath = reducedMotion ? null : path;

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      <div className="flex-1 flex flex-col items-center gap-2">
        <PlinkoBoard
          rows={ROWS}
          bins={BINS}
          path={effectivePath}
          dropColumn={dropColumn}
          binIndex={binIndex}
          isDropping={isDropping}
          tilt={tilt}
          debug={debug}
          golden={golden}
          onLanded={handleLanded}
        />

        <Paytable highlight={binIndex} />
      </div>

      {/* Controls + Fairness sidebar */}
      <section className="w-full lg:w-72 flex flex-col gap-4">
        <div className="border border-slate-800 rounded-xl p-3 bg-slate-900/60">
          <h2 className="font-semibold mb-2 text-sm">Controls</h2>

          <label className="flex flex-col gap-1 mb-2 text-xs">
            Drop column: {dropColumn}
            <input
              type="range"
              min={0}
              max={BINS - 1}
              value={dropColumn}
              onChange={(e) => setDropColumn(Number(e.target.value))}
            />
          </label>

          <label className="flex flex-col gap-1 mb-2 text-xs">
            Bet (cents)
            <input
              className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-sm"
              type="number"
              min={1}
              value={bet}
              onChange={(e) => setBet(e.target.value)}
            />
          </label>

          <label className="flex flex-col gap-1 mb-2 text-xs">
            Client seed
            <input
              className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-sm"
              type="text"
              value={clientSeed}
              onChange={(e) => setClientSeed(e.target.value)}
              placeholder="Your random phrase"
            />
          </label>

          <div className="flex items-center justify-between mt-3 gap-2">
            <button
              type="button"
              className="flex-1 px-3 py-2 rounded-lg bg-emerald-500 text-slate-950 font-semibold text-sm disabled:opacity-40 disabled:cursor-not-allowed"
              onClick={handleDrop}
              disabled={!round.id || round.status !== 'READY' || isDropping}
            >
              {isDropping ? 'Dropping…' : 'Drop (Space)'}
            </button>
            <button
              type="button"
              className={
                'px-3 py-2 rounded-lg border text-xs ' +
                (mute
                  ? 'bg-slate-800 border-slate-600'
                  : 'bg-slate-900 border-emerald-400')
              }
              onClick={() => setMute((m) => !m)}
            >
              {mute ? 'Unmute' : 'Mute'}
            </button>
          </div>

          <div className="text-[11px] text-slate-400 mt-2">
            Keyboard: ← → to move, Space to drop, T = tilt mode, G = debug
            grid, M = mute.
          </div>
        </div>

        <div className="border border-slate-800 rounded-xl p-3 bg-slate-900/60 text-xs">
          <h2 className="font-semibold mb-2">Fairness (this round)</h2>
          <div className="flex flex-col gap-1">
            <div>
              <span className="text-slate-400">Round ID:</span>{' '}
              <span className="font-mono break-all">
                {round.id ?? '—'}
              </span>
            </div>
            <div>
              <span className="text-slate-400">Status:</span>{' '}
              <span>{round.status}</span>
            </div>
            <div className="break-all">
              <span className="text-slate-400">Commit:</span>{' '}
              <span className="font-mono">
                {round.commitHex?.slice(0, 16) ?? '—'}…
              </span>
            </div>
            <div className="break-all">
              <span className="text-slate-400">Nonce:</span>{' '}
              <span className="font-mono">
                {round.nonce ?? '—'}
              </span>
            </div>
            <div>
              <span className="text-slate-400">Bin index:</span>{' '}
              <span className="font-mono">
                {binIndex != null ? binIndex : '—'}
              </span>
            </div>
            <div>
              <span className="text-slate-400">Payout:</span>{' '}
              {payoutMultiplier != null && bet
                ? `x${payoutMultiplier.toFixed(2)} = ${
                    Number(bet) * payoutMultiplier
                  }`
                : '—'}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
