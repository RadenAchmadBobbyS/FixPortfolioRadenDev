import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ASSETS,
  EXPERIENCE_ROADMAP,
  PROFILE,
  PROJECT_ORDER,
  PROJECTS,
  type PageRoute,
  type ProjectKey,
} from "../data/portfolio";
import { useInteractive } from "../context/InteractiveContext";
import { SafeImage } from "../components/SafeImage";
import { TechOrb } from "../components/TechOrb";
import { BrandMark } from "../components/BrandMark";
import InkHeadline from "../components/ui/ink-headline";
import { CopyEmailButton } from "../components/CopyEmailButton";
import {
  ImageStreamHero,
  type StreamImage,
} from "../components/ui/image-stream-hero";

gsap.registerPlugin(ScrollTrigger);

interface HomePageProps {
  onNavigate: (page: PageRoute) => void;
  onOpenProject: (key: ProjectKey) => void;
  onOpenExperience: () => void;
}

export function HomePage({
  onNavigate,
  onOpenProject,
  onOpenExperience,
}: HomePageProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const { scrolledPastHero, mochiSlotRef, mood, moodLabel } = useInteractive();
  const [openExpIndex, setOpenExpIndex] = useState<number | null>(0);

  const streamImages = useMemo<StreamImage[]>(
    () =>
      PROJECT_ORDER.map((id) => {
        const project = PROJECTS[id];
        return {
          src: project.primaryImage,
          alt: `${project.title} - ${project.shortDesc}`,
          label: `Open ${project.title} case study`,
          title: project.shortTitle,
          code: project.code,
          onClick: () => onOpenProject(id),
        };
      }),
    [onOpenProject],
  );

  // GSAP Kinetic Motion + Slides Pinning (Overscroll)
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !rootRef.current) return;

    let ctx: gsap.Context | null = null;
    let lastW = window.innerWidth;
    let lastH = window.innerHeight;
    let wasMobile = window.matchMedia("(max-width: 767px)").matches;
    let resizeTimer = 0;

    const initAnimations = () => {
      ctx?.revert();
      if (!rootRef.current) return;

      const isMobile = window.matchMedia("(max-width: 767px)").matches;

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

        if (!isMobile) {
          // 2. Hero-Only Slides Pinning - Overscroll (after Hero, sections scroll manually)
          const heroPanel = rootRef.current?.querySelector<HTMLElement>("#hero");
          const heroInner =
            heroPanel?.querySelector<HTMLElement>(".section-inner");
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
              .to(heroPanel, {
                scale: 1,
                opacity: 1,
                duration: 0.14,
                ease: "none",
              })
              .fromTo(
                heroPanel,
                { scale: 1, opacity: 1 },
                { scale: 0.84, opacity: 0, duration: 0.44, ease: "power1.in" },
              )
              .to(heroPanel, { opacity: 0, duration: 0.42, ease: "none" });
          }

          // 3. About & Experience Subtle Editorial Fade
          gsap.from(".about-editorial-fade", {
            y: 12,
            opacity: 0,
            duration: 0.5,
            stagger: 0.06,
            ease: "power2.out",
            immediateRender: false,
            scrollTrigger: {
              trigger: "#about",
              start: "top 82%",
              once: true,
            },
          });

          // 4. Selected Work Header & Stream Corridor Reveals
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
            y: 28,
            opacity: 0,
            duration: 0.65,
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
        }

        // 7. Ambient Background Overlay Words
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

        if (!isMobile) {
          ScrollTrigger.refresh();
        }
      }, rootRef);
    };

    initAnimations();

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const nowMobile = window.matchMedia("(max-width: 767px)").matches;
      if (nowMobile && wasMobile && Math.abs(w - lastW) <= 10) return;
      if (Math.abs(w - lastW) <= 10 && Math.abs(h - lastH) <= 60) return;
      wasMobile = nowMobile;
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
                      <span className="text-label-md">
                        Available for Projects
                      </span>
                    </button>
                  </div>
                  <p className="hero-enter-left font-body text-body-md text-on-surface-variant uppercase tracking-wide max-w-xs text-pretty">
                    Full-Stack &amp; Frontend Software Engineer building
                    scalable web apps and 3D interfaces.
                  </p>
                </div>

                <div className="flex flex-col gap-gutter-xs lg:w-[130%]">
                  <span className="hero-enter-left text-label-md text-primary tabular-nums">
                    ©2026
                  </span>
                  <InkHeadline
                    as="h1"
                    by="word"
                    trigger="mount"
                    duration={1250}
                    stagger={170}
                    bleed={0.52}
                    feather={0.14}
                    noiseScale={2.2}
                    ease="linear"
                    className="font-display text-display-xl-mobile md:text-display-xl text-on-surface tracking-tight uppercase leading-[1.02]"
                  >
                    BOBBY SYAKIR
                  </InkHeadline>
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
                    className="relative w-full max-w-[268px] sm:max-w-[288px]"
                  >
                    <div
                      data-pixel-card
                      data-mochi-card
                      className="w-full rounded-sm bg-surface-dim border-t-2 border-l-2 border-r-2 border-white overflow-hidden flex flex-col shadow-xl"
                    >
                      <div
                        ref={(el) => {
                          mochiSlotRef.current = el;
                        }}
                        className="relative aspect-[4/3] w-full overflow-hidden"
                        style={{
                          background:
                            mood === "angry"
                              ? "radial-gradient(circle at 46% 44%, #3D1816 0%, #211210 52%, #140F0E 100%)"
                              : "radial-gradient(circle at 46% 44%, #2D211D 0%, #1C1513 52%, #140F0E 100%)",
                        }}
                      >
                        {/* Studio floor shadow inside the bay */}
                        <div
                          aria-hidden="true"
                          className={`pointer-events-none absolute left-1/2 bottom-[13%] -translate-x-1/2 rounded-full transition-all duration-300 ${
                            scrolledPastHero
                              ? "w-14 h-2.5 bg-black/45 blur-md opacity-35 scale-75"
                              : "w-28 h-5 bg-black/80 blur-md opacity-90 scale-100"
                          }`}
                        />

                        {/* Empty bay cue after Mochi hops out to the bottom-right corner */}
                        <div
                          aria-hidden="true"
                          className={`pointer-events-none select-none absolute inset-0 flex flex-col items-center justify-center gap-1.5 transition-all duration-300 ${
                            scrolledPastHero
                              ? "opacity-100 scale-100"
                              : "opacity-0 scale-95"
                          }`}
                        >
                          <div className="w-12 h-12 rounded-xl border border-dashed border-outline-variant/45 flex items-center justify-center bg-surface-dim/30">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#EC6938]/75 animate-pulse" />
                          </div>
                          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-on-surface-variant/75">
                            Roaming
                          </span>
                        </div>

                        {/* Top-left dock status / mood badge */}
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none select-none absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-surface/75 backdrop-blur-xs border text-[10px] font-mono uppercase tracking-wider transition-colors duration-200 ${
                            mood === "angry" && !scrolledPastHero
                              ? "border-error/70 text-error"
                              : "border-outline-variant/70 text-on-surface-variant"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              scrolledPastHero
                                ? "bg-primary/65 animate-pulse"
                                : mood === "angry"
                                  ? "bg-error"
                                  : "bg-[#EC6938]"
                            }`}
                          />
                          <span>{scrolledPastHero ? "OUT" : moodLabel}</span>
                        </span>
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

      {/* ABOUT ME & EXPERIENCE (Minimalist Single-Viewport Editorial Spread) */}
      <section
        id="about"
        className="scroll-mt-16 relative z-20 min-h-[calc(100svh-4rem)] flex items-center py-10 md:py-12 overflow-x-clip"
      >
        <div className="max-w-7xl w-full mx-auto px-gutter-md md:px-page-margin">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-12 lg:gap-x-14 xl:gap-x-20 items-stretch">
            {/* Left Column: About Me */}
            <div className="lg:col-span-6 flex flex-col justify-between gap-8 lg:gap-10">
              <div className="flex flex-col gap-6 md:gap-7">
                <div className="about-editorial-fade lg:min-h-[53px] lg:pb-4 flex items-end">
                  <span className="font-mono tabular-nums text-[11px] uppercase tracking-[0.2em] text-on-surface-variant">
                    About Me <span className="text-primary mx-1">·</span>{" "}
                    <span className="text-primary">01</span>
                  </span>
                </div>

                <InkHeadline
                  as="h2"
                  by="word"
                  trigger="inView"
                  once={true}
                  duration={1350}
                  stagger={170}
                  bleed={0.52}
                  feather={0.14}
                  noiseScale={2.2}
                  ease="linear"
                  className="font-display text-[clamp(2.25rem,4.3vw,3.6rem)] leading-[1.08] tracking-tight text-on-surface text-balance"
                >
                  {"Simple craft,\nfrom interface\nto production."}
                </InkHeadline>

                <p className="about-editorial-fade font-body text-body-lg text-on-surface-variant leading-[1.68] max-w-[46ch] text-pretty">
                  I&apos;m {PROFILE.fullName} - a Software Engineer based in{" "}
                  {PROFILE.location}, crafting scalable full-stack web systems,
                  reusable design platforms, and interactive 3D interfaces built
                  for clarity and production durability.
                </p>
              </div>

              <div className="about-editorial-fade pt-5 border-t border-outline-variant flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                <span className="font-mono tabular-nums text-[12px] tracking-[0.02em] text-on-surface-variant">
                  2+ Years · 24+ Launches · Jakarta / Remote
                </span>
              </div>
            </div>

            {/* Right Column: Experience Accordion */}
            <div className="lg:col-span-6 flex flex-col">
              <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-outline-variant">
                <InkHeadline
                  as="h3"
                  by="word"
                  trigger="inView"
                  once={true}
                  duration={1150}
                  stagger={140}
                  bleed={0.45}
                  feather={0.14}
                  className="font-display text-headline-md md:text-[1.85rem] leading-tight text-on-surface"
                >
                  Experience
                </InkHeadline>
                <span className="about-editorial-fade font-mono tabular-nums text-[12px] tracking-[0.08em] text-on-surface-variant shrink-0">
                  2019 - 2026
                </span>
              </div>

              <div className="about-editorial-fade divide-y divide-outline-variant border-b border-outline-variant">
                {EXPERIENCE_ROADMAP.map((item, idx) => {
                  const isOpen = openExpIndex === idx;
                  const numLabel = String(idx + 1).padStart(2, "0");

                  return (
                    <div key={item.company} className="group">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`exp-panel-${idx}`}
                        id={`exp-trigger-${idx}`}
                        onClick={() =>
                          setOpenExpIndex((prev) => (prev === idx ? null : idx))
                        }
                        className="w-full py-4 md:py-5 flex items-baseline justify-between gap-4 text-left cursor-pointer transition-colors duration-state-change"
                      >
                        <div className="flex items-baseline gap-4 md:gap-5 min-w-0">
                          <span
                            className={`font-mono tabular-nums text-[12px] tracking-[0.06em] shrink-0 transition-colors duration-state-change ${
                              isOpen
                                ? "text-primary"
                                : "text-outline group-hover:text-on-surface-variant"
                            }`}
                          >
                            {numLabel}
                          </span>
                          <div className="flex flex-col gap-0.5 min-w-0">
                            <span
                              className={`font-title text-[16px] md:text-[17px] font-medium leading-snug transition-colors duration-state-change ${
                                isOpen
                                  ? "text-on-surface"
                                  : "text-on-surface/90 group-hover:text-primary"
                              }`}
                            >
                              {item.role}
                            </span>
                            <span className="font-body text-[13px] text-on-surface-variant truncate">
                              {item.companyShort}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 shrink-0">
                          <span
                            className={`hidden sm:inline font-mono tabular-nums text-[12px] tracking-[0.02em] ${
                              item.current
                                ? "text-primary"
                                : "text-on-surface-variant"
                            }`}
                          >
                            {item.period}
                          </span>
                          <span
                            aria-hidden="true"
                            className={`relative inline-flex items-center justify-center w-4 h-4 transition-colors duration-state-change ${
                              isOpen
                                ? "text-primary"
                                : "text-on-surface-variant group-hover:text-on-surface"
                            }`}
                          >
                            <span className="w-3 h-[1.5px] bg-current block" />
                            <span
                              className={`absolute w-[1.5px] h-3 bg-current block transition-transform duration-250 ease-out ${
                                isOpen
                                  ? "scale-y-0 opacity-0"
                                  : "scale-y-100 opacity-100"
                              }`}
                            />
                          </span>
                        </div>
                      </button>

                      <div
                        id={`exp-panel-${idx}`}
                        role="region"
                        aria-labelledby={`exp-trigger-${idx}`}
                        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                          isOpen
                            ? "grid-rows-[1fr] opacity-100"
                            : "grid-rows-[0fr] opacity-0"
                        }`}
                      >
                        <div className="overflow-hidden">
                          <div className="pl-8 md:pl-9 pr-2 pb-5 pt-0.5 flex flex-col gap-3">
                            <div className="sm:hidden font-mono tabular-nums text-[11px] text-primary">
                              {item.period}
                            </div>
                            <p className="font-body text-[14px] leading-[1.65] text-on-surface-variant text-pretty">
                              {item.description}
                            </p>
                            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1.5 pt-0.5 font-mono text-[12px] text-on-surface-variant">
                              <span>{item.location}</span>
                              <span className="text-on-surface/85">
                                {item.tags.map((tag, tagIdx) => (
                                  <Fragment key={tag}>
                                    {tagIdx > 0 && (
                                      <span className="text-primary/70 mx-1.5">
                                        /
                                      </span>
                                    )}
                                    <span>{tag}</span>
                                  </Fragment>
                                ))}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PROJECTS / 3D IMAGE STREAM CORRIDOR */}
      <section
        id="work"
        className="scroll-mt-16 relative z-30 py-gutter-xl overflow-x-clip"
      >
        <div className="max-w-7xl w-full mx-auto px-gutter-md md:px-page-margin flex flex-col">
          <div className="pointer-events-none relative z-20 -mb-8 sm:-mb-14 md:-mb-20 flex flex-col items-center text-center gap-gutter-xs">
            <span className="work-reveal text-label-sm text-primary uppercase tracking-widest">
              Projects
            </span>
            <InkHeadline
              as="h2"
              by="word"
              trigger="inView"
              once={true}
              duration={1300}
              stagger={160}
              bleed={0.5}
              feather={0.14}
              noiseScale={2.2}
              ease="linear"
              className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance"
            >
              Shipped Digital Projects
            </InkHeadline>
          </div>

          <ImageStreamHero
            images={streamImages}
            cards={9}
            speed={20}
            axis={52}
            grayscale
            distinctRails
            edgeFade
            aria-label="Projects interactive 3D showcase stream"
            className="work-bento-reveal h-[380px] sm:h-[460px] md:h-[540px] w-full bg-transparent"
          />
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
                <InkHeadline
                  as="h3"
                  by="word"
                  trigger="inView"
                  once={true}
                  duration={1200}
                  stagger={150}
                  bleed={0.45}
                  feather={0.14}
                  noiseScale={2.2}
                  ease="linear"
                  className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface"
                >
                  Modern Fullstack Ecosystem
                </InkHeadline>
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
      <section id="contact" className="scroll-mt-16 relative z-[45] py-section">
        <div className="max-w-7xl w-full mx-auto px-gutter-md md:px-page-margin">
          <div
            data-pixel-card
            className="contact-card-reveal rounded-lg bg-surface-container border border-outline-variant p-gutter-xl md:p-section flex flex-col md:flex-row md:items-center justify-between gap-gutter-xl"
          >
            <div className="flex flex-col gap-gutter-md max-w-xl">
              <span className="contact-item-reveal text-label-sm text-primary uppercase">
                Start a Conversation
              </span>
              <InkHeadline
                as="h2"
                by="word"
                trigger="inView"
                once={true}
                duration={1350}
                stagger={150}
                bleed={0.52}
                feather={0.14}
                noiseScale={2.2}
                ease="linear"
                className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance"
              >
                Let&apos;s build your next digital product.
              </InkHeadline>
              <p className="contact-item-reveal text-body-lg text-on-surface-variant text-pretty">
                Available for full-stack web engineering, frontend architecture,
                and interactive 3D web projects.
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
