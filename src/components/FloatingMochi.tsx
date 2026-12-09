import { useEffect, useRef, useState } from 'react';
import { useInteractive } from '../context/InteractiveContext';
import { Mochi3D } from './Mochi3D';

export function MochiSpeechBubble({ className = '' }: { className?: string }) {
  const { mood, bubbleText, bubbleVisible } = useInteractive();
  const isAngry = mood === 'angry';

  return (
    <div
      aria-live="polite"
      className={`pointer-events-none select-none z-20 transition-all duration-200 origin-bottom-right ${
        bubbleVisible
          ? 'opacity-100 translate-y-0 scale-100'
          : 'opacity-0 translate-y-1.5 scale-95'
      } ${className}`}
    >
      <div
        className={`relative px-2.5 py-1 rounded-sm border font-mono text-[11px] leading-tight whitespace-nowrap shadow-lg backdrop-blur-sm ${
          isAngry
            ? 'bg-[#2B1211]/95 border-error/80 text-error'
            : 'bg-surface-container-lowest/95 border-primary/55 text-primary'
        }`}
      >
        <span className="inline-flex items-center gap-1.5">
          <span
            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
              isAngry ? 'bg-error animate-ping' : 'bg-primary-container'
            }`}
          />
          <span>{bubbleText}</span>
        </span>
        <span
          aria-hidden="true"
          className={`absolute -bottom-1 right-4 w-2 h-2 rotate-45 border-r border-b ${
            isAngry
              ? 'bg-[#2B1211] border-error/80'
              : 'bg-surface-container-lowest border-primary/55'
          }`}
        />
      </div>
    </div>
  );
}

const BASE_MOCHI_SIZE = 216;

function getCornerMetrics(vw: number) {
  if (vw < 640) return { size: 96, bottom: 16, right: 16 };
  if (vw < 768) return { size: 112, bottom: 24, right: 24 };
  if (vw < 1024) return { size: 128, bottom: 28, right: 32 };
  return { size: 144, bottom: 28, right: 32 };
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function FloatingMochi() {
  const {
    activePage,
    roamTargetRef,
    mochiSlotRef,
    footerInView,
    isModalOpen,
  } = useInteractive();

  const mochiWrapRef = useRef<HTMLDivElement | null>(null);
  const bubbleWrapRef = useRef<HTMLDivElement | null>(null);
  const camZRef = useRef(activePage === 'home' ? 6.15 : 5.15);
  const flightTiltRef = useRef(0);
  const visualProgressRef = useRef(activePage === 'home' ? roamTargetRef.current : 1);
  const prevPageRef = useRef(activePage);
  const footerInViewRef = useRef(footerInView);
  const activePageRef = useRef(activePage);
  const isModalOpenRef = useRef(isModalOpen);

  const [paused, setPaused] = useState(false);
  const pausedStateRef = useRef(false);

  footerInViewRef.current = footerInView;
  activePageRef.current = activePage;
  isModalOpenRef.current = isModalOpen;

  useEffect(() => {
    if (prevPageRef.current !== activePage) {
      prevPageRef.current = activePage;
      visualProgressRef.current =
        activePage === 'home' ? roamTargetRef.current : 1;
      flightTiltRef.current = 0;
    }
  }, [activePage, roamTargetRef]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastTime = performance.now();

    const updateFrame = (now: number) => {
      rafId = window.requestAnimationFrame(updateFrame);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const wrap = mochiWrapRef.current;
      if (!wrap) return;

      const page = activePageRef.current;
      const target = page === 'home' ? roamTargetRef.current : 1;
      const cur = visualProgressRef.current;

      let p: number;
      if (prefersReduced) {
        p = target;
        flightTiltRef.current = 0;
      } else {
        const lerpRate = 1 - Math.exp(-dt * 11.5);
        p = cur + (target - cur) * lerpRate;
        if (Math.abs(target - p) < 0.001) {
          p = target;
        }
        const vel = (p - cur) / dt;
        const targetTilt = Math.max(-1, Math.min(1, vel * 0.24));
        flightTiltRef.current +=
          (targetTilt - flightTiltRef.current) * Math.min(1, dt * 14);
      }
      visualProgressRef.current = p;

      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 800;
      const corner = getCornerMetrics(vw);
      const cornerCenterX = vw - corner.right - corner.size * 0.5;
      const cornerCenterY = vh - corner.bottom - corner.size * 0.5;
      const cornerScale = corner.size / BASE_MOCHI_SIZE;

      const slotEl = page === 'home' ? mochiSlotRef.current : null;
      const slotRect = slotEl ? slotEl.getBoundingClientRect() : null;
      const hasValidSlot =
        slotRect !== null && slotRect.width > 10 && slotRect.height > 10;

      const slotCenterX = hasValidSlot
        ? slotRect.left + slotRect.width * 0.5
        : cornerCenterX;
      const slotCenterY = hasValidSlot
        ? slotRect.top + slotRect.height * 0.5
        : cornerCenterY;
      const slotScale = hasValidSlot
        ? Math.min(slotRect.width, slotRect.height) / BASE_MOCHI_SIZE
        : cornerScale;

      const effectiveP = hasValidSlot ? p : 1;
      const eased = easeInOutCubic(effectiveP);
      const arc = prefersReduced ? 0 : Math.sin(effectiveP * Math.PI);

      // Hop gently out-left and upward from the card before swooping to bottom-right
      // (skip upward arc if the card has already scrolled off the top edge on mobile)
      const isOffTop = slotCenterY < 90;
      const arcOffsetX = -arc * Math.min(44, vw * 0.035);
      const arcOffsetY =
        prefersReduced || isOffTop ? 0 : -arc * Math.min(72, vh * 0.095);
      const arcScaleBoost = 1 + arc * 0.16;

      const cx = slotCenterX + (cornerCenterX - slotCenterX) * eased + arcOffsetX;
      const cy = slotCenterY + (cornerCenterY - slotCenterY) * eased + arcOffsetY;
      const scale =
        (slotScale + (cornerScale - slotScale) * eased) * arcScaleBoost;

      // Sync WebGL camera distance smoothly between docked card and floating corner
      camZRef.current = 6.15 + (5.15 - 6.15) * eased;

      // Sync opacity during initial Hero card entrance when docked
      let entranceOpacity = 1;
      if (hasValidSlot && effectiveP < 0.08 && slotEl) {
        const enterWrap = slotEl.closest('.hero-enter-card') as HTMLElement | null;
        if (enterWrap) {
          const parsed = parseFloat(window.getComputedStyle(enterWrap).opacity);
          if (!Number.isNaN(parsed)) {
            entranceOpacity = parsed;
          }
        }
      }

      const hideForFooter =
        footerInViewRef.current && (page !== 'home' || effectiveP > 0.45);
      const finalScale = hideForFooter ? scale * 0.8 : scale;
      const finalOpacity = hideForFooter ? 0 : entranceOpacity;

      if (hideForFooter !== pausedStateRef.current) {
        pausedStateRef.current = hideForFooter;
        setPaused(hideForFooter);
      }

      const topLeftX = cx - BASE_MOCHI_SIZE * 0.5;
      const topLeftY = cy - BASE_MOCHI_SIZE * 0.5;

      wrap.style.transform = `translate3d(${topLeftX.toFixed(2)}px, ${topLeftY.toFixed(2)}px, 0) scale(${finalScale.toFixed(4)})`;
      wrap.style.opacity = finalOpacity.toFixed(3);
      wrap.style.zIndex = effectiveP < 0.12 ? '49' : '52';
      wrap.style.pointerEvents =
        hideForFooter || isModalOpenRef.current || finalOpacity < 0.05
          ? 'none'
          : 'auto';

      const shadowAlpha = (0.18 + eased * 0.52).toFixed(2);
      wrap.style.filter = `drop-shadow(0 14px 24px rgba(0, 0, 0, ${shadowAlpha}))`;

      const bubbleWrap = bubbleWrapRef.current;
      if (bubbleWrap) {
        const visualHalf = (BASE_MOCHI_SIZE * finalScale) * 0.5;
        const bubbleRightX = Math.min(vw - 12, cx + visualHalf);
        const rawBubbleTopY = cy - visualHalf - 8;
        const bubbleBottomY =
          effectiveP >= 0.12 ? Math.max(44, rawBubbleTopY) : rawBubbleTopY;
        bubbleWrap.style.transform = `translate3d(${bubbleRightX.toFixed(2)}px, ${bubbleBottomY.toFixed(2)}px, 0) translate(-100%, -100%)`;
        bubbleWrap.style.opacity = finalOpacity.toFixed(3);
        bubbleWrap.style.zIndex = effectiveP < 0.12 ? '49' : '53';
      }
    };

    rafId = window.requestAnimationFrame(updateFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [mochiSlotRef, roamTargetRef]);

  return (
    <>
      <div
        ref={bubbleWrapRef}
        className="fixed top-0 left-0 pointer-events-none select-none"
        style={{ willChange: 'transform, opacity' }}
      >
        <MochiSpeechBubble />
      </div>

      <div
        ref={mochiWrapRef}
        className="fixed top-0 left-0 origin-center"
        style={{
          width: `${BASE_MOCHI_SIZE}px`,
          height: `${BASE_MOCHI_SIZE}px`,
          willChange: 'transform, opacity',
        }}
      >
        <Mochi3D
          transparentBg
          showCornerBadge={false}
          showBubble={false}
          paused={paused}
          camZRef={camZRef}
          flightTiltRef={flightTiltRef}
        />
      </div>
    </>
  );
}
