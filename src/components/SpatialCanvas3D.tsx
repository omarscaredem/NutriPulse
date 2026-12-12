import React, { useEffect, useRef } from 'react';

interface BioHelix3DProps {
  className?: string;
  genotype?: string;
  bloodGroup?: string;
}

/**
 * Real-time 60fps 3D perspective-projected & Z-buffered DNA Double Helix
 * with glossy specular sphere shading for Genotype & Blood Group visual telemetry.
 */
export const BioHelix3D: React.FC<BioHelix3DProps> = ({
  className = 'h-48 w-full',
  genotype = 'AA',
  bloodGroup = 'O+',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let angle = 0;
    let mouseTilt = 0;

    const handleMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseTilt = ((e.clientX - rect.left) / rect.width - 0.5) * 0.9;
    };
    canvas.addEventListener('mousemove', handleMove);

    const drawSphere = (
      x: number,
      y: number,
      r: number,
      baseColor: string,
      highlightColor: string,
      alpha: number
    ) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.28, highlightColor);
      g.addColorStop(1, baseColor);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1.5, r), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const render = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 300;
      const h = canvas.clientHeight || 190;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Soft ambient glow behind helix
      const bgGlow = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, w * 0.45);
      bgGlow.addColorStop(0, 'rgba(16, 185, 129, 0.22)');
      bgGlow.addColorStop(0.5, 'rgba(6, 182, 212, 0.10)');
      bgGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, w, h);

      angle += 0.018;
      const nodes: {
        x: number;
        y: number;
        z: number;
        r: number;
        c1: string;
        c2: string;
        pairX?: number;
        pairY?: number;
        pairZ?: number;
      }[] = [];

      const count = 16;
      const amp = Math.min(h * 0.28, 42);
      const spanX = w * 0.78;
      const startX = (w - spanX) / 2;

      for (let i = 0; i < count; i++) {
        const t = i / (count - 1);
        const x = startX + t * spanX;
        const phase = angle + t * Math.PI * 3.1 + mouseTilt;

        const y1 = h * 0.5 + Math.sin(phase) * amp;
        const z1 = Math.cos(phase);
        const scale1 = 0.72 + (z1 + 1) * 0.26;

        const y2 = h * 0.5 + Math.sin(phase + Math.PI) * amp;
        const z2 = Math.cos(phase + Math.PI);
        const scale2 = 0.72 + (z2 + 1) * 0.26;

        // Draw rung connector first
        ctx.save();
        ctx.strokeStyle =
          i % 3 === 0 ? 'rgba(244, 63, 94, 0.35)' : 'rgba(56, 189, 248, 0.28)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x, y1);
        ctx.lineTo(x, y2);
        ctx.stroke();
        ctx.restore();

        nodes.push({
          x,
          y: y1,
          z: z1,
          r: 6.5 * scale1,
          c1: '#047857',
          c2: '#34d399',
        });
        nodes.push({
          x,
          y: y2,
          z: z2,
          r: 6.5 * scale2,
          c1: i % 3 === 0 ? '#be123c' : '#0369a1',
          c2: i % 3 === 0 ? '#fb7185' : '#38bdf8',
        });
      }

      // Painter's algorithm Z-sort so front spheres cleanly overlap back spheres
      nodes.sort((a, b) => a.z - b.z);
      for (const n of nodes) {
        const alpha = 0.45 + ((n.z + 1) / 2) * 0.55;
        drawSphere(n.x, n.y, n.r, n.c1, n.c2, alpha);
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      canvas.removeEventListener('mousemove', handleMove);
    };
  }, [genotype, bloodGroup]);

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <canvas ref={canvasRef} className="h-full w-full cursor-grab" />
    </div>
  );
};

interface GoalOrb3DProps {
  variant: 'lose' | 'maintain';
  className?: string;
}

/**
 * Real-time 60fps 3D spatial glowing geometric orb for Lose Weight (amber metabolic core)
 * & Maintain Good Diet (emerald-cyan harmonic crystal spheres).
 */
export const GoalOrb3D: React.FC<GoalOrb3DProps> = ({ variant, className = 'h-32 w-full' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let t = 0;

    const palette =
      variant === 'lose'
        ? {
            glow: 'rgba(245, 158, 11, 0.35)',
            ring: 'rgba(251, 146, 60, 0.72)',
            coreDark: '#c2410c',
            coreMid: '#f59e0b',
            coreLight: '#fef08a',
            orbDark: '#e11d48',
            orbLight: '#fda4af',
          }
        : {
            glow: 'rgba(16, 185, 129, 0.32)',
            ring: 'rgba(56, 189, 248, 0.65)',
            coreDark: '#047857',
            coreMid: '#10b981',
            coreLight: '#a7f3d0',
            orbDark: '#0284c7',
            orbLight: '#7dd3fc',
          };

    const drawSphere = (x: number, y: number, r: number, dark: string, mid: string, light: string) => {
      const g = ctx.createRadialGradient(x - r * 0.32, y - r * 0.32, r * 0.08, x, y, r);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.25, light);
      g.addColorStop(0.65, mid);
      g.addColorStop(1, dark);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };

    const render = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 220;
      const h = canvas.clientHeight || 130;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      t += 0.022;
      const cx = w / 2;
      const cy = h / 2;

      // Ambient halo
      const halo = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.min(w, h) * 0.56);
      halo.addColorStop(0, palette.glow);
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, w, h);

      // Orbiting particles in 3D
      const satellites = [0, 1, 2, 3, 4].map((idx) => {
        const a = t + idx * ((Math.PI * 2) / 5);
        const rx = 52 + (idx % 2) * 10;
        const ry = 22 + (idx % 2) * 5;
        const tilt = variant === 'lose' ? -0.35 : 0.28;
        const lx = Math.cos(a) * rx;
        const ly = Math.sin(a) * ry;
        const x = cx + lx * Math.cos(tilt) - ly * Math.sin(tilt);
        const y = cy + lx * Math.sin(tilt) + ly * Math.cos(tilt);
        const z = Math.sin(a);
        return { x, y, z, r: 4.5 + ((z + 1) / 2) * 4.5 };
      });

      // Back satellites
      satellites
        .filter((s) => s.z < 0)
        .forEach((s) => drawSphere(s.x, s.y, s.r, palette.orbDark, palette.orbLight, '#ffffff'));

      // Tilted glass orbital ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(variant === 'lose' ? -0.35 : 0.28);
      ctx.strokeStyle = palette.ring;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, 56, 21, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Main sculpted 3D core sphere
      const floatY = Math.sin(t * 1.4) * 3.5;
      drawSphere(cx, cy + floatY, 27, palette.coreDark, palette.coreMid, palette.coreLight);

      // Front satellites
      satellites
        .filter((s) => s.z >= 0)
        .forEach((s) => drawSphere(s.x, s.y, s.r, palette.orbDark, palette.orbLight, '#ffffff'));

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [variant]);

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
};
