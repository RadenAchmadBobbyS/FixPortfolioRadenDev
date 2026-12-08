import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ASSETS, type PageRoute, type ProjectKey } from '../data/portfolio';
import { SafeImage } from '../components/SafeImage';
import { TechOrb } from '../components/TechOrb';

gsap.registerPlugin(ScrollTrigger);

interface HomePageProps {
  onNavigate: (page: PageRoute) => void;
  onOpenProject: (key: ProjectKey) => void;
  onOpenExperience: () => void;
}

const BENTO_TILES: {
  id: ProjectKey;
  label: string;
  alt: string;
  image: string;
  colSpan: string;
}[] = [
  {
    id: 'solis',
    label: 'Open Solis Lighting Control case study',
    alt: 'Solis architectural lighting mobile app',
    image: ASSETS.solis,
    colSpan: 'col-span-1 md:col-span-3',
  },
  {
    id: 'zentix',
    label: 'Open Zentix Audio Configurator case study',
    alt: 'Zentix modular synthesizer web configurator',
    image: ASSETS.zentix,
    colSpan: 'col-span-1 md:col-span-5',
  },
  {
    id: 'aura',
    label: 'Open Aura Spatial Audio case study',
    alt: 'Aura spatial audio mobile equalizer UI',
    image: ASSETS.aura,
    colSpan: 'col-span-2 md:col-span-4',
  },
  {
    id: 'forma',
    label: 'Open Forma Design System case study',
    alt: 'Forma editorial design system interface',
    image: ASSETS.forma,
    colSpan: 'col-span-1 md:col-span-4',
  },
  {
    id: 'kinetik',
    label: 'Open Kinetik Treasury Workspace case study',
    alt: 'Kinetik financial analytics workspace',
    image: ASSETS.kinetik,
    colSpan: 'col-span-1 md:col-span-5',
  },
  {
    id: 'monolith',
    label: 'Open Monolith Living Atelier case study',
    alt: 'Monolith furniture editorial storefront',
    image: ASSETS.monolith,
    colSpan: 'col-span-2 md:col-span-3',
  },
];

