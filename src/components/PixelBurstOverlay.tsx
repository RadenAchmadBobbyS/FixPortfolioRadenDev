import { useEffect, useRef } from 'react';
import { useInteractive } from '../context/InteractiveContext';

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  decay: number;
  color: string;
}

const BURST_COLORS = ['#FFB59C', '#FFB59C', '#FFD9CC', '#EC6938'];

export function PixelBurstOverlay() {
  const { subscribePixelBurst } = useInteractive();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const particles: BurstParticle[] = [];
    let rafId = 0;
    let lastTime = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(window.innerWidth * dpr));
      const h = Math.max(1, Math.round(window.innerHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const tick = (now: number) => {
      if (lastTime === 0) lastTime = now;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= p.decay * dt;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        p.vx *= 0.94;
        p.vy = p.vy * 0.94 + 210 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
        ctx.fillStyle = p.color;
        const s = p.size * (0.6 + 0.4 * p.life);
        ctx.fillRect(Math.round(p.x - s * 0.5), Math.round(p.y - s * 0.5), s, s);
      }
      ctx.globalAlpha = 1;

      if (particles.length > 0) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
        lastTime = 0;
      }
    };

    const unsubscribe = subscribePixelBurst(({ x, y }) => {
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) return;

      const count = 22;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const speed = 75 + Math.random() * 145;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 45,
          size: 4 + Math.floor(Math.random() * 4),
          life: 1,
          decay: 1.7 + Math.random() * 0.8,
          color: BURST_COLORS[i % BURST_COLORS.length],
        });
      }

      if (rafId === 0) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    });

    return () => {
      unsubscribe();
      window.removeEventListener('resize', resize);
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
    };
  }, [subscribePixelBurst]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-[70]"
    />
  );
}
