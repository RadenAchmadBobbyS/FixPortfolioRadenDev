import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ASSETS,
  PROFILE,
  PROJECT_ORDER,
  PROJECTS,
  type PageRoute,
  type ProjectKey,
} from "../data/portfolio";
import { useInteractive } from "../context/InteractiveContext";
import { SafeImage } from "../components/SafeImage";
import { TechOrb } from "../components/TechOrb";
import { Mochi3D } from "../components/Mochi3D";
import { MochiSpeechBubble } from "../components/FloatingMochi";
import { BrandMark } from "../components/BrandMark";
import { PixelScrambleText } from "../components/PixelScrambleText";
import { CopyEmailButton } from "../components/CopyEmailButton";

gsap.registerPlugin(ScrollTrigger);

interface HomePageProps {
  onNavigate: (page: PageRoute) => void;
  onOpenProject: (key: ProjectKey) => void;
  onOpenExperience: () => void;
}

const BENTO_SPANS = [
  "col-span-1 md:col-span-3",
  "col-span-1 md:col-span-5",
  "col-span-2 md:col-span-4",
  "col-span-1 md:col-span-4",
  "col-span-1 md:col-span-5",
  "col-span-2 md:col-span-3",
  "col-span-1 md:col-span-5",
  "col-span-1 md:col-span-4",
  "col-span-2 md:col-span-3",
  "col-span-1 md:col-span-3",
  "col-span-1 md:col-span-4",
  "col-span-2 md:col-span-5",
  "col-span-1 md:col-span-4",
  "col-span-1 md:col-span-3",
  "col-span-2 md:col-span-5",
  "col-span-1 md:col-span-5",
  "col-span-1 md:col-span-3",
  "col-span-2 md:col-span-4",
];

const BENTO_TILES = PROJECT_ORDER.map((id, idx) => {
  const project = PROJECTS[id];
  return {
    id,
    label: `Open ${project.title} case study`,
    alt: `${project.title} - ${project.shortDesc}`,
    image: project.primaryImage,
    colSpan: BENTO_SPANS[idx % BENTO_SPANS.length],
  };
});