export function HomePage({ onNavigate, onOpenProject, onOpenExperience }: HomePageProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const bentoViewportRef = useRef<HTMLDivElement | null>(null);
  const bentoClusterRef = useRef<HTMLDivElement | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Infinite vertical auto-scrolling Bento Gallery + drag loop
  useEffect(() => {
    const viewport = bentoViewportRef.current;
    const template = bentoClusterRef.current;
    if (!viewport || !template) return;

    const getClusterSpan = () => {
      const gap = 8;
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
      if (span > 0 && (viewport.scrollTop < span * 0.5 || viewport.scrollTop > span * 2.5)) {
        virtualScrollY = span;
        viewport.scrollTop = virtualScrollY;
      }
    };
    window.addEventListener('resize', onResize);

    let isHovered = false;
    let isDragging = false;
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
      startY = e.clientY;
      startScrollTop = viewport.scrollTop;
      dragDistance = 0;
      viewport.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dy = e.clientY - startY;
      dragDistance = Math.max(dragDistance, Math.abs(dy));
      viewport.scrollTop = startScrollTop - dy;
      virtualScrollY = viewport.scrollTop;
    };
    const endDrag = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      virtualScrollY = viewport.scrollTop;
      if (viewport.hasPointerCapture(e.pointerId)) {
        viewport.releasePointerCapture(e.pointerId);
      }
    };
    const onClickCapture = (e: MouseEvent) => {
      if (dragDistance > 6) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    viewport.addEventListener('mouseenter', onMouseEnter);
    viewport.addEventListener('mouseleave', onMouseLeave);
    viewport.addEventListener('scroll', onScroll, { passive: true });
    viewport.addEventListener('pointerdown', onPointerDown);
    viewport.addEventListener('pointermove', onPointerMove);
    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);
    viewport.addEventListener('click', onClickCapture, true);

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
      window.removeEventListener('resize', onResize);
      viewport.removeEventListener('mouseenter', onMouseEnter);
      viewport.removeEventListener('mouseleave', onMouseLeave);
      viewport.removeEventListener('scroll', onScroll);
      viewport.removeEventListener('pointerdown', onPointerDown);
      viewport.removeEventListener('pointermove', onPointerMove);
      viewport.removeEventListener('pointerup', endDrag);
      viewport.removeEventListener('pointercancel', endDrag);
      viewport.removeEventListener('click', onClickCapture, true);
    };
  }, []);

  // GSAP Kinetic Motion + ScrollTrigger Pinned Panels
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      // 1. About Me Kinetic Masked Headline & Bio Reveal
      gsap.from('.kinetic-about-line', {
        yPercent: 110,
        skewY: 3,
        opacity: 0,
        duration: 0.75,
        stagger: 0.12,
        ease: 'power3.out',
        immediateRender: false,
        scrollTrigger: {
          trigger: '#about',
          start: 'top 90%',
          once: true,
        },
      });

      // 1b. About Background Overlay Words
      const aboutBgWords = gsap.utils.toArray<HTMLElement>('.about-bg-word');
      if (aboutBgWords.length) {
        const bgWordTl = gsap.timeline({ repeat: -1, repeatDelay: 0.8 });
        bgWordTl
          .fromTo(
            aboutBgWords,
            { yPercent: 115, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.45, stagger: 0.35, ease: 'power3.out' }
          )
          .to(aboutBgWords, {
            yPercent: -115,
            opacity: 0,
            duration: 0.35,
            stagger: 0.12,
            delay: 1.6,
            ease: 'power2.in',
          });
      }

      // 1c. Tech Stack Background Overlay Words
      const techBgWords = gsap.utils.toArray<HTMLElement>('.tech-bg-word');
      if (techBgWords.length) {
        const techBgTl = gsap.timeline({ repeat: -1, repeatDelay: 0.8 });
        techBgTl
          .fromTo(
            techBgWords,
            { yPercent: 115, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.45, stagger: 0.35, ease: 'power3.out' }
          )
          .to(techBgWords, {
            yPercent: -115,
            opacity: 0,
            duration: 0.35,
            stagger: 0.12,
            delay: 1.6,
            ease: 'power2.in',
          });
      }

      // 1d. Hero Background Wordmark ('BOBBY SYAKIR')
      const heroBgWords = gsap.utils.toArray<HTMLElement>('.hero-bg-word');
      if (heroBgWords.length) {
        const heroBgTl = gsap.timeline({ repeat: -1, repeatDelay: 1.0 });
        heroBgTl
          .fromTo(
            heroBgWords,
            { yPercent: 115, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.5, stagger: 0.35, ease: 'power3.out' }
          )
          .to(heroBgWords, {
            yPercent: -115,
            opacity: 0,
            duration: 0.35,
            stagger: 0.14,
            delay: 2.0,
            ease: 'power2.in',
          });
      }

      gsap.from('.about-fade-up', {
        y: 20,
        opacity: 0,
        duration: 0.65,
        ease: 'power2.out',
        immediateRender: false,
        scrollTrigger: {
          trigger: '#about',
          start: 'top 88%',
          once: true,
        },
      });

      // 4. Pinned Panels with Scroll
      const panels = gsap.utils.toArray<HTMLElement>('.section');
      if (panels.length >= 2) {
        panels.pop();
        panels.forEach((panel) => {
          const innerpanel = panel.querySelector<HTMLElement>('.section-inner');
          if (!innerpanel) return;

          const panelHeight = innerpanel.offsetHeight;
          const windowHeight = window.innerHeight;
          const difference = panelHeight - windowHeight;
          const fakeScrollRatio = difference > 0 ? difference / (difference + windowHeight) : 0;

          if (fakeScrollRatio > 0) {
            panel.style.marginBottom = `${panelHeight * fakeScrollRatio}px`;
          } else {
            panel.style.marginBottom = '0px';
          }

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: panel,
              start: () =>
                innerpanel.offsetHeight > window.innerHeight ? 'bottom bottom' : 'top top',
              end: () => (fakeScrollRatio ? `+=${innerpanel.offsetHeight}` : 'bottom top'),
              pinSpacing: false,
              pin: true,
              scrub: true,
              invalidateOnRefresh: true,
            },
          });

          if (fakeScrollRatio > 0) {
            tl.to(innerpanel, {
              yPercent: -100,
              y: window.innerHeight,
              duration: 1 / (1 - fakeScrollRatio) - 1,
              ease: 'none',
            });
          }

          tl.fromTo(
            panel,
            { scale: 1, opacity: 1 },
            { scale: 0.7, opacity: 0.5, duration: 0.9, ease: 'none' }
          ).to(panel, { opacity: 0, duration: 0.1, ease: 'none' });
        });
      }

      ScrollTrigger.refresh();
    }, rootRef);

    return () => {
      ctx.revert();
    };
  }, []);

  const handleCopyEmail = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText('hello@bobby.design').catch(() => {});
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  return (
    <div ref={rootRef}>
      {/* HERO SECTION */}
      <section
        id="hero"
        className="section relative z-10 border-b border-outline-variant bg-surface overflow-hidden"
      >
        <div className="section-inner max-w-7xl mx-auto px-gutter-md md:px-page-margin relative">
          {/* Subtle Vertical Hairlines (Desktop 3-Column) */}
          <div
            aria-hidden="true"
            className="hidden lg:grid grid-cols-3 absolute inset-x-page-margin inset-y-0 pointer-events-none"
          >
            <div className="border-l border-r border-outline-variant opacity-40 relative">
              <svg className="absolute -top-1.5 -left-1.5 w-3 h-3 text-outline" viewBox="0 0 12 12" fill="none">
                <path d="M6 1V11M1 6H11" stroke="currentColor" strokeWidth="1.2" />
              </svg>
              <svg className="absolute -top-1.5 -right-1.5 w-3 h-3 text-outline" viewBox="0 0 12 12" fill="none">
                <path d="M6 1V11M1 6H11" stroke="currentColor" strokeWidth="1.2" />
              </svg>
              <svg className="absolute -bottom-1.5 -left-1.5 w-3 h-3 text-outline" viewBox="0 0 12 12" fill="none">
                <path d="M6 1V11M1 6H11" stroke="currentColor" strokeWidth="1.2" />
              </svg>
              <svg className="absolute -bottom-1.5 -right-1.5 w-3 h-3 text-outline" viewBox="0 0 12 12" fill="none">
                <path d="M6 1V11M1 6H11" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            </div>
            <div className="border-r border-outline-variant opacity-40 relative">
              <svg className="absolute -top-1.5 -right-1.5 w-3 h-3 text-outline" viewBox="0 0 12 12" fill="none">
                <path d="M6 1V11M1 6H11" stroke="currentColor" strokeWidth="1.2" />
              </svg>
              <svg className="absolute -bottom-1.5 -right-1.5 w-3 h-3 text-outline" viewBox="0 0 12 12" fill="none">
                <path d="M6 1V11M1 6H11" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            </div>
            <div className="border-r border-outline-variant opacity-40 relative">
              <svg className="absolute -top-1.5 -right-1.5 w-3 h-3 text-outline" viewBox="0 0 12 12" fill="none">
                <path d="M6 1V11M1 6H11" stroke="currentColor" strokeWidth="1.2" />
              </svg>
              <svg className="absolute -bottom-1.5 -right-1.5 w-3 h-3 text-outline" viewBox="0 0 12 12" fill="none">
                <path d="M6 1V11M1 6H11" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            </div>
          </div>

          {/* Oversized Watermarked Name Across Upper Hero */}
          <div
            aria-hidden="true"
            className="hidden md:flex items-center justify-start absolute inset-x-0 top-8 pl-gutter-md md:pl-12 pointer-events-none select-none overflow-hidden opacity-75"
          >
            <div className="flex items-center gap-6">
              <span className="overflow-hidden inline-block">
                <svg
                  className="hero-bg-word h-36 lg:h-44 w-[480px] lg:w-[560px] text-surface-container-high block"
                  viewBox="0 0 560 176"
                  fill="currentColor"
                >
                  <text x="0" y="148" fontFamily="Alata, sans-serif" fontSize="148" letterSpacing="10">
                    BOBBY
                  </text>
                </svg>
              </span>
              <span className="overflow-hidden inline-block">
                <svg
                  className="hero-bg-word h-36 lg:h-44 w-[520px] lg:w-[620px] text-surface-container-high block"
                  viewBox="0 0 620 176"
                  fill="currentColor"
                >
                  <text x="0" y="148" fontFamily="Alata, sans-serif" fontSize="148" letterSpacing="10">
                    SYAKIR
                  </text>
                </svg>
              </span>
            </div>
          </div>

          {/* Main Hero Grid */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-end pt-gutter-xl">
            {/* Left Column */}
            <div className="relative z-20 lg:col-span-4 flex flex-col justify-between gap-gutter-xl lg:min-h-[580px] pb-gutter-xl">
              <div className="flex flex-col gap-gutter-md lg:pt-section">
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('contact')}
                    className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-secondary-container text-on-secondary-container hover:bg-surface-container-highest transition-colors duration-state-change cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-label-md text-primary" aria-hidden="true">
                      asterisk
                    </span>
                    <span className="text-label-md">Available Q1 2026</span>
                  </button>
                </div>
                <p className="font-body text-body-md text-on-surface-variant uppercase tracking-wide max-w-xs text-pretty">
                  I design user-centered digital experiences that are simple, smart and impactful.
                </p>
              </div>

              <div className="flex flex-col gap-gutter-xs lg:w-[140%]">
                <span className="text-label-md text-primary tabular-nums">©2026</span>
                <h1 className="font-display text-display-xl-mobile md:text-display-xl text-on-surface tracking-tight uppercase">
                  BOBBY SYAKIR
                </h1>
              </div>
            </div>

            {/* Center Column: Cutout Portrait */}
            <div className="lg:col-span-4 relative z-10 flex flex-col items-center lg:items-start justify-end lg:min-h-[600px] overflow-visible">
              <div className="relative z-10 w-full max-w-md mx-auto lg:max-w-none lg:mx-0 lg:w-[148%] lg:left-1/2 lg:-translate-x-1/2 flex justify-center">
                <SafeImage
                  src={ASSETS.bobbyCutout}
                  alt="Bobby Syakir — Product and UI/UX Designer"
                  style={{
                    WebkitMaskImage:
                      'linear-gradient(to bottom, rgba(0,0,0,1) 60%, rgba(0,0,0,0) 97%)',
                    maskImage:
                      'linear-gradient(to bottom, rgba(0,0,0,1) 60%, rgba(0,0,0,0) 97%)',
                  }}
                  className="w-full h-auto object-contain object-top scale-110 lg:scale-125 origin-top select-none"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-surface via-surface/75 to-transparent"
                />
              </div>
            </div>

            {/* Right Column: Floating ZENTIX Preview Card + Let's Talk Card */}
            <div className="relative z-20 lg:col-span-4 flex flex-col justify-between gap-gutter-xl lg:min-h-[580px] pb-gutter-xl">
              <div className="flex justify-end lg:pt-gutter-xl">
                <button
                  type="button"
                  onClick={() => onOpenProject('zentix')}
                  className="w-full max-w-xs rounded-sm bg-surface-container-high border border-outline-variant overflow-hidden flex flex-col hover:border-primary transition-colors duration-state-change cursor-pointer text-left"
                >
                  <div className="aspect-[4/3] w-full bg-surface-container-low overflow-hidden">
                    <SafeImage
                      src={ASSETS.zentix}
                      alt="Zentix modular hardware and web design preview"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-surface-enter"
                    />
                  </div>
                  <div className="w-full px-gutter-md py-gutter-sm flex items-center justify-between gap-2 bg-inverse-surface text-inverse-on-surface">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="material-symbols-outlined text-label-md text-primary-container"
                        aria-hidden="true"
                      >
                        asterisk
                      </span>
                      <span className="font-label text-label-md tracking-wide">ZENTIX</span>
                    </div>
                    <span className="text-label-sm opacity-80">/Web Design</span>
                  </div>
                </button>
              </div>

              <div className="flex justify-end">
                <a
                  href="#contact"
                  className="w-full max-w-xs rounded-sm bg-surface-container-lowest border border-outline-variant hover:border-primary p-gutter-md flex items-center justify-between gap-gutter-md transition-colors duration-state-change group"
                >
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <SafeImage
                      src={ASSETS.bobbyAvatar}
                      alt="Bobby Syakir avatar"
                      className="w-12 h-12 rounded-sm object-cover object-top shrink-0 border border-outline-variant"
                    />
                    <div className="flex flex-col min-w-0">
                      <span className="text-label-sm text-primary">Let&apos;s Talk</span>
                      <span className="font-title text-title-md text-on-surface">Bobby Syakir</span>
                      <span className="text-label-md text-on-surface-variant">UI/UX Designer</span>
                    </div>
                  </div>
                  <span
                    className="inline-flex items-center justify-center w-10 h-10 rounded-sm bg-inverse-surface text-inverse-on-surface group-hover:bg-primary-container group-hover:text-on-primary-container transition-colors duration-state-change shrink-0"
                    aria-hidden="true"
                  >
                    <span className="material-symbols-outlined text-title-md">north_east</span>
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT ME */}
      <section
        id="about"
        className="section relative z-20 bg-surface pt-gutter-xl pb-gutter-lg overflow-hidden"
      >
        <div className="section-inner">
          <div className="relative max-w-6xl w-full mx-auto px-gutter-md md:px-page-margin text-center flex flex-col items-center gap-gutter-lg py-gutter-xl">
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
                    <text x="0" y="28" fontFamily="Alata, sans-serif" fontSize="26" letterSpacing="3">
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
                    <text x="0" y="28" fontFamily="Alata, sans-serif" fontSize="26" letterSpacing="3">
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
                    <text x="0" y="28" fontFamily="Alata, sans-serif" fontSize="26" letterSpacing="3">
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
                    <text x="0" y="28" fontFamily="Alata, sans-serif" fontSize="26" letterSpacing="3">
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
                    <text x="0" y="28" fontFamily="Alata, sans-serif" fontSize="26" letterSpacing="3">
                      INFRASTRUCTURE.
                    </text>
                  </svg>
                </span>
              </div>
            </div>

            <div className="relative z-10 inline-flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" aria-hidden="true" />
              <span className="text-label-sm text-primary uppercase tracking-widest">
                About Me • 01
              </span>
            </div>

            <div className="relative z-10 max-w-5xl w-full flex flex-col gap-gutter-md text-center">
              <p className="kinetic-about-line font-body text-title-lg md:text-headline-md text-on-surface leading-relaxed text-pretty">
                I&apos;m Bobby Syakir — a Product Designer and Fullstack Engineer with over 7 years
                of hands-on experience shaping digital products from early-stage strategy and
                interactive prototypes to production-ready systems.
              </p>
              <p className="kinetic-about-line font-body text-body-lg text-on-surface-variant leading-relaxed text-pretty">
                Working at the intersection of editorial craft and modern web engineering, I partner
                with founders, hardware teams, and fintech innovators to turn complex workflows into
                calm, intuitive interfaces backed by scalable design tokens and resilient fullstack
                architecture.
              </p>
              <p className="kinetic-about-line font-body text-body-lg text-on-surface-variant/90 leading-relaxed text-pretty">
                Every pixel is intentional: whether refining micro-interactions in motion,
                structuring component kits, or shipping high-throughput APIs, my focus stays on
                clarity, speed, and measurable product impact.
              </p>
            </div>

            <div className="relative z-10 about-fade-up pt-gutter-sm">
              <button
                type="button"
                onClick={onOpenExperience}
                className="group relative inline-flex items-center gap-3 px-7 py-3.5 rounded-full bg-surface-container border border-primary/50 hover:border-primary text-on-surface hover:bg-primary-container hover:text-on-primary-container transition-all duration-state-change shadow-lg cursor-pointer"
              >
                <span
                  className="material-symbols-outlined text-title-md text-primary group-hover:text-on-primary-container transition-colors duration-state-change"
                  aria-hidden="true"
                >
                  route
                </span>
                <span className="text-label-lg font-medium tracking-wide">Experience Roadmap</span>
                <span
                  className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary-container/25 group-hover:bg-on-primary-container/15 text-primary group-hover:text-on-primary-container transition-colors duration-state-change"
                  aria-hidden="true"
                >
                  <span className="material-symbols-outlined text-label-md">north_east</span>
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SELECTED WORK / FULL-BLEED VERTICAL INFINITE BENTO GALLERY */}
      <section id="work" className="section relative z-30 bg-surface py-gutter-xl overflow-hidden">
        <div className="section-inner flex flex-col gap-gutter-lg">
          <div className="max-w-7xl w-full mx-auto px-gutter-md md:px-page-margin flex flex-col gap-gutter-sm">
            <span className="text-label-sm text-primary uppercase">Selected Work</span>
            <h2 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
              Featured Case Studies
            </h2>
          </div>

          <div className="relative w-full">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-20 md:h-24 bg-gradient-to-b from-surface via-surface/65 to-transparent z-10"
            />
            <div
              ref={bentoViewportRef}
              aria-label="Selected work visual bento gallery"
              className="w-full h-[460px] md:h-[600px] overflow-y-auto no-scrollbar cursor-grab active:cursor-grabbing select-none"
            >
              <div className="flex flex-col gap-2 w-full">
                {[0, 1, 2].map((clusterIdx) => (
                  <div
                    key={clusterIdx}
                    ref={clusterIdx === 1 ? bentoClusterRef : undefined}
                    aria-hidden={clusterIdx !== 1 ? 'true' : undefined}
                    className="grid grid-cols-2 md:grid-cols-12 gap-2 w-full shrink-0"
                  >
                    {BENTO_TILES.map((tile) => (
                      <button
                        key={`${clusterIdx}-${tile.id}`}
                        type="button"
                        tabIndex={clusterIdx === 1 ? 0 : -1}
                        onClick={() => onOpenProject(tile.id)}
                        aria-label={tile.label}
                        className={`bento-tile group ${tile.colSpan} h-[210px] md:h-[280px] rounded-DEFAULT bg-surface-container-low border border-outline-variant hover:border-primary overflow-hidden transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer`}
                      >
                        <SafeImage
                          src={tile.image}
                          alt={tile.alt}
                          draggable={false}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter pointer-events-none"
                        />
                      </button>
                    ))}
                  </div>
                ))}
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
        className="section relative z-40 bg-surface pt-section pb-section overflow-hidden"
      >
        <div className="section-inner flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-md">
            <div className="max-w-7xl w-full mx-auto px-gutter-md md:px-page-margin pt-gutter-lg flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-sm">
              <div className="flex flex-col gap-1">
                <span className="text-label-sm text-primary uppercase">Tech Stack</span>
                <h3 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                  Modern Fullstack Ecosystem
                </h3>
              </div>
              <span className="text-label-sm text-on-surface-variant uppercase">
                Hover Orb to Cycle Stack
              </span>
            </div>

            <div className="w-full relative overflow-hidden bg-gradient-to-b from-surface via-surface-dim to-surface py-gutter-xl flex flex-col items-center justify-center">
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
                      <text x="0" y="28" fontFamily="Alata, sans-serif" fontSize="26" letterSpacing="3">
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
                      <text x="0" y="28" fontFamily="Alata, sans-serif" fontSize="26" letterSpacing="3">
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
                      <text x="0" y="28" fontFamily="Alata, sans-serif" fontSize="26" letterSpacing="3">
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
                      <text x="0" y="28" fontFamily="Alata, sans-serif" fontSize="26" letterSpacing="3">
                        NODE.JS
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
      <section id="contact" className="section relative z-50 bg-surface py-section">
        <div className="section-inner max-w-7xl mx-auto px-gutter-md md:px-page-margin">
          <div className="rounded-lg bg-surface-container border border-outline-variant p-gutter-xl md:p-section flex flex-col md:flex-row md:items-center justify-between gap-gutter-xl">
            <div className="flex flex-col gap-gutter-md max-w-xl">
              <span className="text-label-sm text-primary uppercase">Start a Conversation</span>
              <h2 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
                Let&apos;s build your next digital product.
              </h2>
              <p className="text-body-lg text-on-surface-variant text-pretty">
                Currently booking select web and product design partnerships for Q1–Q2 2026.
              </p>
            </div>

            <div className="flex flex-col items-start md:items-end gap-gutter-md shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-primary-container text-on-primary-container font-label font-medium hover:bg-primary hover:text-on-primary transition-colors duration-state-change cursor-pointer"
              >
                <span className="text-label-lg">Start a Project</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  north_east
                </span>
              </button>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-2 text-label-md text-on-surface-variant hover:text-primary transition-colors duration-state-change cursor-pointer"
              >
                <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                  content_copy
                </span>
                <span>{copiedEmail ? 'Copied hello@bobby.design' : 'hello@bobby.design'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
