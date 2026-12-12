import React from 'react';
import { Minus, Plus } from 'lucide-react';

interface HydrationVessel3DProps {
  currentMl: number;
  targetLiters: number;
  genotypeNote?: string;
  onAdjust: (deltaMl: number) => void;
}

export const HydrationVessel3D: React.FC<HydrationVessel3DProps> = ({
  currentMl,
  targetLiters,
  genotypeNote,
  onAdjust,
}) => {
  const targetMl = Math.max(1000, Math.round(targetLiters * 1000));
  const pct = Math.min(100, Math.round((currentMl / targetMl) * 100));
  const fillHeight = Math.max(10, pct);

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-300">
            Liquid Hydration
          </span>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-display text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white">
              {(currentMl / 1000).toFixed(2)}
            </span>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              / {targetLiters}L
            </span>
          </div>
          {genotypeNote && (
            <p className="mt-1 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
              {genotypeNote}
            </p>
          )}
        </div>

        {/* 3D Translucent Glass Cylinder Vessel */}
        <div className="relative flex h-28 w-16 shrink-0 items-end justify-center overflow-hidden rounded-[22px] border border-cyan-400/30 bg-gradient-to-b from-slate-200/50 via-white/30 to-cyan-500/10 shadow-[inset_0_2px_12px_rgba(255,255,255,0.45),0_12px_28px_rgba(6,182,212,0.22)] dark:border-cyan-300/20 dark:from-white/10 dark:via-white/[0.04] dark:to-cyan-500/15">
          {/* Specular Left Vertical Glass Highlight */}
          <div className="pointer-events-none absolute inset-y-2 left-1.5 z-20 w-1.5 rounded-full bg-gradient-to-b from-white/70 via-white/25 to-transparent" />
          {/* Top Glass Lip Rim */}
          <div className="pointer-events-none absolute inset-x-1 top-1 z-20 h-2.5 rounded-full border border-white/50 bg-white/20" />

          {/* Liquid Fill */}
          <div
            className="relative w-full transition-all duration-700 ease-out"
            style={{ height: `${fillHeight}%` }}
          >
            {/* Wave Surface */}
            <svg
              viewBox="0 0 120 18"
              preserveAspectRatio="none"
              className="absolute -top-2.5 left-0 h-3.5 w-[200%] animate-liquid-wave"
            >
              <path
                d="M0,10 C20,2 40,18 60,10 C80,2 100,18 120,10 L120,18 L0,18 Z"
                fill="rgba(34, 211, 238, 0.85)"
              />
            </svg>
            <div className="h-full w-full bg-gradient-to-t from-sky-600 via-cyan-500 to-cyan-300/90" />
            {/* Bubbles */}
            <span className="absolute bottom-3 left-3 h-1.5 w-1.5 rounded-full bg-white/60 animate-bounce" />
            <span className="absolute bottom-7 right-3 h-2 w-2 rounded-full bg-white/45 animate-pulse" />
          </div>

          {/* Center Percentage Overlay */}
          <span className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center font-display text-xs font-extrabold text-slate-900 drop-shadow dark:text-white">
            {pct}%
          </span>
        </div>
      </div>

      {/* Tactile Glass Controls */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onAdjust(-250)}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-slate-200/80 bg-slate-100 text-slate-600 transition hover:bg-slate-200 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:bg-white/15"
          aria-label="Remove 250ml water"
        >
          <Minus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onAdjust(250)}
          className="inline-flex h-10 flex-1 items-center justify-center gap-1 rounded-2xl bg-gradient-to-r from-cyan-500 to-sky-500 text-xs font-extrabold text-slate-950 shadow-lg shadow-cyan-500/25 transition hover:brightness-110 active:scale-95"
        >
          <Plus className="h-3.5 w-3.5" /> 250ml
        </button>
        <button
          type="button"
          onClick={() => onAdjust(500)}
          className="inline-flex h-10 flex-1 items-center justify-center gap-1 rounded-2xl border border-cyan-500/30 bg-cyan-500/15 text-xs font-extrabold text-cyan-700 transition hover:bg-cyan-500/25 active:scale-95 dark:text-cyan-300"
        >
          <Plus className="h-3.5 w-3.5" /> 500ml
        </button>
      </div>
    </div>
  );
};
