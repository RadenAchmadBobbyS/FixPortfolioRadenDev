import { useEffect, useImperativeHandle, useRef, forwardRef } from "react";
import gsap from "gsap";
import { PAGE_TRANSITION_LABELS, type PageRoute } from "../data/portfolio";

export interface PageTransitionHandle {
  triggerTransition: (targetPage: PageRoute, onMidpoint: () => void) => void;
}

export const PageTransitionOverlay = forwardRef<PageTransitionHandle>(
  function PageTransitionOverlay(_, ref) {
    const pathRefs = useRef<(SVGPathElement | null)[]>([]);
    const labelWrapRef = useRef<HTMLDivElement | null>(null);
    const labelRef = useRef<HTMLSpanElement | null>(null);
    const isAnimatingRef = useRef(false);
    const activeTimelineRef = useRef<gsap.core.Timeline | null>(null);

    useEffect(() => {
      pathRefs.current.forEach((p) => {
        if (p) p.setAttribute("d", "M 0 0 V 0 C");
      });
      return () => {
        activeTimelineRef.current?.kill();
      };
    }, []);

    useImperativeHandle(ref, () => ({
      triggerTransition(targetPage: PageRoute, onMidpoint: () => void) {
        if (isAnimatingRef.current) {
          return;
        }

        const prefersReduced =
          typeof window !== "undefined" &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        if (prefersReduced) {
          onMidpoint();
          window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
          return;
        }

        const paths = pathRefs.current.filter(Boolean) as SVGPathElement[];
        const labelWrap = labelWrapRef.current;
        const labelEl = labelRef.current;

        if (!paths.length || !labelWrap || !labelEl) {
          onMidpoint();
          return;
        }

        isAnimatingRef.current = true;
        labelEl.textContent = PAGE_TRANSITION_LABELS[targetPage];

        const numPoints = 9;
        const numPaths = paths.length;
        const delayPointsMax = 0.08;
        const delayPerPath = 0.055;
        const allPoints: number[][] = Array.from({ length: numPaths }, () =>
          Array.from({ length: numPoints }, () => 0),
        );
        const pointsDelay: number[] = Array.from(
          { length: numPoints },
          () => 0,
        );

        // mode: 'cover' sweeps wave downward from top (y=0) to fill viewport (y=100), closing at top (V 0 H 0)
        // mode: 'reveal' sweeps top edge downward from top (y=0) to bottom (y=100), closing at bottom (V 100 H 0)
        let mode: "cover" | "reveal" = "cover";

        const renderPaths = () => {
          for (let i = 0; i < numPaths; i++) {
            const path = paths[i];
            const points = allPoints[i];
            let d =
              mode === "cover"
                ? `M 0 0 V ${points[0]} C`
                : `M 0 ${points[0]} C`;
            for (let j = 0; j < numPoints - 1; j++) {
              const p = ((j + 1) / (numPoints - 1)) * 100;
              const cp = p - ((1 / (numPoints - 1)) * 100) / 2;
              d += ` ${cp} ${points[j]} ${cp} ${points[j + 1]} ${p} ${points[j + 1]}`;
            }
            d += mode === "cover" ? " V 0 H 0" : " V 100 H 0";
            path.setAttribute("d", d);
          }
        };

        const runWave = (nextMode: "cover" | "reveal", onDone: () => void) => {
          mode = nextMode;
          for (let i = 0; i < numPaths; i++) {
            allPoints[i].fill(0);
          }
          renderPaths();

          for (let i = 0; i < numPoints; i++) {
            pointsDelay[i] = Math.random() * delayPointsMax;
          }

          const tl = gsap.timeline({
            onUpdate: renderPaths,
            defaults: {
              ease: nextMode === "cover" ? "power3.out" : "power3.inOut",
              duration: 0.3,
            },
            onComplete: onDone,
          });
          activeTimelineRef.current = tl;

          for (let i = 0; i < numPaths; i++) {
            const pts = allPoints[i];
            const pathDelay =
              delayPerPath * (nextMode === "cover" ? i : numPaths - i - 1);
            for (let j = 0; j < numPoints; j++) {
              tl.to(pts, { [j]: 100 }, pointsDelay[j] + pathDelay);
            }
          }
        };

        // Immediately show label container & start covering wave on the current frame
        labelWrap.classList.remove("hidden");
        gsap.set(labelWrap, { opacity: 1 });
        gsap.fromTo(
          labelEl,
          { yPercent: 100, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.24,
            delay: 0.14,
            ease: "power3.out",
          },
        );

        // Phase 1: Immediately sweep wave down to cover screen
        runWave("cover", () => {
          // Screen is 100% covered by solid #1A1412 — swap page & reset scroll invisibly
          onMidpoint();
          window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });

          gsap.to(labelEl, {
            yPercent: -80,
            opacity: 0,
            duration: 0.2,
            delay: 0.06,
            ease: "power2.in",
          });

          // Phase 2: Sweep wave down off-screen to reveal the new page
          runWave("reveal", () => {
            // Reset SVG paths to closed state
            paths.forEach((p) => p.setAttribute("d", "M 0 0 V 0 C"));
            labelWrap.classList.add("hidden");
            isAnimatingRef.current = false;
            activeTimelineRef.current = null;
          });
        });
      },
    }));

    return (
      <>
        <div
          ref={labelWrapRef}
          className="hidden fixed inset-0 z-[105] flex items-center justify-center pointer-events-none"
        >
          <div className="overflow-hidden px-4">
            <span
              ref={labelRef}
              className="font-display text-display-xl-mobile md:text-display-xl text-on-surface uppercase tracking-widest block"
            >
              KANSO®
            </span>
          </div>
        </div>
        <svg
          className="shape-overlays fixed inset-0 w-full h-full pointer-events-none z-[100]"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="kansoGrad1" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#EC6938" />
              <stop offset="100%" stopColor="#FFB59C" />
            </linearGradient>
            <linearGradient id="kansoGrad2" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#281F1C" />
              <stop offset="100%" stopColor="#433732" />
            </linearGradient>
            <linearGradient id="kansoGrad3" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1A1412" />
              <stop offset="100%" stopColor="#140F0D" />
            </linearGradient>
          </defs>
          <path
            ref={(el) => {
              pathRefs.current[0] = el;
            }}
            className="shape-overlays__path"
            fill="url(#kansoGrad1)"
          />
          <path
            ref={(el) => {
              pathRefs.current[1] = el;
            }}
            className="shape-overlays__path"
            fill="url(#kansoGrad2)"
          />
          <path
            ref={(el) => {
              pathRefs.current[2] = el;
            }}
            className="shape-overlays__path"
            fill="url(#kansoGrad3)"
          />
        </svg>
      </>
    );
  },
);
