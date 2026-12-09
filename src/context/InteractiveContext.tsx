import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from 'react';
import type { PageRoute } from '../data/portfolio';
import { soundEngine } from '../utils/soundEngine';

export type MascotMood =
  | 'curious'
  | 'focused'
  | 'happy'
  | 'playful'
  | 'wink'
  | 'shy'
  | 'angry';

export const MOOD_LABELS: Record<MascotMood, string> = {
  curious: 'CURIOUS',
  focused: 'FOCUSED',
  happy: 'HAPPY',
  playful: 'PLAYFUL',
  wink: 'WINK',
  shy: 'SHY',
  angry: 'ANGRY',
};

export const MOOD_BUBBLES: Record<MascotMood, string> = {
  curious: 'Curious • Looking around',
  focused: 'Focused • Reading bio...',
  happy: 'Happy • Exploring work!',
  playful: 'Playful • Stack mode!',
  wink: 'Wink • Say hello ;)',
  shy: 'Shy • Ehehe~',
  angry: 'Hey! Stop poking me!',
};

export interface PixelBurstEvent {
  id: number;
  x: number;
  y: number;
}

type BurstListener = (burst: PixelBurstEvent) => void;

interface InteractiveContextValue {
  activePage: PageRoute;
  isModalOpen: boolean;
  scrolledPastHero: boolean;
  roamTargetRef: MutableRefObject<number>;
  mochiSlotRef: MutableRefObject<HTMLElement | null>;
  footerInView: boolean;
  setFooterInView: (inView: boolean) => void;
  mood: MascotMood;
  moodLabel: string;
  bubbleText: string;
  bubbleVisible: boolean;
  pulseCount: number;
  setMascotHovered: (hovered: boolean) => void;
  handleMascotClick: () => void;
  triggerMascotWink: (customMessage?: string) => void;
  blueprintOpen: boolean;
  toggleBlueprint: () => void;
  triggerPixelBurst: (x: number, y: number) => void;
  subscribePixelBurst: (listener: BurstListener) => () => void;
}

const InteractiveContext = createContext<InteractiveContextValue | null>(null);

interface InteractiveProviderProps {
  activePage: PageRoute;
  isModalOpen: boolean;
  children: ReactNode;
}

