import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { PROJECT_ORDER, PROJECTS, type ProjectItem } from "../data/portfolio";
import { SafeImage } from "../components/SafeImage";
import InkHeadline from "../components/ui/ink-headline";
import { soundEngine } from "../utils/soundEngine";

const TILE_W = 240;
const TILE_H = 290;
const GAP = 16;
const COLS = 6;
const ROWS = 3;
const CLUSTER_W = COLS * (TILE_W + GAP);
const CLUSTER_H = ROWS * (TILE_H + GAP);

interface TilePlacement {
  key: string;
  projectIndex: number;
  project: ProjectItem;
  x: number;
  y: number;
}

interface WorkPageProps {
  onModalChange?: (open: boolean) => void;
}

export function WorkPage({ onModalChange }: WorkPageProps) {
  const workProjects = useMemo(() => PROJECT_ORDER.map((k) => PROJECTS[k]), []);
  const tiles = useMemo<TilePlacement[]>(() => {
    const out: TilePlacement[] = [];
    for (let cy = -1; cy <= 1; cy++) {
      for (let cx = -1; cx <= 1; cx++) {
        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            const pIdx = (r * COLS + c) % workProjects.length;
            const x = cx * CLUSTER_W + c * (TILE_W + GAP) - CLUSTER_W / 2;
            const y =
              cy * CLUSTER_H +
              r * (TILE_H + GAP) -
              CLUSTER_H / 2 +
              (c % 2 === 1 ? 36 : 0);
            out.push({
              key: `${cy}-${cx}-${r}-${c}`,
              projectIndex: pIdx,
              project: workProjects[pIdx],
              x,
              y,
            });
          }
        }
      }
    }
    return out;
  }, [workProjects]);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);

  const [selectedProjectIdx, setSelectedProjectIdx] = useState<number | null>(
    null,
  );

  const modalOpenRef = useRef(false);
  modalOpenRef.current = selectedProjectIdx !== null;

  const isDraggingRef = useRef(false);
  const dragDistRef = useRef(0);

  useEffect(() => {
    const viewport = viewportRef.current;
    const canvasEl = canvasRef.current;
    if (!viewport || !canvasEl) return;

    let panX = 0;
    let panY = 0;
    let velX = -0.35;
    let velY = -0.15;
    let lastX = 0;
    let lastY = 0;
    let rafId = 0;

    const wrap = (val: number, span: number) =>
      (((val % span) + span) % span) - span / 2;

    const applyTransform = () => {
      const wx = wrap(panX, CLUSTER_W);
      const wy = wrap(panY, CLUSTER_H);
      canvasEl.style.transform = `translate3d(${wx}px, ${wy}px, 0)`;
    };

    const loop = () => {
      if (!isDraggingRef.current && !modalOpenRef.current) {
        panX += velX;
        panY += velY;
        velX = velX * 0.96 + -0.35 * 0.04;
        velY = velY * 0.96 + -0.15 * 0.04;
      }
      applyTransform();
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);

    let startX = 0;
    let startY = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 || modalOpenRef.current) return;
      isDraggingRef.current = true;
      dragDistRef.current = 0;
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      const totalDist = Math.hypot(e.clientX - startX, e.clientY - startY);
      dragDistRef.current = Math.max(dragDistRef.current, totalDist);
      if (dragDistRef.current > 6) {
        if (!viewport.hasPointerCapture(e.pointerId)) {
          try {
            viewport.setPointerCapture(e.pointerId);
          } catch {
            // Ignore if pointer is no longer active
          }
        }
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        const rad = (7 * Math.PI) / 180;
        const rdx = dx * Math.cos(rad) - dy * Math.sin(rad);
        const rdy = dx * Math.sin(rad) + dy * Math.cos(rad);
        panX += rdx;
        panY += rdy;
        velX = rdx * 0.4;
        velY = rdy * 0.4;
      }
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const endDrag = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      if (viewport.hasPointerCapture(e.pointerId)) {
        viewport.releasePointerCapture(e.pointerId);
      }
      window.setTimeout(() => {
        dragDistRef.current = 0;
      }, 0);
    };

    const onWheel = (e: WheelEvent) => {
      if (modalOpenRef.current) return;
      e.preventDefault();
      panX -= e.deltaX * 0.8;
      panY -= e.deltaY * 0.8;
    };

    viewport.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);
    viewport.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      window.cancelAnimationFrame(rafId);
      viewport.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", endDrag);
      viewport.removeEventListener("wheel", onWheel);
    };
  }, []);

  useEffect(() => {
    onModalChange?.(selectedProjectIdx !== null);
    if (selectedProjectIdx === null) return;

    if (overlayRef.current && cardRef.current) {
      gsap.killTweensOf([overlayRef.current, cardRef.current]);
      gsap.fromTo(
        overlayRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.24, ease: "power2.out" },
      );
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.36, ease: "power3.out" },
      );
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedProjectIdx(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedProjectIdx]);

  const activeProject =
    selectedProjectIdx !== null ? workProjects[selectedProjectIdx] : null;

  const openDetail = (pIdx: number) => {
    soundEngine.playWarmBloom();
    setSelectedProjectIdx(pIdx);
  };

  const closeDetail = () => {
    setSelectedProjectIdx(null);
  };

  return (
    <main className="relative z-10 flex-1 overflow-hidden min-h-[calc(100svh-4rem)] select-none">
      {/* Corner Editorial Label */}
      <div className="pointer-events-none absolute top-6 left-6 md:top-8 md:left-10 z-30 flex flex-col gap-0.5 bg-surface/85 backdrop-blur-sm px-3.5 py-2 rounded-sm border border-outline-variant">
        <InkHeadline
          as="h1"
          by="word"
          trigger="mount"
          duration={1150}
          stagger={150}
          bleed={0.45}
          feather={0.14}
          noiseScale={2.2}
          ease="linear"
          className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface tracking-tight leading-none"
        >
          WORK EXPERIENCE
        </InkHeadline>
        <span className="text-label-sm text-primary uppercase tracking-widest">
          Selected Works • Drag to Explore
        </span>
      </div>

      {/* 2D Infinite Panning Stage */}
      <div
        ref={viewportRef}
        aria-label="Infinite 2D draggable project gallery"
        className="absolute inset-0 overflow-hidden cursor-grab active:cursor-grabbing touch-none"
      >
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ transform: "rotate(-7deg) scale(1.18)" }}
        >
          <div ref={canvasRef} className="relative will-change-transform">
            {tiles.map((t) => (
              <div
                key={t.key}
                role="button"
                tabIndex={0}
                data-sound="custom"
                data-pixel-card
                aria-label={`Open ${t.project.shortTitle}`}
                style={{
                  width: `${TILE_W}px`,
                  height: `${TILE_H}px`,
                  left: `${t.x}px`,
                  top: `${t.y}px`,
                }}
                onClick={() => {
                  if (dragDistRef.current > 6) return;
                  openDetail(t.projectIndex);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openDetail(t.projectIndex);
                  }
                }}
                className="grid-tile group absolute rounded-sm bg-surface-container-low border border-outline-variant hover:border-primary p-2 flex flex-col gap-1.5 transition-colors duration-state-change cursor-pointer shadow-lg"
              >
                <div className="relative w-full flex-1 overflow-hidden rounded-sm bg-surface">
                  <SafeImage
                    src={t.project.primaryImage}
                    alt={t.project.shortTitle}
                    draggable={false}
                    className="w-full h-full object-cover sepia-[0.45] saturate-[0.72] brightness-[0.68] contrast-[1.05] opacity-85 group-hover:sepia-0 group-hover:saturate-100 group-hover:brightness-100 group-hover:contrast-100 group-hover:opacity-100 group-focus-visible:sepia-0 group-focus-visible:saturate-100 group-focus-visible:brightness-100 group-focus-visible:contrast-100 group-focus-visible:opacity-100 group-hover:scale-105 transition-all duration-700 ease-out pointer-events-none"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#1A1412]/55 via-[#29201D]/35 to-[#AC4422]/20 group-hover:opacity-0 group-focus-visible:opacity-0 transition-opacity duration-700 ease-out"
                  />
                </div>
                <div className="flex items-center justify-between px-0.5">
                  <span className="font-mono text-label-sm text-on-surface-variant group-hover:text-primary transition-colors">
                    {t.project.code}
                  </span>
                  <span className="text-label-sm text-on-surface-variant/70 tabular-nums">
                    {t.project.year}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Soft 4-Edge Opacity Vignette Fades */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-surface via-surface/70 to-transparent z-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-surface via-surface/70 to-transparent z-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-24 md:w-36 bg-gradient-to-r from-surface via-surface/70 to-transparent z-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-24 md:w-36 bg-gradient-to-l from-surface via-surface/70 to-transparent z-20"
      />

      {/* Split Detail Overlay */}
      {activeProject && (
        <div
          ref={overlayRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="splitTitle"
          onClick={(e) => {
            if (e.target === overlayRef.current) closeDetail();
          }}
          className="fixed inset-0 z-[60] bg-surface-dim/80 backdrop-blur-sm flex items-center justify-center p-gutter-md md:p-gutter-xl"
        >
          <div
            ref={cardRef}
            className="relative w-full max-w-4xl rounded-sm bg-surface-container border border-outline-variant overflow-hidden grid grid-cols-1 md:grid-cols-12 shadow-2xl"
          >
            <button
              type="button"
              onClick={closeDetail}
              aria-label="Close project details"
              className="absolute top-3.5 right-3.5 z-10 inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container-high/90 backdrop-blur-sm border border-outline-variant text-on-surface hover:border-primary hover:text-primary transition-colors duration-state-change cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                close
              </span>
            </button>
            {/* Left: Crisp Project Image */}
            <div className="md:col-span-6 bg-surface-container-low aspect-[4/5] md:aspect-auto md:min-h-[460px] overflow-hidden p-gutter-md">
              <SafeImage
                src={activeProject.primaryImage}
                alt={activeProject.shortTitle}
                className="w-full h-full object-cover rounded-sm"
              />
            </div>

            {/* Right: Editorial Spec & Close */}
            <div className="md:col-span-6 p-gutter-lg md:p-gutter-xl flex flex-col justify-between gap-gutter-xl">
              <div className="hidden md:block" />

              <div className="flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-label-sm text-primary uppercase">
                    {activeProject.code}
                  </span>
                  <span className="font-mono text-label-sm text-on-surface-variant tabular-nums">
                    {activeProject.idxLabel}
                  </span>
                </div>

                <InkHeadline
                  key={activeProject.id}
                  as="h2"
                  id="splitTitle"
                  by="word"
                  trigger="mount"
                  duration={1150}
                  stagger={140}
                  bleed={0.45}
                  feather={0.14}
                  noiseScale={2.2}
                  ease="linear"
                  className="font-display text-display-lg-mobile md:text-display-lg text-on-surface leading-tight"
                >
                  {activeProject.shortTitle}
                </InkHeadline>
                <p className="text-body-md text-on-surface-variant text-pretty">
                  {activeProject.shortDesc}
                </p>

                <div className="border-t border-outline-variant pt-gutter-md grid grid-cols-3 gap-y-2 text-label-sm">
                  <span className="font-mono text-on-surface-variant uppercase">
                    Category
                  </span>
                  <span className="col-span-2 text-on-surface uppercase">
                    {activeProject.category}
                  </span>

                  <span className="font-mono text-on-surface-variant uppercase">
                    Client
                  </span>
                  <span className="col-span-2 text-on-surface uppercase">
                    {activeProject.client}
                  </span>

                  <span className="font-mono text-on-surface-variant uppercase">
                    Role
                  </span>
                  <span className="col-span-2 text-on-surface uppercase">
                    {activeProject.role}
                  </span>

                  <span className="font-mono text-on-surface-variant uppercase">
                    Year
                  </span>
                  <span className="col-span-2 text-on-surface tabular-nums">
                    {activeProject.year}
                  </span>
                </div>

                <div className="pt-gutter-sm">
                  <button
                    type="button"
                    onClick={closeDetail}
                    className="font-mono text-label-sm text-on-surface uppercase tracking-widest border-b border-primary pb-1 hover:text-primary transition-colors duration-state-change cursor-pointer"
                  >
                    CLOSE
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
