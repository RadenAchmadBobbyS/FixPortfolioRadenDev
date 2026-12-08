import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import gsap from 'gsap';
import { PAGE_TRANSITION_LABELS, type PageRoute } from '../data/portfolio';

export interface PageTransitionHandle {
  triggerTransition: (targetPage: PageRoute, onMidpoint: () => void) => void;
}

export const PageTransitionOverlay = forwardRef<PageTransitionHandle>(
  function PageTransitionOverlay(_, ref) {
    const pathRefs = useRef<(SVGPathElement | null)[]>([]);
    const curtainRef = useRef<HTMLDivElement | null>(null);
    const labelRef = useRef<HTMLSpanElement | null>(null);
    const isAnimatingRef = useRef(false);

    useEffect(() => {
      // Ensure paths start closed (0)
      pathRefs.current.forEach((p) => {
        if (p) p.setAttribute('d', 'M 0 0 C');
      });
    }, []);

    useImperativeHandle(ref, () => ({
      triggerTransition(targetPage: PageRoute, onMidpoint: () => void) {
        if (isAnimatingRef.current) {
          onMidpoint();
          return;
        }

        const prefersReduced =
          typeof window !== 'undefined' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (prefersReduced) {
          onMidpoint();
          return;
        }

        const paths = pathRefs.current.filter(Boolean) as SVGPathElement[];
        const curtain = curtainRef.current;
        const labelEl = labelRef.current;

        if (!paths.length || !curtain || !labelEl) {
          onMidpoint();
          return;
        }

        isAnimatingRef.current = true;
        labelEl.textContent = PAGE_TRANSITION_LABELS[targetPage];

        const numPoints = 10;
        const numPaths = paths.length;
        const delayPointsMax = 0.2;
        const delayPerPath = 0.14;
        const allPoints: number[][] = Array.from({ length: numPaths }, () =>
          Array.from({ length: numPoints }, () => 0)
        );
        const pointsDelay: number[] = Array.from({ length: numPoints }, () => 0);
        let isOpened = true;

        const renderPaths = () => {
          for (let i = 0; i < numPaths; i++) {
            const path = paths[i];
            const points = allPoints[i];
            let d = isOpened ? `M 0 0 V ${points[0]} C` : `M 0 ${points[0]} C`;
            for (let j = 0; j < numPoints - 1; j++) {
              const p = ((j + 1) / (numPoints - 1)) * 100;
              const cp = p - ((1 / (numPoints - 1)) * 100) / 2;
              d += ` ${cp} ${points[j]} ${cp} ${points[j + 1]} ${p} ${points[j + 1]}`;
            }
            d += isOpened ? ' V 100 H 0' : ' V 0 H 0';
            path.setAttribute('d', d);
          }
        };

        const runWave = (openState: boolean, onDone: () => void) => {
          isOpened = openState;
          for (let i = 0; i < numPoints; i++) {
            pointsDelay[i] = Math.random() * delayPointsMax;
          }
          const tl = gsap.timeline({
            onUpdate: renderPaths,
            defaults: { ease: 'power2.inOut', duration: 0.55 },
            onComplete: onDone,
          });
          for (let i = 0; i < numPaths; i++) {
            const pts = allPoints[i];
            const pathDelay = delayPerPath * (isOpened ? i : numPaths - i - 1);
            for (let j = 0; j < numPoints; j++) {
              tl.to(pts, { [j]: isOpened ? 100 : 0 }, pointsDelay[j] + pathDelay);
            }
          }
        };

        // Cover phase
        runWave(true, () => {
          onMidpoint();
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
          curtain.classList.remove('hidden');
          gsap.set(curtain, { opacity: 1 });
          gsap.fromTo(
            labelEl,
            { yPercent: 100, skewY: 4, opacity: 0 },
            { yPercent: 0, skewY: 0, opacity: 1, duration: 0.36, ease: 'power3.out' }
          );

          // Reveal phase
          runWave(false, () => {
            gsap.to(curtain, {
              opacity: 0,
              duration: 0.32,
              delay: 0.08,
              ease: 'power2.out',
              onComplete: () => {
                curtain.classList.add('hidden');
                isAnimatingRef.current = false;
              },
            });
          });
        });
      },
    }));

    return (
      <>
        <div
          ref={curtainRef}
          className="hidden fixed inset-0 z-[90] bg-surface-dim/85 backdrop-blur-sm flex items-center justify-center pointer-events-none"
        >
          <div className="overflow-hidden">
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
  }
);