export function InteractiveProvider({
  activePage,
  isModalOpen,
  children,
}: InteractiveProviderProps) {
  const [scrolledPastHero, setScrolledPastHero] = useState(
    () => activePage !== 'home'
  );
  const [footerInView, setFooterInView] = useState(false);
  const [sectionMood, setSectionMood] = useState<Exclude<MascotMood, 'angry'>>(
    () => {
      if (activePage === 'about') return 'focused';
      if (activePage === 'work') return 'happy';
      if (activePage === 'tech-stack') return 'playful';
      if (activePage === 'contact') return 'wink';
      return 'curious';
    }
  );
  const [hoverCardActive, setHoverCardActive] = useState(false);
  const [manualMood, setManualMood] = useState<MascotMood | null>(null);
  const [winkOverride, setWinkOverride] = useState<{
    active: boolean;
    message?: string;
  }>({ active: false });
  const [mascotHovered, setMascotHovered] = useState(false);
  const [bubbleMessage, setBubbleMessage] = useState<string | null>(null);
  const [changeBubbleVisible, setChangeBubbleVisible] = useState(false);
  const [pulseCount, setPulseCount] = useState(0);
  const [blueprintOpen, setBlueprintOpen] = useState(false);

  const clickStreakRef = useRef(0);
  const lastClickTimeRef = useRef(0);
  const clickScrollYRef = useRef(0);
  const bubbleTimerRef = useRef<number | null>(null);
  const winkTimerRef = useRef<number | null>(null);
  const burstIdRef = useRef(0);
  const burstListenersRef = useRef(new Set<BurstListener>());
  const prevMoodRef = useRef<MascotMood>('curious');
  const roamTargetRef = useRef(activePage === 'home' ? 0 : 1);
  const mochiSlotRef = useRef<HTMLElement | null>(null);

  const showTimedBubble = useCallback((durationMs = 2300) => {
    setChangeBubbleVisible(true);
    if (bubbleTimerRef.current !== null) {
      window.clearTimeout(bubbleTimerRef.current);
    }
    bubbleTimerRef.current = window.setTimeout(() => {
      setChangeBubbleVisible(false);
      bubbleTimerRef.current = null;
    }, durationMs);
  }, []);

  // Reset manual override when page changes
  useEffect(() => {
    setManualMood(null);
    setBubbleMessage(null);
    clickStreakRef.current = 0;
    setHoverCardActive(false);

    if (activePage !== 'home') {
      roamTargetRef.current = 1;
      setScrolledPastHero(true);
      if (activePage === 'about') setSectionMood('focused');
      else if (activePage === 'work') setSectionMood('happy');
      else if (activePage === 'tech-stack') setSectionMood('playful');
      else if (activePage === 'contact') setSectionMood('wink');
      else setSectionMood('curious');
    } else {
      roamTargetRef.current = window.scrollY > 18 ? 1 : 0;
    }
  }, [activePage]);

  // Track HomePage scroll position for Hero docking/undocking + section mood + scroll reset
  useEffect(() => {
    let rafId = 0;

    const evaluateScroll = () => {
      rafId = 0;

      // Reset manual/angry mood immediately once user meaningfully scrolls after clicking Mochi
      if (
        manualMood !== null &&
        Math.abs(window.scrollY - clickScrollYRef.current) > 10
      ) {
        setManualMood(null);
        setBubbleMessage(null);
        clickStreakRef.current = 0;
      }

      if (activePage !== 'home') {
        roamTargetRef.current = 1;
        setScrolledPastHero(true);
        return;
      }

      const vh = window.innerHeight || 800;
      const aboutEl = document.getElementById('about');
      const workEl = document.getElementById('work');
      const techEl = document.getElementById('tech-stack');
      const contactEl = document.getElementById('contact');

      const aboutTop = aboutEl ? aboutEl.getBoundingClientRect().top : Infinity;
      const workTop = workEl ? workEl.getBoundingClientRect().top : Infinity;
      const techTop = techEl ? techEl.getBoundingClientRect().top : Infinity;
      const contactTop = contactEl
        ? contactEl.getBoundingClientRect().top
        : Infinity;

      const isMobile = window.matchMedia('(max-width: 767px)').matches;
      let roamProgress = 0;

      if (isMobile) {
        // On mobile (no GSAP ScrollTrigger Hero pin), keep Mochi inside its Hero card
        // until the card has scrolled off the top of the visible screen (below Navbar).
        const slotEl = mochiSlotRef.current;
        const cardEl = slotEl?.closest('[data-mochi-card]') ?? slotEl;
        const headerEl = document.querySelector('header');
        const headerHeight = headerEl ? headerEl.offsetHeight : 64;

        if (cardEl) {
          const cardRect = cardEl.getBoundingClientRect();
          roamProgress = cardRect.bottom <= headerHeight ? 1 : 0;
        } else {
          roamProgress = aboutTop <= vh * 0.65 ? 1 : 0;
        }
      } else {
        const startScroll = 16;
        const endScroll = Math.max(180, Math.min(260, vh * 0.34));
        const scrollProgress = Math.max(
          0,
          Math.min(1, (window.scrollY - startScroll) / (endScroll - startScroll))
        );
        const aboutProgress =
          aboutTop === Infinity
            ? 0
            : Math.max(0, Math.min(1, (vh * 0.96 - aboutTop) / (vh * 0.28)));
        roamProgress = Math.max(scrollProgress, aboutProgress);
      }

      roamTargetRef.current = roamProgress;

      const pastHero = isMobile
        ? roamProgress >= 0.5
        : roamProgress >= 0.25 || aboutTop <= vh * 0.72;
      setScrolledPastHero(pastHero);

      if (contactTop <= vh * 0.65) {
        setSectionMood('wink');
      } else if (techTop <= vh * 0.58) {
        setSectionMood('playful');
      } else if (workTop <= vh * 0.58) {
        setSectionMood('happy');
      } else if (aboutTop <= vh * 0.68 || pastHero) {
        setSectionMood('focused');
      } else {
        setSectionMood('curious');
      }
    };

    const scheduleEval = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(evaluateScroll);
    };

    evaluateScroll();
    window.addEventListener('scroll', scheduleEval, { passive: true });
    window.addEventListener('resize', scheduleEval, { passive: true });

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleEval);
      window.removeEventListener('resize', scheduleEval);
    };
  }, [activePage, manualMood]);

  // Detect hovering over Selected Work / project cards to make Mochi HAPPY
  useEffect(() => {
    const CARD_SEL =
      '.bento-tile, .grid-tile, [data-pixel-card]:not([data-mochi-card])';

    const onPointerOver = (e: PointerEvent) => {
      const target = e.target;
      if (!(target instanceof Element)) return;
      const card = target.closest(CARD_SEL);
      setHoverCardActive(Boolean(card));
    };

    const onPointerOut = (e: PointerEvent) => {
      const related = e.relatedTarget;
      if (!(related instanceof Element)) {
        setHoverCardActive(false);
        return;
      }
      setHoverCardActive(Boolean(related.closest(CARD_SEL)));
    };

    document.addEventListener('pointerover', onPointerOver, { passive: true });
    document.addEventListener('pointerout', onPointerOut, { passive: true });
    return () => {
      document.removeEventListener('pointerover', onPointerOver);
      document.removeEventListener('pointerout', onPointerOut);
    };
  }, []);

  // Compute effective mood
  const mood: MascotMood = useMemo(() => {
    if (winkOverride.active) return 'wink';
    if (manualMood !== null) return manualMood;
    if (hoverCardActive) return 'happy';
    return sectionMood;
  }, [winkOverride.active, manualMood, hoverCardActive, sectionMood]);

  // Pop speech bubble whenever effective mood changes
  useEffect(() => {
    if (prevMoodRef.current !== mood) {
      prevMoodRef.current = mood;
      showTimedBubble(mood === 'angry' ? 4000 : 2200);
    }
  }, [mood, showTimedBubble]);

  const handleMascotClick = useCallback(() => {
    const now = performance.now();
    if (now - lastClickTimeRef.current > 5000) {
      clickStreakRef.current = 0;
    }

    const nextStreak = clickStreakRef.current + 1;
    clickStreakRef.current = nextStreak;
    lastClickTimeRef.current = now;
    clickScrollYRef.current = window.scrollY;
    setWinkOverride({ active: false });
    setPulseCount((c) => c + 1);

    if (nextStreak === 1) {
      setManualMood('shy');
      setBubbleMessage('Shy • Ehehe~');
      showTimedBubble(2400);
      soundEngine.playMoodPop();
    } else if (nextStreak === 2) {
      setManualMood('happy');
      setBubbleMessage('Happy • Yay! Feeling great!');
      showTimedBubble(2400);
      soundEngine.playMoodPop();
    } else {
      setManualMood('angry');
      setBubbleMessage(
        nextStreak === 3 ? 'Hey! Stop poking me!' : 'Seriously, stop clicking!'
      );
      showTimedBubble(4500);
      soundEngine.playGrumpyBuzz();
    }
  }, [showTimedBubble]);

  const triggerMascotWink = useCallback(
    (customMessage = 'Wink • Email copied!') => {
      setWinkOverride({ active: true, message: customMessage });
      setPulseCount((c) => c + 1);
      showTimedBubble(2400);

      if (winkTimerRef.current !== null) {
        window.clearTimeout(winkTimerRef.current);
      }
      winkTimerRef.current = window.setTimeout(() => {
        setWinkOverride({ active: false });
        winkTimerRef.current = null;
      }, 2400);
    },
    [showTimedBubble]
  );

  const toggleBlueprint = useCallback(() => {
    setBlueprintOpen((prev) => {
      const next = !prev;
      soundEngine.playSonarTone(next);
      return next;
    });
  }, []);

  // Capture 'G' shortcut at document level when not typing in an input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key !== 'g' && e.key !== 'G') return;

      const target = e.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          target.isContentEditable
        ) {
          return;
        }
      }

      e.preventDefault();
      toggleBlueprint();
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [toggleBlueprint]);

  // Global tactile micro-click for standard navigation & buttons
  useEffect(() => {
    const onDocumentClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (!target) return;
      const interactive = target.closest('button, a, [role="button"]');
      if (!interactive) return;
      if (
        interactive.closest('[data-sound="custom"], [data-sound="none"]')
      ) {
        return;
      }
      soundEngine.playMicroClick();
    };

    document.addEventListener('click', onDocumentClick);
    return () => document.removeEventListener('click', onDocumentClick);
  }, []);

  const triggerPixelBurst = useCallback((x: number, y: number) => {
    burstIdRef.current += 1;
    const payload: PixelBurstEvent = { id: burstIdRef.current, x, y };
    burstListenersRef.current.forEach((cb) => cb(payload));
  }, []);

  const subscribePixelBurst = useCallback((listener: BurstListener) => {
    burstListenersRef.current.add(listener);
    return () => {
      burstListenersRef.current.delete(listener);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (bubbleTimerRef.current !== null) {
        window.clearTimeout(bubbleTimerRef.current);
      }
      if (winkTimerRef.current !== null) {
        window.clearTimeout(winkTimerRef.current);
      }
    };
  }, []);

  const bubbleText = useMemo(() => {
    if (winkOverride.active && winkOverride.message) {
      return winkOverride.message;
    }
    if (manualMood !== null && bubbleMessage) {
      return bubbleMessage;
    }
    return MOOD_BUBBLES[mood];
  }, [winkOverride, manualMood, bubbleMessage, mood]);

  const bubbleVisible =
    !isModalOpen &&
    (mood === 'angry' || mascotHovered || changeBubbleVisible);

  const value = useMemo<InteractiveContextValue>(
    () => ({
      activePage,
      isModalOpen,
      scrolledPastHero,
      roamTargetRef,
      mochiSlotRef,
      footerInView,
      setFooterInView,
      mood,
      moodLabel: MOOD_LABELS[mood],
      bubbleText,
      bubbleVisible,
      pulseCount,
      setMascotHovered,
      handleMascotClick,
      triggerMascotWink,
      blueprintOpen,
      toggleBlueprint,
      triggerPixelBurst,
      subscribePixelBurst,
    }),
    [
      activePage,
      isModalOpen,
      scrolledPastHero,
      footerInView,
      mood,
      bubbleText,
      bubbleVisible,
      pulseCount,
      handleMascotClick,
      triggerMascotWink,
      blueprintOpen,
      toggleBlueprint,
      triggerPixelBurst,
      subscribePixelBurst,
    ]
  );

  return (
    <InteractiveContext.Provider value={value}>
      {children}
    </InteractiveContext.Provider>
  );
}

export function useInteractive() {
  const ctx = useContext(InteractiveContext);
  if (!ctx) {
    throw new Error('useInteractive must be used within InteractiveProvider');
  }
  return ctx;
}
