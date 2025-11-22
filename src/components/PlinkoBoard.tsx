'use client';

import React, { useEffect, useMemo, useState } from 'react';
import type { Direction } from '@/lib/engine';

interface PlinkoBoardProps {
  rows: number;
  bins: number;
  path: Direction[] | null;
  dropColumn: number;
  binIndex: number | null;
  isDropping: boolean;
  tilt: boolean;
  debug: boolean;
  golden: boolean;
  onLanded?: () => void;
}

interface StepPos {
  xPercent: number;
  yPercent: number;
}

export function PlinkoBoard(props: PlinkoBoardProps) {
  const {
    rows,
    bins,
    path,
    dropColumn,
    binIndex,
    isDropping,
    tilt,
    debug,
    golden,
    onLanded,
  } = props;

  const [stepIndex, setStepIndex] = useState(0);

  // Precompute a simple visual path from decisions
  const steps: StepPos[] = useMemo(() => {
    const s: StepPos[] = [];
    let x = dropColumn;

    const totalSteps = path?.length ?? rows;

    for (let i = 0; i <= totalSteps; i++) {
      const t = totalSteps === 0 ? 0 : i / totalSteps;

      if (path && i > 0 && i <= path.length) {
        const dir = path[i - 1];
        if (dir === 'L') x -= 0.5;
        else x += 0.5;

        // Snap to final bin at last step
        if (i === path.length && binIndex != null) {
          x = binIndex;
        }
      }

      const xPercent = (Math.max(0, Math.min(bins - 1, x)) / (bins - 1)) * 100;
      const yPercent = t * 100;

      s.push({ xPercent, yPercent });
    }

    return s;
  }, [bins, rows, path, binIndex, dropColumn]);

  // Animate step-by-step when dropping
  useEffect(() => {
    if (!isDropping || !path) {
      setStepIndex(0);
      return;
    }

    let cancelled = false;
    const totalSteps = path.length;
    const stepDuration = 120; // ms per row

    function loop(current: number) {
      if (cancelled) return;
      setStepIndex(current);
      if (current >= totalSteps) {
        if (onLanded) onLanded();
        return;
      }
      setTimeout(() => loop(current + 1), stepDuration);
    }

    loop(0);

    return () => {
      cancelled = true;
    };
  }, [isDropping, path, onLanded]);

  const currentStep =
    steps[Math.min(stepIndex, steps.length - 1)] ?? ({
      xPercent: 50,
      yPercent: 0,
    } as StepPos);

  const outerBoardClass =
    'absolute inset-3 border border-slate-800 rounded-xl transition-transform duration-200 ' +
    (tilt ? 'rotate-[-5deg]' : '');

  return (
    <div className="relative w-full aspect-[3/4] bg-gradient-to-b from-slate-900 to-slate-950 rounded-xl border border-slate-800 overflow-hidden">
      <div className={outerBoardClass}>
        <div className="relative w-full h-full">
          {/* Peg rows */}
          {Array.from({ length: rows }).map((_, r) => (
            <div
              key={r}
              className="absolute left-0 right-0"
              style={{ top: `${(r / rows) * 100}%` }}
            >
              <div className="flex justify-center gap-2">
                {Array.from({ length: r + 1 }).map((__, i) => {
                  const pegClass =
                    'w-1.5 h-1.5 rounded-full bg-slate-500/60 ' +
                    (debug
                      ? 'shadow-[0_0_4px_rgba(34,197,94,0.9)]'
                      : '');
                  return <div key={i} className={pegClass} />;
                })}
              </div>
            </div>
          ))}

          {/* Bins */}
          <div className="absolute bottom-1 left-0 right-0 flex justify-between px-4">
            {Array.from({ length: bins }).map((_, i) => {
              const binClass =
                'flex-1 mx-0.5 h-6 rounded-t-full bg-slate-800/80 relative overflow-hidden ' +
                (binIndex === i && !isDropping
                  ? 'animate-pulse bg-emerald-500/70'
                  : '');
              return (
                <div key={i} className={binClass}>
                  <div className="absolute inset-x-0 bottom-0 text-[10px] text-center text-slate-300/80">
                    {i}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Ball */}
          <div
            aria-hidden="true"
            className={
              'absolute w-4 h-4 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.8)] transition-transform duration-120 ease-out ' +
              (golden
                ? 'ring-2 ring-yellow-300 shadow-[0_0_12px_gold]'
                : '')
            }
            style={{
              transform: `translate(-50%, -50%) translate(${currentStep.xPercent}%, ${currentStep.yPercent}%)`,
            }}
          />
        </div>
      </div>

      {/* Debug overlay */}
      {debug && (
        <div className="absolute top-2 left-2 text-[10px] bg-black/60 px-2 py-1 rounded-md">
          Debug grid (G) – showing peg positions
        </div>
      )}
    </div>
  );
}
