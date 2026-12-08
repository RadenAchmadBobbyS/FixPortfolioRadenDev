import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { TECH_STACK, type TechStackItem } from "../data/portfolio";

interface TechOrbProps {
  showSubCaption?: boolean;
  pillsMaxWidthClass?: string;
}

function sampleIconPoints(
  id: TechStackItem["id"],
  count: number,
  cx: number,
  cy: number,
  orbRadius: number,
) {
  const off = document.createElement("canvas");
  off.width = 160;
  off.height = 160;
  const octx = off.getContext("2d");
  if (!octx) {
    return Array.from({ length: count }, () => ({ x: cx, y: cy }));
  }

  octx.clearRect(0, 0, 160, 160);
  octx.save();
  octx.translate(80, 80);
  octx.strokeStyle = "#ffffff";
  octx.fillStyle = "#ffffff";
  octx.lineWidth = 5.5;
  octx.lineCap = "round";
  octx.lineJoin = "round";

  if (id === "react") {
    for (let i = 0; i < 3; i++) {
      octx.save();
      octx.rotate((i * Math.PI) / 3);
      octx.beginPath();
      octx.ellipse(0, 0, 52, 20, 0, 0, Math.PI * 2);
      octx.stroke();
      octx.restore();
    }
    octx.beginPath();
    octx.arc(0, 0, 10, 0, Math.PI * 2);
    octx.fill();
  } else if (id === "nextjs") {
    octx.beginPath();
    octx.arc(0, 0, 48, 0, Math.PI * 2);
    octx.stroke();
    octx.lineWidth = 7;
    octx.beginPath();
    octx.moveTo(-20, 22);
    octx.lineTo(-20, -22);
    octx.lineTo(24, 28);
    octx.moveTo(20, -22);
    octx.lineTo(20, 6);
    octx.stroke();
  } else if (id === "typescript") {
    octx.strokeRect(-42, -42, 84, 84);
    octx.font = "bold 42px Alata, sans-serif";
    octx.textAlign = "center";
    octx.textBaseline = "middle";
    octx.fillText("TS", 4, 4);
  } else if (id === "nodejs") {
    octx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 6;
      const x = Math.cos(a) * 48;
      const y = Math.sin(a) * 48;
      if (i === 0) octx.moveTo(x, y);
      else octx.lineTo(x, y);
    }
    octx.closePath();
    octx.stroke();
    octx.font = "bold 34px Alata, sans-serif";
    octx.textAlign = "center";
    octx.textBaseline = "middle";
    octx.fillText("JS", 0, 2);
  } else if (id === "postgres") {
    octx.beginPath();
    octx.ellipse(0, -28, 38, 14, 0, 0, Math.PI * 2);
    octx.stroke();
    octx.beginPath();
    octx.moveTo(-38, -28);
    octx.lineTo(-38, 28);
    octx.ellipse(0, 28, 38, 14, 0, Math.PI, 0, true);
    octx.lineTo(38, -28);
    octx.stroke();
    octx.beginPath();
    octx.ellipse(0, 0, 38, 12, 0, 0, Math.PI);
    octx.stroke();
  } else if (id === "threejs") {
    octx.beginPath();
    octx.moveTo(0, -48);
    octx.lineTo(44, 34);
    octx.lineTo(-44, 34);
    octx.closePath();
    octx.stroke();
    octx.beginPath();
    octx.moveTo(-22, -7);
    octx.lineTo(22, -7);
    octx.lineTo(0, 34);
    octx.closePath();
    octx.stroke();
  } else if (id === "vuejs") {
    octx.beginPath();
    octx.moveTo(-46, -34);
    octx.lineTo(0, 44);
    octx.lineTo(46, -34);
    octx.lineTo(24, -34);
    octx.lineTo(0, 8);
    octx.lineTo(-24, -34);
    octx.closePath();
    octx.stroke();
  } else if (id === "dotnet") {
    octx.strokeRect(-46, -36, 92, 72);
    octx.font = "bold 34px Alata, sans-serif";
    octx.textAlign = "center";
    octx.textBaseline = "middle";
    octx.fillText(".NET", 0, 2);
  } else if (id === "mongodb") {
    octx.beginPath();
    octx.moveTo(0, -46);
    octx.quadraticCurveTo(32, -8, 16, 26);
    octx.quadraticCurveTo(0, 40, 0, 46);
    octx.quadraticCurveTo(0, 40, -16, 26);
    octx.quadraticCurveTo(-32, -8, 0, -46);
    octx.stroke();
    octx.beginPath();
    octx.moveTo(0, -26);
    octx.lineTo(0, 46);
    octx.stroke();
  } else if (id === "go") {
    octx.font = "bold 46px Alata, sans-serif";
    octx.textAlign = "center";
    octx.textBaseline = "middle";
    octx.fillText("GO", 0, 2);
    octx.beginPath();
    octx.arc(0, 0, 50, 0, Math.PI * 2);
    octx.stroke();
  } else if (id === "graphql") {
    octx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 2;
      const x = Math.cos(a) * 44;
      const y = Math.sin(a) * 44;
      if (i === 0) octx.moveTo(x, y);
      else octx.lineTo(x, y);
      octx.fillRect(x - 5, y - 5, 10, 10);
    }
    octx.closePath();
    octx.stroke();
    octx.beginPath();
    for (let i = 0; i < 3; i++) {
      const a = (i * 2 * Math.PI) / 3 - Math.PI / 2;
      const x = Math.cos(a) * 44;
      const y = Math.sin(a) * 44;
      if (i === 0) octx.moveTo(x, y);
      else octx.lineTo(x, y);
    }
    octx.closePath();
    octx.stroke();
  } else {
    octx.beginPath();
    octx.moveTo(-42, -8);
    octx.quadraticCurveTo(-20, -34, 0, -10);
    octx.quadraticCurveTo(20, 12, 42, -12);
    octx.moveTo(-42, 18);
    octx.quadraticCurveTo(-20, -8, 0, 16);
    octx.quadraticCurveTo(20, 38, 42, 14);
    octx.stroke();
  }
  octx.restore();

  const data = octx.getImageData(0, 0, 160, 160).data;
  const candidates: { x: number; y: number }[] = [];
  for (let y = 0; y < 160; y += 2) {
    for (let x = 0; x < 160; x += 2) {
      if (data[(y * 160 + x) * 4 + 3] > 90) {
        candidates.push({
          x: cx + ((x - 80) / 80) * (orbRadius * 0.58),
          y: cy + ((y - 80) / 80) * (orbRadius * 0.58),
        });
      }
    }
  }

  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i < count; i++) {
    const pick = candidates[
      (i * 7 + Math.floor(Math.random() * 3)) % candidates.length
    ] || {
      x: cx,
      y: cy,
    };
    pts.push({
      x: pick.x + (Math.random() - 0.5) * 3.5,
      y: pick.y + (Math.random() - 0.5) * 3.5,
    });
  }
  return pts;
}

