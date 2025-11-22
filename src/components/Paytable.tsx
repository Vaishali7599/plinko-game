'use client';

import React from 'react';
import { PAYTABLE } from '@/lib/engine';

interface PaytableProps {
  highlight: number | null;
}

export function Paytable({ highlight }: PaytableProps) {
  return (
    <div className="w-full mt-3 text-xs">
      <div className="font-semibold mb-1">Paytable (multiplier)</div>
      <div className="flex gap-1 overflow-x-auto rounded-md border border-slate-800 p-1 bg-slate-900/70">
        {PAYTABLE.map((m, i) => (
          <div
            key={i}
            className={
              'flex flex-col items-center justify-center px-2 py-1 rounded-md min-w-[32px] ' +
              (highlight === i
                ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-300'
                : 'bg-slate-800/80 text-slate-200')
            }
          >
            <div className="text-[10px] text-slate-400">Bin {i}</div>
            <div className="font-mono text-xs">x{m}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
