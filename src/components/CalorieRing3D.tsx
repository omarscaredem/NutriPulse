import React from 'react';

interface CalorieRing3DProps {
  eaten: number;
  target: number;
  burned: number;
}

export const CalorieRing3D: React.FC<CalorieRing3DProps> = ({ eaten, target, burned }) => {
  const effectiveTarget = target + Math.round(burned * 0.5);
  const remaining = effectiveTarget - eaten;
  const pct = Math.min(100, Math.round((eaten / Math.max(1, effectiveTarget)) * 100));

  const radius = 66;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="relative flex h-44 w-44 shrink-0 items-center justify-center">
      {/* Outer Ambient 3D Halo Glow */}
      <div className="pointer-events-none absolute inset-2 rounded-full bg-gradient-to-tr from-emerald-500/30 via-teal-400/20 to-cyan-400/25 blur-2xl" />

      {/* Glass Toroidal Rim Housing */}
      <div className="relative flex h-40 w-40 items-center justify-center rounded-full border border-white/25 bg-gradient-to-b from-white/15 to-black/10 shadow-[inset_0_2px_10px_rgba(255,255,255,0.22),0_16px_40px_rgba(0,0,0,0.35)] dark:border-white/15 dark:from-white/[0.08] dark:to-black/40">
        <svg className="h-40 w-40 -rotate-90 drop-shadow-[0_0_12px_rgba(48,232,189,0.55)]" viewBox="0 0 160 160">
          <defs>
            <linearGradient id="spatialRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#30E8BD" />
              <stop offset="50%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#06B6D4" />
            </linearGradient>
          </defs>
          {/* Base Sculpted Track */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="13"
            className="text-slate-200/70 dark:text-white/[0.08]"
          />
          {/* Luminous 3D Energy Arc */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke="url(#spatialRingGrad)"
            strokeWidth="13"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-700 ease-out"
          />
        </svg>

        {/* Floating Inner Glass Telemetry Core */}
        <div className="absolute inset-5 flex flex-col items-center justify-center rounded-full border border-white/40 bg-white/85 text-center shadow-inner backdrop-blur-md dark:border-white/10 dark:bg-[#0D1318]/90">
          <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
            {remaining >= 0 ? 'Remaining' : 'Surplus'}
          </span>
          <span className="mt-0.5 font-display text-3xl font-extrabold leading-none tabular-nums text-slate-900 dark:text-white">
            {Math.abs(remaining)}
          </span>
          <span className="mt-1 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
            {eaten} / {effectiveTarget} kcal
          </span>
        </div>
      </div>
    </div>
  );
};