export function HomePage({
  onNavigate,
  onOpenProject,
  onOpenExperience,
}: HomePageProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const bentoViewportRef = useRef<HTMLDivElement | null>(null);
  const bentoClusterRef = useRef<HTMLDivElement | null>(null);
  const { scrolledPastHero } = useInteractive();

  // Infinite vertical auto-scrolling Bento Gallery + drag loop
  useEffect(() => {
    const viewport = bentoViewportRef.current;
    const template = bentoClusterRef.current;
    if (!viewport || !template) return;

    const getClusterSpan = () => {
      const gap = 6;
      return template.offsetHeight + gap;
    };

    let virtualScrollY = 0;
    const resetToMiddle = () => {
      const span = getClusterSpan();
      if (span > 0) {
        virtualScrollY = span;
        viewport.scrollTop = virtualScrollY;
      }
    };
    const initRaf = window.requestAnimationFrame(resetToMiddle);

    const onResize = () => {
      const span = getClusterSpan();
      if (
        span > 0 &&
        (viewport.scrollTop < span * 0.5 || viewport.scrollTop > span * 2.5)
      ) {
        virtualScrollY = span;
        viewport.scrollTop = virtualScrollY;
      }
    };
    window.addEventListener("resize", onResize);

    let isHovered = false;
    let isDragging = false;
    let didDrag = false;
    let startY = 0;
    let startScrollTop = 0;
    let dragDistance = 0;

    const onMouseEnter = () => {
      isHovered = true;
    };
    const onMouseLeave = () => {
      isHovered = false;
      virtualScrollY = viewport.scrollTop;
    };
    const onScroll = () => {
      if (isHovered || isDragging) {
        virtualScrollY = viewport.scrollTop;
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      isDragging = true;
      didDrag = false;
      startY = e.clientY;
      startScrollTop = viewport.scrollTop;
      dragDistance = 0;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dy = e.clientY - startY;
      dragDistance = Math.max(dragDistance, Math.abs(dy));
      if (dragDistance > 6) {
        didDrag = true;
        if (!viewport.hasPointerCapture(e.pointerId)) {
          try {
            viewport.setPointerCapture(e.pointerId);
          } catch {
            // Ignore if pointer is no longer active
          }
        }
        viewport.scrollTop = startScrollTop - dy;
        virtualScrollY = viewport.scrollTop;
      }
    };
    const endDrag = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      virtualScrollY = viewport.scrollTop;
      if (viewport.hasPointerCapture(e.pointerId)) {
        viewport.releasePointerCapture(e.pointerId);
      }
      if (didDrag) {
        window.setTimeout(() => {
          didDrag = false;
          dragDistance = 0;
        }, 0);
      } else {
        dragDistance = 0;
      }
    };
    const onClickCapture = (e: MouseEvent) => {
      if (didDrag || dragDistance > 6) {
        e.preventDefault();
        e.stopPropagation();
        didDrag = false;
        dragDistance = 0;
      }
    };

    viewport.addEventListener("mouseenter", onMouseEnter);
    viewport.addEventListener("mouseleave", onMouseLeave);
    viewport.addEventListener("scroll", onScroll, { passive: true });
    viewport.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);
    viewport.addEventListener("click", onClickCapture, true);

    const maxSpeedPxPerSec = 28;
    let currentSpeed = maxSpeedPxPerSec;
    let lastTime = performance.now();
    let tickRaf = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const span = getClusterSpan();

      if (span > 0) {
        const targetSpeed = !isHovered && !isDragging ? maxSpeedPxPerSec : 0;
        currentSpeed += (targetSpeed - currentSpeed) * 0.08;

        if (!isHovered && !isDragging) {
          virtualScrollY += currentSpeed * dt;
          if (virtualScrollY >= span * 2) {
            virtualScrollY -= span;
          } else if (virtualScrollY <= 1) {
            virtualScrollY += span;
          }
          viewport.scrollTop = virtualScrollY;
        } else {
          if (viewport.scrollTop >= span * 2) {
            viewport.scrollTop -= span;
            startScrollTop -= span;
            virtualScrollY = viewport.scrollTop;
          } else if (viewport.scrollTop <= 1) {
            viewport.scrollTop += span;
            startScrollTop += span;
            virtualScrollY = viewport.scrollTop;
          }
        }
      }
      tickRaf = window.requestAnimationFrame(tick);
    };

    tickRaf = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(initRaf);
      window.cancelAnimationFrame(tickRaf);
      window.removeEventListener("resize", onResize);
      viewport.removeEventListener("mouseenter", onMouseEnter);
      viewport.removeEventListener("mouseleave", onMouseLeave);
      viewport.removeEventListener("scroll", onScroll);
      viewport.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", endDrag);
      viewport.removeEventListener("click", onClickCapture, true);
    };
  }, []);

  // GSAP Kinetic Motion + Slides Pinning (Overscroll)
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !rootRef.current) return;

    let ctx: gsap.Context | null = null;
    let lastW = window.innerWidth;
    let lastH = window.innerHeight;
    let resizeTimer = 0;

    const initAnimations = () => {
      ctx?.revert();
      if (!rootRef.current) return;

      ctx = gsap.context(() => {
        // 1. Hero Entrance Stagger (Left text, Center cutout, Right 3D/Contact cards)
        gsap.from(".hero-enter-left", {
          y: 22,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: "power3.out",
        });

        gsap.from(".hero-enter-center", {
          y: 26,
          scale: 0.97,
          opacity: 0,
          duration: 0.75,
          delay: 0.1,
          ease: "power3.out",
        });

        gsap.from(".hero-enter-card", {
          y: 24,
          scale: 0.96,
          opacity: 0,
          duration: 0.65,
          stagger: 0.12,
          delay: 0.16,
          ease: "power3.out",
        });

        // 2. Hero-Only Slides Pinning - Overscroll (after Hero, sections scroll manually)
        const heroPanel = rootRef.current?.querySelector<HTMLElement>("#hero");
        const heroInner = heroPanel?.querySelector<HTMLElement>(".section-inner");
        if (heroPanel && heroInner) {
          const headerEl = document.querySelector<HTMLElement>("header");
          const headerHeight = headerEl ? headerEl.offsetHeight : 64;
          const availableH = Math.max(1, window.innerHeight - headerHeight);
          const panelHeight = heroInner.offsetHeight;
          const difference = panelHeight - availableH;
          const fakeScrollRatio =
            difference > 0 ? difference / (difference + availableH) : 0;

          gsap.set(heroPanel, {
            height: availableH,
            overflow: "hidden",
            ...(fakeScrollRatio > 0
              ? { marginBottom: panelHeight * fakeScrollRatio }
              : {}),
          });

          const heroTl = gsap.timeline({
            scrollTrigger: {
              trigger: heroPanel,
              start: "bottom bottom",
              end: () =>
                fakeScrollRatio > 0
                  ? `+=${heroInner.offsetHeight}`
                  : `+=${availableH}`,
              pinSpacing: false,
              pin: true,
              scrub: true,
              invalidateOnRefresh: true,
            },
          });

          if (fakeScrollRatio > 0) {
            heroTl.to(heroInner, {
              yPercent: -100,
              y: () => availableH,
              duration: 1 / (1 - fakeScrollRatio) - 1,
              ease: "none",
            });
          }

          heroTl
            .fromTo(
              heroPanel,
              { scale: 1, opacity: 1 },
              { scale: 0.84, opacity: 0, duration: 0.48, ease: "power1.in" },
            )
            .to(heroPanel, { opacity: 0, duration: 0.52, ease: "none" });
        }

        // 3. About Me Kinetic Text & Button Reveals
        gsap.from(".about-eyebrow-reveal", {
          y: 16,
          opacity: 0,
          duration: 0.55,
          ease: "power3.out",
          immediateRender: false,
          scrollTrigger: {
            trigger: "#about",
            start: "top 85%",
            once: true,
          },
        });

        gsap.from(".kinetic-about-line", {
          y: 24,
          opacity: 0,
          duration: 0.65,
          stagger: 0.12,
          delay: 0.08,
          ease: "power3.out",
          immediateRender: false,
          scrollTrigger: {
            trigger: "#about",
            start: "top 78%",
            once: true,
          },
        });

        gsap.from(".about-fade-up", {
          y: 20,
          scale: 0.96,
          opacity: 0,
          duration: 0.65,
          delay: 0.14,
          ease: "power2.out",
          immediateRender: false,
          scrollTrigger: {
            trigger: "#about",
            start: "top 76%",
            once: true,
          },
        });

        // 4. Selected Work Header & Bento Cards Reveals
        gsap.from(".work-reveal", {
          y: 24,
          opacity: 0,
          duration: 0.65,
          stagger: 0.1,
          ease: "power3.out",
          immediateRender: false,
          scrollTrigger: {
            trigger: "#work",
            start: "top 82%",
            once: true,
          },
        });

        gsap.from(".work-bento-reveal", {
          y: 36,
          scale: 0.97,
          opacity: 0,
          duration: 0.75,
          ease: "power3.out",
          immediateRender: false,
          scrollTrigger: {
            trigger: "#work",
            start: "top 76%",
            once: true,
          },
        });

        gsap.from(".bento-cluster-main .bento-tile", {
          y: 22,
          scale: 0.95,
          opacity: 0,
          duration: 0.55,
          stagger: { amount: 0.4, from: "start" },
          ease: "power2.out",
          immediateRender: false,
          scrollTrigger: {
            trigger: "#work",
            start: "top 72%",
            once: true,
          },
        });

        // 5. Tech Stack Header & Orb Stage Reveals
        gsap.from(".tech-reveal", {
          y: 24,
          opacity: 0,
          duration: 0.65,
          stagger: 0.09,
          ease: "power3.out",
          immediateRender: false,
          scrollTrigger: {
            trigger: "#tech-stack",
            start: "top 82%",
            once: true,
          },
        });

        gsap.from(".tech-orb-reveal", {
          y: 32,
          scale: 0.95,
          opacity: 0,
          duration: 0.8,
          ease: "power3.out",
          immediateRender: false,
          scrollTrigger: {
            trigger: "#tech-stack",
            start: "top 74%",
            once: true,
          },
        });

        // 6. Contact CTA Card & Text Stagger Reveals
        gsap.from(".contact-card-reveal", {
          y: 34,
          scale: 0.97,
          opacity: 0,
          duration: 0.75,
          ease: "power3.out",
          immediateRender: false,
          scrollTrigger: {
            trigger: "#contact",
            start: "top 84%",
            once: true,
          },
        });

        gsap.from(".contact-item-reveal", {
          y: 18,
          opacity: 0,
          duration: 0.55,
          stagger: 0.08,
          delay: 0.12,
          ease: "power2.out",
          immediateRender: false,
          scrollTrigger: {
            trigger: "#contact",
            start: "top 80%",
            once: true,
          },
        });

        // 7. Ambient Background Overlay Words
        const aboutBgWords = gsap.utils.toArray<HTMLElement>(".about-bg-word");
        if (aboutBgWords.length) {
          const bgWordTl = gsap.timeline({ repeat: -1, repeatDelay: 0.8 });
          bgWordTl
            .fromTo(
              aboutBgWords,
              { yPercent: 115, opacity: 0 },
              {
                yPercent: 0,
                opacity: 1,
                duration: 0.45,
                stagger: 0.35,
                ease: "power3.out",
              },
            )
            .to(aboutBgWords, {
              yPercent: -115,
              opacity: 0,
              duration: 0.35,
              stagger: 0.12,
              delay: 1.6,
              ease: "power2.in",
            });
        }

        const techBgWords = gsap.utils.toArray<HTMLElement>(".tech-bg-word");
        if (techBgWords.length) {
          const techBgTl = gsap.timeline({ repeat: -1, repeatDelay: 0.8 });
          techBgTl
            .fromTo(
              techBgWords,
              { yPercent: 115, opacity: 0 },
              {
                yPercent: 0,
                opacity: 1,
                duration: 0.45,
                stagger: 0.35,
                ease: "power3.out",
              },
            )
            .to(techBgWords, {
              yPercent: -115,
              opacity: 0,
              duration: 0.35,
              stagger: 0.12,
              delay: 1.6,
              ease: "power2.in",
            });
        }

        const heroBgWords = gsap.utils.toArray<HTMLElement>(".hero-bg-word");
        if (heroBgWords.length) {
          const heroBgTl = gsap.timeline({ repeat: -1, repeatDelay: 1.0 });
          heroBgTl
            .fromTo(
              heroBgWords,
              { yPercent: 115, opacity: 0 },
              {
                yPercent: 0,
                opacity: 1,
                duration: 0.5,
                stagger: 0.35,
                ease: "power3.out",
              },
            )
            .to(heroBgWords, {
              yPercent: -115,
              opacity: 0,
              duration: 0.35,
              stagger: 0.14,
              delay: 2.0,
              ease: "power2.in",
            });
        }

        ScrollTrigger.refresh();
      }, rootRef);
    };

    initAnimations();

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (Math.abs(w - lastW) <= 10 && Math.abs(h - lastH) <= 60) return;
      lastW = w;
      lastH = h;
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(initAnimations, 150);
    };
    window.addEventListener("resize", onResize);

    return () => {
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      ctx?.revert();
    };
  }, []);

  return (
    <div ref={rootRef}>
      {/* HERO SECTION */}
      <section
        id="hero"
        className="home-panel scroll-mt-16 relative z-10 min-h-[calc(100svh-4rem)] overflow-x-clip border-b border-outline-variant"
      >
        <div className="section-inner min-h-[calc(100svh-4rem)] flex flex-col justify-end">
          <div className="max-w-7xl w-full mx-auto px-gutter-md md:px-page-margin relative lg:min-h-[min(640px,calc(100svh-4rem))] flex flex-col justify-end">
          {/* Subtle Vertical Hairlines (Desktop 3-Column) */}
          <div
            aria-hidden="true"
            className="hidden lg:grid grid-cols-3 absolute inset-x-gutter-md md:inset-x-page-margin inset-y-0 pointer-events-none"
          >
            <div className="border-l border-r border-outline-variant opacity-40 relative">
              <svg
                className="absolute top-0 -left-1.5 w-3 h-3 text-outline"
                viewBox="0 0 12 12"
                fill="none"
              >
                <path
                  d="M6 1V11M1 6H11"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
              </svg>
              <svg
                className="absolute top-0 -right-1.5 w-3 h-3 text-outline"
                viewBox="0 0 12 12"
                fill="none"
              >
                <path
                  d="M6 1V11M1 6H11"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
              </svg>
              <svg
                className="absolute -bottom-1.5 -left-1.5 w-3 h-3 text-outline"
                viewBox="0 0 12 12"
                fill="none"
              >
                <path
                  d="M6 1V11M1 6H11"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
              </svg>
              <svg
                className="absolute -bottom-1.5 -right-1.5 w-3 h-3 text-outline"
                viewBox="0 0 12 12"
                fill="none"
              >
                <path
                  d="M6 1V11M1 6H11"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
              </svg>
            </div>
            <div className="border-r border-outline-variant opacity-40 relative">
              <svg
                className="absolute top-0 -right-1.5 w-3 h-3 text-outline"
                viewBox="0 0 12 12"
                fill="none"
              >
                <path
                  d="M6 1V11M1 6H11"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
              </svg>
              <svg
                className="absolute -bottom-1.5 -right-1.5 w-3 h-3 text-outline"
                viewBox="0 0 12 12"
                fill="none"
              >
                <path
                  d="M6 1V11M1 6H11"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
              </svg>
            </div>
            <div className="border-r border-outline-variant opacity-40 relative">
              <svg
                className="absolute top-0 -right-1.5 w-3 h-3 text-outline"
                viewBox="0 0 12 12"
                fill="none"
              >
                <path
                  d="M6 1V11M1 6H11"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
              </svg>
              <svg
                className="absolute -bottom-1.5 -right-1.5 w-3 h-3 text-outline"
                viewBox="0 0 12 12"
                fill="none"
              >
                <path
                  d="M6 1V11M1 6H11"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
              </svg>
            </div>
          </div>

          {/* Oversized Watermarked Name Across Upper Hero */}
          <div
            aria-hidden="true"
            className="hidden md:flex items-center justify-start absolute inset-x-0 top-6 pl-gutter-md md:pl-12 pointer-events-none select-none overflow-hidden opacity-75"
          >
            <div className="flex items-center gap-6">
              <span className="overflow-hidden inline-block">
                <svg
                  className="hero-bg-word h-32 lg:h-40 w-[440px] lg:w-[540px] text-surface-container-high block"
                  viewBox="0 0 560 176"
                  fill="currentColor"
                >
                  <text
                    x="0"
                    y="148"
                    fontFamily="Alata, sans-serif"
                    fontSize="148"
                    letterSpacing="10"
                  >
                    BOBBY
                  </text>
                </svg>
              </span>
              <span className="overflow-hidden inline-block">
                <svg
                  className="hero-bg-word h-32 lg:h-40 w-[480px] lg:w-[600px] text-surface-container-high block"
                  viewBox="0 0 620 176"
                  fill="currentColor"
                >
                  <text
                    x="0"
                    y="148"
                    fontFamily="Alata, sans-serif"
                    fontSize="148"
                    letterSpacing="10"
                  >
                    SYAKIR
                  </text>
                </svg>
              </span>
            </div>
          </div>

          {/* Main Hero Grid */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch pt-6 md:pt-8">
            {/* Left Column */}
            <div className="relative z-20 lg:col-span-4 flex flex-col justify-between gap-gutter-lg py-gutter-md lg:py-gutter-xl">
              <div className="flex flex-col gap-gutter-md lg:pt-6">
                <div className="hero-enter-left inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate("contact")}
                    className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-secondary-container text-on-secondary-container hover:bg-surface-container-highest transition-colors duration-state-change cursor-pointer"
                  >
                    <BrandMark className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span className="text-label-md">Available for Projects</span>
                  </button>
                </div>
                <p className="hero-enter-left font-body text-body-md text-on-surface-variant uppercase tracking-wide max-w-xs text-pretty">
                  Full-Stack &amp; Frontend Software Engineer building scalable
                  web apps and 3D interfaces.
                </p>
              </div>

              <div className="hero-enter-left flex flex-col gap-gutter-xs lg:w-[130%]">
                <span className="text-label-md text-primary tabular-nums">
                  ©2026
                </span>
                <PixelScrambleText
                  as="h1"
                  text="BOBBY SYAKIR"
                  className="font-display text-display-xl-mobile md:text-display-xl text-on-surface tracking-tight uppercase leading-[1.02]"
                />
              </div>
            </div>

            {/* Center Column: Cutout Portrait */}
            <div className="hero-enter-center lg:col-span-4 relative z-10 flex flex-col items-center justify-end overflow-visible">
              <div className="relative z-10 w-full max-w-sm lg:max-w-none flex items-end justify-center">
                <SafeImage
                  src={ASSETS.bobbyCutout}
                  fallbackSrc={ASSETS.bobbyCutoutFallback}
                  alt={`${PROFILE.fullName} - ${PROFILE.role}`}
                  style={{
                    WebkitMaskImage:
                      "linear-gradient(to bottom, rgba(0,0,0,1) 68%, rgba(0,0,0,0) 98%)",
                    maskImage:
                      "linear-gradient(to bottom, rgba(0,0,0,1) 68%, rgba(0,0,0,0) 98%)",
                  }}
                  fallbackStyle={{
                    WebkitMaskImage:
                      "radial-gradient(ellipse 64% 78% at 50% 42%, rgba(0,0,0,1) 50%, rgba(0,0,0,0) 96%)",
                    maskImage:
                      "radial-gradient(ellipse 64% 78% at 50% 42%, rgba(0,0,0,1) 50%, rgba(0,0,0,0) 96%)",
                  }}
                  className="w-auto max-w-full h-[380px] sm:h-[440px] lg:h-[min(560px,calc(100svh-7.5rem))] object-contain object-bottom select-none"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-surface via-surface/75 to-transparent"
                />
              </div>
            </div>

            {/* Right Column: Floating 3D Mochi Card + Let's Talk Card */}
            <div className="relative z-20 lg:col-span-4 flex flex-col justify-between gap-gutter-lg py-gutter-md lg:py-gutter-xl">
              <div className="hero-enter-card flex justify-end lg:pt-2">
                <div
                  data-mochi-card
                  className={`relative w-full max-w-[268px] sm:max-w-[288px] transition-opacity duration-200 ${
                    scrolledPastHero
                      ? "opacity-0 pointer-events-none"
                      : "opacity-100"
                  }`}
                >
                  <MochiSpeechBubble className="absolute bottom-full right-0 mb-2" />
                  <div
                    data-pixel-card
                    data-mochi-card
                    className="w-full rounded-sm bg-surface-dim border-t-2 border-l-2 border-r-2 border-white overflow-hidden flex flex-col shadow-xl"
                  >
                    <div className="aspect-[4/3] w-full bg-surface-dim overflow-hidden">
                      <Mochi3D paused={scrolledPastHero} showBubble={false} />
                    </div>
                    <button
                      type="button"
                      data-sound="custom"
                      data-pixel-card-part
                      onClick={() => onOpenProject("astra-3d")}
                      className="group w-full px-gutter-md py-gutter-sm flex items-center justify-between gap-2 bg-inverse-surface text-inverse-on-surface hover:bg-primary-container hover:text-on-primary-container transition-colors duration-state-change cursor-pointer text-left"
                    >
                      <div className="flex items-center gap-1.5">
                        <BrandMark
                          className="w-3.5 h-3.5 text-primary-container group-hover:text-on-primary-container transition-colors duration-state-change shrink-0"
                          dotClassName="fill-[#EC6938] group-hover:fill-on-primary-container transition-colors duration-state-change"
                        />
                        <span className="font-label text-label-md tracking-wide">
                          MOCHI 3D
                        </span>
                      </div>
                      <span className="text-label-sm opacity-80">
                        /WebGL • Interactive
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="hero-enter-card flex justify-end">
                <div
                  data-pixel-card
                  onClick={() => {
                    document
                      .getElementById("contact")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="w-full max-w-xs rounded-sm bg-surface-container-lowest border border-outline-variant hover:border-primary p-gutter-md flex items-center justify-between gap-gutter-md transition-colors duration-state-change group cursor-pointer"
                >
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <SafeImage
                      src={ASSETS.bobbyAvatar}
                      fallbackSrc={ASSETS.bobbyCutoutFallback}
                      alt="Bobby Syakir avatar"
                      className="w-12 h-12 rounded-sm bg-surface-container object-cover object-top shrink-0 border border-outline-variant"
                    />
                    <div className="flex flex-col min-w-0">
                      <span className="text-label-sm text-primary">
                        Let&apos;s Talk
                      </span>
                      <span className="font-title text-title-md text-on-surface truncate">
                        {PROFILE.shortName}
                      </span>
                      <CopyEmailButton
                        stopPropagation
                        className="text-label-md text-on-surface-variant hover:text-primary text-left truncate"
                      />
                    </div>
                  </div>
                  <a
                    href="#contact"
                    onClick={(e) => e.stopPropagation()}
                    aria-label="Go to Contact section"
                    className="inline-flex items-center justify-center w-10 h-10 rounded-sm bg-inverse-surface text-inverse-on-surface group-hover:bg-primary-container group-hover:text-on-primary-container transition-colors duration-state-change shrink-0"
                  >
                    <span
                      className="material-symbols-outlined text-title-md"
                      aria-hidden="true"
                    >
                      north_east
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
        </div>
      </section>

      {/* ABOUT ME */}
      <section
        id="about"
        className="scroll-mt-16 relative z-20 min-h-[calc(100svh-4rem)] flex flex-col justify-center py-section overflow-x-clip"
      >
        <div className="relative max-w-6xl w-full mx-auto px-gutter-md md:px-page-margin pt-16 md:pt-20 pb-gutter-md text-center flex flex-col items-center gap-gutter-lg">
          {/* Left-side Kinetic Typography Background */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute top-0 left-gutter-md md:left-page-margin z-0 overflow-hidden opacity-55 max-w-xl"
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="overflow-hidden inline-block">
                <svg
                  className="about-bg-word h-7 md:h-9 w-[124px] md:w-[152px] text-surface-container-high block"
                  viewBox="0 0 152 36"
                  fill="currentColor"
                >
                  <text
                    x="0"
                    y="28"
                    fontFamily="Alata, sans-serif"
                    fontSize="26"
                    letterSpacing="3"
                  >
                    CLARITY
                  </text>
                </svg>
              </span>
              <span className="overflow-hidden inline-block">
                <svg
                  className="about-bg-word h-7 md:h-9 w-20 md:w-24 text-surface-container-high block"
                  viewBox="0 0 96 36"
                  fill="currentColor"
                >
                  <text
                    x="0"
                    y="28"
                    fontFamily="Alata, sans-serif"
                    fontSize="26"
                    letterSpacing="3"
                  >
                    FROM
                  </text>
                </svg>
              </span>
              <span className="overflow-hidden inline-block">
                <svg
                  className="about-bg-word h-7 md:h-9 w-40 md:w-48 text-primary/30 block"
                  viewBox="0 0 192 36"
                  fill="currentColor"
                >
                  <text
                    x="0"
                    y="28"
                    fontFamily="Alata, sans-serif"
                    fontSize="26"
                    letterSpacing="3"
                  >
                    INTERFACE
                  </text>
                </svg>
              </span>
              <span className="overflow-hidden inline-block">
                <svg
                  className="about-bg-word h-7 md:h-9 w-10 md:w-12 text-surface-container-high block"
                  viewBox="0 0 48 36"
                  fill="currentColor"
                >
                  <text
                    x="0"
                    y="28"
                    fontFamily="Alata, sans-serif"
                    fontSize="26"
                    letterSpacing="3"
                  >
                    TO
                  </text>
                </svg>
              </span>
              <span className="overflow-hidden inline-block">
                <svg
                  className="about-bg-word h-7 md:h-9 w-[248px] md:w-[300px] text-primary/30 block"
                  viewBox="0 0 300 36"
                  fill="currentColor"
                >
                  <text
                    x="0"
                    y="28"
                    fontFamily="Alata, sans-serif"
                    fontSize="26"
                    letterSpacing="3"
                  >
                    INFRASTRUCTURE.
                  </text>
                </svg>
              </span>
            </div>
          </div>

          <div className="about-eyebrow-reveal relative z-10 inline-flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full bg-primary animate-pulse"
              aria-hidden="true"
            />
            <span className="text-label-sm text-primary uppercase tracking-widest">
              About Me • 01
            </span>
          </div>

          <div className="relative z-10 max-w-5xl w-full flex flex-col gap-gutter-md text-center">
            <p className="kinetic-about-line font-body text-title-lg md:text-headline-md text-on-surface leading-relaxed text-pretty">
              I&apos;m {PROFILE.fullName} - a Software Engineer based in{" "}
              {PROFILE.location}, crafting scalable full-stack web applications
              and interactive digital products.
            </p>
            <p className="kinetic-about-line font-body text-body-lg text-on-surface-variant leading-relaxed text-pretty">
              I design and engineer end-to-end systems - from modular web
              platforms and reusable design systems to real-time dashboards,
              automated workflows, and interactive 3D WebGL experiences built
              for clarity, performance, and long-term maintainability.
            </p>
          </div>

          <div className="about-fade-up relative z-10 pt-gutter-sm">
            <button
              type="button"
              data-sound="custom"
              onClick={onOpenExperience}
              className="group relative inline-flex items-center gap-3 px-7 py-3.5 rounded-full bg-surface-container border border-primary/50 hover:border-primary text-on-surface hover:bg-primary-container hover:text-on-primary-container transition-all duration-state-change shadow-lg cursor-pointer"
            >
              <span
                className="material-symbols-outlined text-title-md text-primary group-hover:text-on-primary-container transition-colors duration-state-change"
                aria-hidden="true"
              >
                route
              </span>
              <span className="text-label-lg font-medium tracking-wide">
                Experience Roadmap
              </span>
              <span
                className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary-container/25 group-hover:bg-on-primary-container/15 text-primary group-hover:text-on-primary-container transition-colors duration-state-change"
                aria-hidden="true"
              >
                <span className="material-symbols-outlined text-label-md">
                  north_east
                </span>
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* SELECTED WORK / VERTICAL INFINITE BENTO GALLERY */}
      <section
        id="work"
        className="scroll-mt-16 relative z-30 py-gutter-xl overflow-x-clip"
      >
        <div className="flex flex-col gap-gutter-lg">
          <div className="max-w-7xl w-full mx-auto px-gutter-md md:px-page-margin flex flex-col gap-gutter-sm">
            <span className="work-reveal text-label-sm text-primary uppercase">
              Selected Work
            </span>
            <PixelScrambleText
              as="h2"
              text="Featured Case Studies"
              className="work-reveal font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance"
            />
          </div>

          <div className="work-bento-reveal max-w-7xl w-full mx-auto px-gutter-md md:px-page-margin">
            <div className="relative w-full overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-20 md:h-24 bg-gradient-to-b from-surface via-surface/65 to-transparent z-10"
              />
              <div
                ref={bentoViewportRef}
                aria-label="Selected work visual bento gallery"
                className="w-full h-[460px] md:h-[580px] overflow-y-auto no-scrollbar cursor-grab active:cursor-grabbing select-none"
              >
                <div className="flex flex-col gap-1.5 w-full">
                  {[0, 1, 2].map((clusterIdx) => (
                    <div
                      key={clusterIdx}
                      ref={clusterIdx === 1 ? bentoClusterRef : undefined}
                      aria-hidden={clusterIdx !== 1 ? "true" : undefined}
                      className={`${
                        clusterIdx === 1 ? "bento-cluster-main " : ""
                      }grid grid-cols-2 md:grid-cols-12 gap-1.5 w-full shrink-0`}
                    >
                      {BENTO_TILES.map((tile) => (
                        <button
                          key={`${clusterIdx}-${tile.id}`}
                          type="button"
                          data-sound="custom"
                          data-pixel-card
                          tabIndex={clusterIdx === 1 ? 0 : -1}
                          onClick={() => onOpenProject(tile.id)}
                          aria-label={tile.label}
                          className={`bento-tile group relative ${tile.colSpan} h-[210px] md:h-[270px] rounded-none bg-surface-container-low border border-outline-variant hover:border-primary overflow-hidden transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer`}
                        >
                          <SafeImage
                            src={tile.image}
                            alt={tile.alt}
                            draggable={false}
                            className="w-full h-full object-cover sepia-[0.45] saturate-[0.72] brightness-[0.68] contrast-[1.05] opacity-85 group-hover:sepia-0 group-hover:saturate-100 group-hover:brightness-100 group-hover:contrast-100 group-hover:opacity-100 group-focus-visible:sepia-0 group-focus-visible:saturate-100 group-focus-visible:brightness-100 group-focus-visible:contrast-100 group-focus-visible:opacity-100 group-hover:scale-105 transition-all duration-700 ease-out pointer-events-none"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#1A1412]/55 via-[#29201D]/35 to-[#AC4422]/20 group-hover:opacity-0 group-focus-visible:opacity-0 transition-opacity duration-700 ease-out"
                          />
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 md:h-24 bg-gradient-to-t from-surface via-surface/65 to-transparent z-10"
              />
            </div>
          </div>
        </div>
      </section>

      {/* FULLSTACK TECH STACK */}
      <section
        id="tech-stack"
        className="scroll-mt-16 relative z-40 pt-section pb-section overflow-x-clip"
      >
        <div className="flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-md">
            <div className="max-w-7xl w-full mx-auto px-gutter-md md:px-page-margin pt-gutter-lg flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-sm">
              <div className="flex flex-col gap-1">
                <span className="tech-reveal text-label-sm text-primary uppercase">
                  Tech Stack
                </span>
                <PixelScrambleText
                  as="h3"
                  text="Modern Fullstack Ecosystem"
                  className="tech-reveal font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface"
                />
              </div>
              <span className="tech-reveal text-label-sm text-on-surface-variant uppercase">
                Hover Orb to Cycle Stack
              </span>
            </div>

            <div className="tech-orb-reveal w-full relative overflow-hidden bg-gradient-to-b from-transparent via-surface-dim/45 to-transparent py-gutter-xl flex flex-col items-center justify-center">
              <div
                aria-hidden="true"
                className="pointer-events-none select-none absolute top-4 left-gutter-md md:top-6 md:left-page-margin z-0 overflow-hidden opacity-55 max-w-xl"
              >
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="overflow-hidden inline-block">
                    <svg
                      className="tech-bg-word h-7 md:h-9 w-28 md:w-32 text-surface-container-high block"
                      viewBox="0 0 128 36"
                      fill="currentColor"
                    >
                      <text
                        x="0"
                        y="28"
                        fontFamily="Alata, sans-serif"
                        fontSize="26"
                        letterSpacing="3"
                      >
                        REACT
                      </text>
                    </svg>
                  </span>
                  <span className="overflow-hidden inline-block">
                    <svg
                      className="tech-bg-word h-7 md:h-9 w-36 md:w-44 text-primary/30 block"
                      viewBox="0 0 176 36"
                      fill="currentColor"
                    >
                      <text
                        x="0"
                        y="28"
                        fontFamily="Alata, sans-serif"
                        fontSize="26"
                        letterSpacing="3"
                      >
                        NEXT.JS
                      </text>
                    </svg>
                  </span>
                  <span className="overflow-hidden inline-block">
                    <svg
                      className="tech-bg-word h-7 md:h-9 w-48 md:w-56 text-surface-container-high block"
                      viewBox="0 0 224 36"
                      fill="currentColor"
                    >
                      <text
                        x="0"
                        y="28"
                        fontFamily="Alata, sans-serif"
                        fontSize="26"
                        letterSpacing="3"
                      >
                        TYPESCRIPT
                      </text>
                    </svg>
                  </span>
                  <span className="overflow-hidden inline-block">
                    <svg
                      className="tech-bg-word h-7 md:h-9 w-36 md:w-44 text-primary/30 block"
                      viewBox="0 0 176 36"
                      fill="currentColor"
                    >
                      <text
                        x="0"
                        y="28"
                        fontFamily="Alata, sans-serif"
                        fontSize="26"
                        letterSpacing="3"
                      >
                        THREE.JS
                      </text>
                    </svg>
                  </span>
                </div>
              </div>

              <TechOrb showSubCaption pillsMaxWidthClass="max-w-4xl" />
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT CTA */}
      <section
        id="contact"
        className="scroll-mt-16 relative z-[45] py-section"
      >
        <div className="max-w-7xl w-full mx-auto px-gutter-md md:px-page-margin">
          <div
            data-pixel-card
            className="contact-card-reveal rounded-lg bg-surface-container border border-outline-variant p-gutter-xl md:p-section flex flex-col md:flex-row md:items-center justify-between gap-gutter-xl"
          >
            <div className="flex flex-col gap-gutter-md max-w-xl">
              <span className="contact-item-reveal text-label-sm text-primary uppercase">
                Start a Conversation
              </span>
              <PixelScrambleText
                as="h2"
                text="Let's build your next digital product."
                className="contact-item-reveal font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance"
              />
              <p className="contact-item-reveal text-body-lg text-on-surface-variant text-pretty">
                Available for full-stack web engineering, frontend
                architecture, and interactive 3D web projects.
              </p>
            </div>

            <div className="contact-item-reveal flex flex-col items-start md:items-end gap-gutter-md shrink-0">
              <button
                type="button"
                onClick={() => onNavigate("contact")}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-primary-container text-on-primary-container font-label font-medium hover:bg-primary hover:text-on-primary transition-colors duration-state-change cursor-pointer"
              >
                <span className="text-label-lg">Start a Project</span>
                <span
                  className="material-symbols-outlined text-title-md"
                  aria-hidden="true"
                >
                  north_east
                </span>
              </button>
              <CopyEmailButton className="text-label-md text-on-surface-variant hover:text-primary" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
