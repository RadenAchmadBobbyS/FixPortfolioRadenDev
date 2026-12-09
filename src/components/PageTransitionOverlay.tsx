import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type MutableRefObject,
} from "react";
import gsap from "gsap";
import {
  PAGE_TRANSITION_LABELS,
  PROFILE,
  type PageRoute,
} from "../data/portfolio";
import InkHeadline from "./ui/ink-headline";

export interface PageTransitionHandle {
  triggerTransition: (targetPage: PageRoute, onMidpoint: () => void) => void;
}

export interface PageTransitionOverlayProps {
  playIntro?: boolean;
  onIntroRevealStart?: () => void;
}

const NUM_POINTS = 9;
const DELAY_POINTS_MAX = 0.08;
const DELAY_PER_PATH = 0.055;
const CLOSED_PATH_D = "M 0 0 V 0 C";

function buildWavePathD(points: number[], mode: "cover" | "reveal"): string {
  let d = mode === "cover" ? `M 0 0 V ${points[0]} C` : `M 0 ${points[0]} C`;
  for (let j = 0; j < NUM_POINTS - 1; j++) {
    const p = ((j + 1) / (NUM_POINTS - 1)) * 100;
    const cp = p - ((1 / (NUM_POINTS - 1)) * 100) / 2;
    d += ` ${cp} ${points[j]} ${cp} ${points[j + 1]} ${p} ${points[j + 1]}`;
  }
  return d + (mode === "cover" ? " V 0 H 0" : " V 100 H 0");
}

const COVERED_PATH_D = buildWavePathD(
  Array.from({ length: NUM_POINTS }, () => 0),
  "reveal",
);

function runWaveAnimation(
  paths: SVGPathElement[],
  mode: "cover" | "reveal",
  timelineRef: MutableRefObject<gsap.core.Timeline | null>,
  onDone: () => void,
) {
  const numPaths = paths.length;
  const allPoints: number[][] = Array.from({ length: numPaths }, () =>
    Array.from({ length: NUM_POINTS }, () => 0),
  );
  const pointsDelay: number[] = Array.from(
    { length: NUM_POINTS },
    () => Math.random() * DELAY_POINTS_MAX,
  );

  const renderPaths = () => {
    for (let i = 0; i < numPaths; i++) {
      paths[i].setAttribute("d", buildWavePathD(allPoints[i], mode));
    }
  };

  renderPaths();

  const tl = gsap.timeline({
    onUpdate: renderPaths,
    defaults: {
      ease: mode === "cover" ? "power3.out" : "power3.inOut",
      duration: 0.3,
    },
    onComplete: onDone,
  });
  timelineRef.current = tl;

  for (let i = 0; i < numPaths; i++) {
    const pts = allPoints[i];
    const pathDelay =
      DELAY_PER_PATH * (mode === "cover" ? i : numPaths - i - 1);
    for (let j = 0; j < NUM_POINTS; j++) {
      tl.to(pts, { [j]: 100 }, pointsDelay[j] + pathDelay);
    }
  }
}

export const PageTransitionOverlay = forwardRef<
  PageTransitionHandle,
  PageTransitionOverlayProps
>(function PageTransitionOverlay({ playIntro = false, onIntroRevealStart }, ref) {
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const labelWrapRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);
  const introLogoRef = useRef<HTMLDivElement | null>(null);

  const [introActive, setIntroActive] = useState(playIntro);
  const isAnimatingRef = useRef(playIntro);
  const introRevealStartedRef = useRef(false);
  const activeTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const introHoldTimerRef = useRef<number | null>(null);
  const onIntroRevealStartRef = useRef(onIntroRevealStart);
  onIntroRevealStartRef.current = onIntroRevealStart;

  const triggerIntroReveal = useCallback(() => {
    if (introRevealStartedRef.current) return;
    introRevealStartedRef.current = true;

    introHoldTimerRef.current = window.setTimeout(() => {
      introHoldTimerRef.current = null;
      const paths = pathRefs.current.filter(Boolean) as SVGPathElement[];
      const labelWrap = labelWrapRef.current;
      const introLogo = introLogoRef.current;

      onIntroRevealStartRef.current?.();

      if (!paths.length) {
        if (labelWrap) labelWrap.classList.add("hidden");
        setIntroActive(false);
        isAnimatingRef.current = false;
        return;
      }

      if (introLogo) {
        gsap.to(introLogo, {
          yPercent: -80,
          opacity: 0,
          duration: 0.22,
          delay: 0.04,
          ease: "power2.in",
        });
      }

      runWaveAnimation(paths, "reveal", activeTimelineRef, () => {
        paths.forEach((p) => p.setAttribute("d", CLOSED_PATH_D));
        if (labelWrap) labelWrap.classList.add("hidden");
        setIntroActive(false);
        isAnimatingRef.current = false;
        activeTimelineRef.current = null;
      });
    }, 160);
  }, []);

  useLayoutEffect(() => {
    const initialD = playIntro ? COVERED_PATH_D : CLOSED_PATH_D;
    pathRefs.current.forEach((p) => {
      if (p) p.setAttribute("d", initialD);
    });
  }, [playIntro]);

  useEffect(() => {
    if (!playIntro) return;
    const safetyTimer = window.setTimeout(() => {
      triggerIntroReveal();
    }, 2400);

    return () => {
      window.clearTimeout(safetyTimer);
    };
  }, [playIntro, triggerIntroReveal]);

  useEffect(() => {
    return () => {
      if (introHoldTimerRef.current !== null) {
        window.clearTimeout(introHoldTimerRef.current);
      }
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
      runWaveAnimation(paths, "cover", activeTimelineRef, () => {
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
        runWaveAnimation(paths, "reveal", activeTimelineRef, () => {
          // Reset SVG paths to closed state
          paths.forEach((p) => p.setAttribute("d", CLOSED_PATH_D));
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
        className={`${
          introActive ? "" : "hidden "
        }fixed inset-0 z-[105] flex items-center justify-center pointer-events-none`}
      >
        {introActive ? (
          <div className="overflow-hidden px-6 py-4">
            <div ref={introLogoRef}>
              <InkHeadline
                as="span"
                by="word"
                trigger="mount"
                duration={1050}
                stagger={0}
                bleed={0.52}
                feather={0.14}
                noiseScale={2.2}
                ease="linear"
                onComplete={triggerIntroReveal}
                className="font-headline text-[44px] sm:text-display-lg md:text-display-xl text-on-surface tracking-tight leading-[1.02] block"
              >
                {PROFILE.brand}
              </InkHeadline>
            </div>
          </div>
        ) : (
          <div className="overflow-hidden px-4">
            <span
              ref={labelRef}
              className="font-display text-display-xl-mobile md:text-display-xl text-on-surface uppercase tracking-widest block"
            >
              {PROFILE.brandUpper}
            </span>
          </div>
        )}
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
});