export function TechOrb({
  showSubCaption = false,
  pillsMaxWidthClass = "max-w-4xl",
}: TechOrbProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const nameRef = useRef<HTMLHeadingElement | null>(null);
  const roleRef = useRef<HTMLSpanElement | null>(null);
  const subRef = useRef<HTMLSpanElement | null>(null);

  const logoParticlesRef = useRef<
    {
      x: number;
      y: number;
      tx: number;
      ty: number;
      vx: number;
      vy: number;
      size: number;
    }[]
  >([]);
  const isHoveredRef = useRef(false);
  const currentIdxRef = useRef(0);

  const selectTech = (idx: number, animateKinetic: boolean) => {
    const nextIdx = (idx + TECH_STACK.length) % TECH_STACK.length;
    currentIdxRef.current = nextIdx;
    setCurrentIdx(nextIdx);

    const canvas = canvasRef.current;
    if (canvas && logoParticlesRef.current.length > 0) {
      const W = canvas.width;
      const H = canvas.height;
      const CX = W / 2;
      const CY = H / 2;
      const ORB_RADIUS = W * 0.39;
      const item = TECH_STACK[nextIdx];
      const targets = sampleIconPoints(
        item.id,
        logoParticlesRef.current.length,
        CX,
        CY,
        ORB_RADIUS,
      );

      logoParticlesRef.current.forEach((p, i) => {
        const t = targets[i];
        p.tx = t.x;
        p.ty = t.y;
        if (!animateKinetic) {
          p.x = t.x;
          p.y = t.y;
          p.vx = 0;
          p.vy = 0;
        } else {
          const angle =
            Math.atan2(p.y - CY, p.x - CX) + (Math.random() - 0.5) * 0.8;
          const burst = 2.5 + Math.random() * 5.5;
          p.vx += Math.cos(angle) * burst;
          p.vy += Math.sin(angle) * burst;
        }
      });
    }

    if (animateKinetic) {
      if (nameRef.current) {
        gsap.killTweensOf(nameRef.current);
        gsap.fromTo(
          nameRef.current,
          { yPercent: 95, skewX: -8, opacity: 0 },
          {
            yPercent: 0,
            skewX: 0,
            opacity: 1,
            duration: 0.48,
            ease: "power3.out",
          },
        );
      }
      if (roleRef.current) {
        gsap.killTweensOf(roleRef.current);
        gsap.fromTo(
          roleRef.current,
          { x: -12, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.36, ease: "power2.out" },
        );
      }
      if (subRef.current) {
        gsap.killTweensOf(subRef.current);
        gsap.fromTo(
          subRef.current,
          { y: 8, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.36, ease: "power2.out" },
        );
      }
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const CX = W / 2;
    const CY = H / 2;
    const ORB_RADIUS = W * 0.39;

    const SPHERE_COUNT = 1450;
    const sphereParticles: {
      ox: number;
      oy: number;
      oz: number;
      size: number;
      warm: boolean;
    }[] = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < SPHERE_COUNT; i++) {
      const y = 1 - (i / (SPHERE_COUNT - 1)) * 2;
      const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i + (Math.random() - 0.5) * 0.14;
      const jitter = 0.94 + Math.random() * 0.12;
      sphereParticles.push({
        ox: Math.cos(theta) * rAtY * jitter,
        oy: y * jitter,
        oz: Math.sin(theta) * rAtY * jitter,
        size: 0.7 + Math.random() * 1.15,
        warm: Math.random() > 0.76,
      });
    }

    const LOGO_COUNT = 540;
    logoParticlesRef.current = Array.from({ length: LOGO_COUNT }, () => ({
      x: CX + (Math.random() - 0.5) * 80,
      y: CY + (Math.random() - 0.5) * 80,
      tx: CX,
      ty: CY,
      vx: 0,
      vy: 0,
      size: 0.9 + Math.random() * 1.1,
    }));

    const initialTargets = sampleIconPoints(
      TECH_STACK[0].id,
      LOGO_COUNT,
      CX,
      CY,
      ORB_RADIUS,
    );
    logoParticlesRef.current.forEach((p, i) => {
      p.x = initialTargets[i].x;
      p.y = initialTargets[i].y;
      p.tx = initialTargets[i].x;
      p.ty = initialTargets[i].y;
    });

    let hoverTimer: number | null = null;
    let mouseX = -999;
    let mouseY = -999;

    const onEnter = () => {
      isHoveredRef.current = true;
      selectTech(currentIdxRef.current + 1, true);
      if (hoverTimer !== null) window.clearInterval(hoverTimer);
      hoverTimer = window.setInterval(() => {
        if (isHoveredRef.current) selectTech(currentIdxRef.current + 1, true);
      }, 1800);
    };

    const onLeave = () => {
      isHoveredRef.current = false;
      if (hoverTimer !== null) window.clearInterval(hoverTimer);
      mouseX = -999;
      mouseY = -999;
    };

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = ((e.clientX - rect.left) / rect.width) * W;
      mouseY = ((e.clientY - rect.top) / rect.height) * H;
    };

    const onClick = () => {
      selectTech(currentIdxRef.current + 1, true);
    };

    canvas.addEventListener("mouseenter", onEnter);
    canvas.addEventListener("mouseleave", onLeave);
    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("click", onClick);

    let angleY = 0;
    let rafId = 0;

    const renderOrb = () => {
      ctx.clearRect(0, 0, W, H);
      angleY += isHoveredRef.current ? 0.0085 : 0.0038;
      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);

      for (let i = 0; i < SPHERE_COUNT; i++) {
        const p = sphereParticles[i];
        const rx = p.ox * cosY - p.oz * sinY;
        const rz = p.ox * sinY + p.oz * cosY;
        const ry = p.oy;

        const perspective = 1 / (1 - rz * 0.28);
        let sx = CX + rx * ORB_RADIUS * perspective;
        let sy = CY + ry * ORB_RADIUS * perspective;

        if (mouseX > 0) {
          const dx = sx - mouseX;
          const dy = sy - mouseY;
          const dist = Math.hypot(dx, dy);
          if (dist < 65 && dist > 0.1) {
            const push = (1 - dist / 65) * 14;
            sx += (dx / dist) * push;
            sy += (dy / dist) * push;
          }
        }

        const rim = Math.max(0, 1 - Math.abs(rz) * 1.15);
        const leftLight = Math.max(0.06, -rx * 0.65 - ry * 0.22 + 0.35);
        const alpha =
          Math.min(0.95, Math.max(0.05, leftLight * 0.72 + rim * 0.28)) *
          (rz > -0.6 ? 1 : 0.35);

        if (alpha < 0.06) continue;
        ctx.fillStyle = p.warm
          ? `rgba(236, 105, 56, ${alpha.toFixed(2)})`
          : `rgba(237, 224, 212, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, p.size * perspective, 0, Math.PI * 2);
        ctx.fill();
      }

      const logos = logoParticlesRef.current;
      for (let i = 0; i < logos.length; i++) {
        const p = logos[i];
        p.vx = (p.vx + (p.tx - p.x) * 0.11) * 0.76;
        p.vy = (p.vy + (p.ty - p.y) * 0.11) * 0.76;
        p.x += p.vx;
        p.y += p.vy;

        const glowAlpha = 0.72 + Math.sin(angleY * 3 + i) * 0.2;
        ctx.fillStyle =
          i % 4 === 0
            ? `rgba(236, 105, 56, ${glowAlpha.toFixed(2)})`
            : `rgba(255, 181, 156, ${glowAlpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(renderOrb);
    };

    rafId = window.requestAnimationFrame(renderOrb);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (hoverTimer !== null) window.clearInterval(hoverTimer);
      canvas.removeEventListener("mouseenter", onEnter);
      canvas.removeEventListener("mouseleave", onLeave);
      canvas.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("click", onClick);
    };
  }, []);

  const activeTech = TECH_STACK[currentIdx];

  return (
    <>
      <div className="relative z-10 max-w-4xl w-full mx-auto px-gutter-md flex items-center justify-center">
        <div className="relative flex items-center justify-center">
          <canvas
            ref={canvasRef}
            width={460}
            height={460}
            aria-label="Interactive 3D particle orb displaying fullstack technologies"
            className="w-[300px] h-[300px] sm:w-[380px] sm:h-[380px] md:w-[440px] md:h-[440px] cursor-pointer block"
          />

          <div className="pointer-events-none select-none absolute left-0 sm:-left-6 md:-left-12 bottom-6 sm:bottom-10 z-20 flex flex-col gap-1">
            <span
              ref={roleRef}
              className="text-label-sm text-primary uppercase tracking-widest bg-surface-dim/90 px-2 py-0.5 rounded-sm w-fit tabular-nums"
            >
              {activeTech.role}
            </span>
            <div className="overflow-hidden">
              <h4
                ref={nameRef}
                className="font-display text-display-xl-mobile md:text-display-xl text-on-surface uppercase leading-none tracking-tight"
              >
                {activeTech.name}
              </h4>
            </div>
          </div>

          {showSubCaption && (
            <div className="pointer-events-none select-none hidden sm:flex flex-col items-end gap-0.5 absolute right-0 sm:-right-6 md:-right-12 top-8 md:top-12 z-20 text-right">
              <span className="text-label-sm text-on-surface-variant uppercase">
                Fullstack Core
              </span>
              <span ref={subRef} className="text-label-md text-primary">
                {activeTech.sub}
              </span>
            </div>
          )}
        </div>
      </div>

      <div
        className={`relative z-20 ${pillsMaxWidthClass} w-full mx-auto px-gutter-md pt-gutter-lg flex flex-wrap items-center justify-center gap-1.5`}
      >
        {TECH_STACK.map((t, i) => {
          const isActive = i === currentIdx;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => selectTech(i, true)}
              className={`px-3 py-1 rounded-full text-label-sm border transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer whitespace-nowrap shrink-0 ${
                isActive
                  ? "bg-primary-container text-on-primary-container border-primary-container font-medium"
                  : "bg-surface-container text-on-surface-variant border-outline-variant hover:border-primary hover:text-primary"
              }`}
            >
              {t.name}
            </button>
          );
        })}
      </div>
    </>
  );
}
