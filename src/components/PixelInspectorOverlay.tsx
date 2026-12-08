import { useEffect, useRef, useState } from 'react';
import { useInteractive } from '../context/InteractiveContext';

interface InspectedBox {
  left: number;
  top: number;
  width: number;
  height: number;
  padTop: number;
  padRight: number;
  padBottom: number;
  padLeft: number;
  label: string;
}

interface HudState {
  x: number;
  y: number;
  scrollY: number;
  vpW: number;
  vpH: number;
  box: InspectedBox | null;
}

function formatElementLabel(el: Element): string {
  const tag = el.tagName.toLowerCase();
  const id = el.id ? `#${el.id}` : '';
  let cls = '';
  if (typeof el.className === 'string' && el.className.trim()) {
    const first = el.className
      .trim()
      .split(/\s+/)
      .find((c) => c && !c.includes(':') && !c.includes('['));
    if (first) cls = `.${first}`;
  }
  return `<${tag}${id}${cls}>`;
}

export function PixelInspectorOverlay() {
  const { blueprintOpen } = useInteractive();
  const pointerPosRef = useRef({
    x: typeof window !== 'undefined' ? Math.round(window.innerWidth * 0.5) : 0,
    y: typeof window !== 'undefined' ? Math.round(window.innerHeight * 0.5) : 0,
  });

  const [hud, setHud] = useState<HudState>({
    x: 0,
    y: 0,
    scrollY: 0,
    vpW: 0,
    vpH: 0,
    box: null,
  });

  // Always track latest cursor coordinates so pressing 'G' inspects immediately
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      pointerPosRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  useEffect(() => {
    if (!blueprintOpen) return;

    let rafId = 0;

    const inspectAtPointer = () => {
      rafId = 0;
      const { x, y } = pointerPosRef.current;
      const vpW = window.innerWidth;
      const vpH = window.innerHeight;
      const scrollY = window.scrollY;

      const raw = document.elementFromPoint(x, y);
      let box: InspectedBox | null = null;

      if (raw && raw !== document.documentElement) {
        const rect = raw.getBoundingClientRect();
        const cs = window.getComputedStyle(raw);
        const padTop = Math.round(parseFloat(cs.paddingTop) || 0);
        const padRight = Math.round(parseFloat(cs.paddingRight) || 0);
        const padBottom = Math.round(parseFloat(cs.paddingBottom) || 0);
        const padLeft = Math.round(parseFloat(cs.paddingLeft) || 0);

        box = {
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
          padTop,
          padRight,
          padBottom,
          padLeft,
          label: formatElementLabel(raw),
        };
      }

      setHud({ x, y, scrollY, vpW, vpH, box });
    };

    const scheduleInspect = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(inspectAtPointer);
    };

    // Inspect immediately upon opening
    inspectAtPointer();

    window.addEventListener('pointermove', scheduleInspect, { passive: true });
    window.addEventListener('scroll', scheduleInspect, { passive: true });
    window.addEventListener('resize', scheduleInspect, { passive: true });

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', scheduleInspect);
      window.removeEventListener('scroll', scheduleInspect);
      window.removeEventListener('resize', scheduleInspect);
    };
  }, [blueprintOpen]);

  if (!blueprintOpen) return null;

  const box = hud.box;
  const labelTop = box
    ? box.top > 28
      ? box.top - 24
      : Math.min(hud.vpH - 26, box.top + 4)
    : 0;
  const labelLeft = box
    ? Math.max(8, Math.min(hud.vpW - 280, box.left))
    : 0;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[55] pointer-events-none select-none overflow-hidden"
    >
      {/* 16px minor & 64px major coordinate grid */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(255, 181, 156, 0.055) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 181, 156, 0.055) 1px, transparent 1px),
            linear-gradient(to right, rgba(236, 105, 56, 0.14) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(236, 105, 56, 0.14) 1px, transparent 1px)
          `,
          backgroundSize: '16px 16px, 16px 16px, 64px 64px, 64px 64px',
        }}
      />

      {/* 12-column editorial guides */}
      <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin h-full grid grid-cols-12 gap-gutter-md">
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            className="h-full border-x border-[#EC6938]/15 bg-[#FFB59C]/[0.015]"
          />
        ))}
      </div>

      {/* Inspected element bounding box & padding */}
      {box && box.width > 0 && box.height > 0 && (
        <>
          <div
            style={{
              left: `${box.left}px`,
              top: `${box.top}px`,
              width: `${box.width}px`,
              height: `${box.height}px`,
            }}
            className="fixed border border-[#EC6938] bg-[#EC6938]/[0.06]"
          >
            {(box.padTop > 0 ||
              box.padRight > 0 ||
              box.padBottom > 0 ||
              box.padLeft > 0) && (
              <div
                style={{
                  top: `${box.padTop}px`,
                  right: `${box.padRight}px`,
                  bottom: `${box.padBottom}px`,
                  left: `${box.padLeft}px`,
                }}
                className="absolute border border-dashed border-[#FFB59C]/55 bg-[#FFB59C]/[0.03]"
              />
            )}
          </div>

          {/* Element tag / size / padding label */}
          <div
            style={{ left: `${labelLeft}px`, top: `${labelTop}px` }}
            className="fixed z-10 inline-flex items-center gap-2 px-2 py-0.5 rounded-sm bg-[#140F0E]/95 border border-[#EC6938]/80 font-mono text-[10px] leading-tight text-on-surface shadow-md whitespace-nowrap"
          >
            <span className="text-primary">{box.label}</span>
            <span className="text-on-surface-variant tabular-nums">
              {Math.round(box.width)}×{Math.round(box.height)}
            </span>
            <span className="text-[#EC6938] tabular-nums">
              p:{box.padTop}/{box.padRight}/{box.padBottom}/{box.padLeft}
            </span>
          </div>
        </>
      )}

      {/* Cursor crosshair lines */}
      <div
        style={{ top: `${hud.y}px` }}
        className="fixed inset-x-0 h-px bg-[#FFB59C]/35"
      />
      <div
        style={{ left: `${hud.x}px` }}
        className="fixed inset-y-0 w-px bg-[#FFB59C]/35"
      />
      <div
        style={{ left: `${hud.x - 4}px`, top: `${hud.y - 4}px` }}
        className="fixed w-2 h-2 border border-primary bg-primary/20"
      />

      {/* Live coordinate HUD in bottom-left corner */}
      <div className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 rounded-sm bg-[#140F0E]/95 border border-outline-variant px-3 py-2 font-mono text-[11px] leading-snug text-on-surface shadow-xl backdrop-blur-sm flex flex-col gap-0.5">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#EC6938] animate-pulse" />
          <span className="text-primary uppercase tracking-wider">
            Blueprint Grid [G]
          </span>
        </div>
        <div className="flex items-center gap-3 text-on-surface-variant tabular-nums">
          <span>X:{Math.round(hud.x)}px</span>
          <span>Y:{Math.round(hud.y)}px</span>
          <span>SCR:{Math.round(hud.scrollY)}px</span>
          <span>
            VP:{hud.vpW}×{hud.vpH}
          </span>
        </div>
      </div>
    </div>
  );
}
