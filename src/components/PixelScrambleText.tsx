import { useCallback, useEffect, useRef, useState } from 'react';

const PIXEL_GLYPHS = '░▒▓█▪▫■□#%&+*';

type HeadingTag = 'h1' | 'h2' | 'h3' | 'span' | 'div';

interface PixelScrambleTextProps {
  text: string;
  as?: HeadingTag;
  id?: string;
  className?: string;
  scrollDurationMs?: number;
  hoverDurationMs?: number;
  swapIntervalMs?: number;
}

function randomGlyph(): string {
  return PIXEL_GLYPHS[Math.floor(Math.random() * PIXEL_GLYPHS.length)];
}

export function PixelScrambleText({
  text,
  as: Tag = 'h2',
  id,
  className = '',
  scrollDurationMs = 1050,
  hoverDurationMs = 780,
  swapIntervalMs = 48,
}: PixelScrambleTextProps) {
  const elRef = useRef<HTMLElement | null>(null);
  const [displayText, setDisplayText] = useState(text);

  const rafRef = useRef(0);
  const hasRevealedRef = useRef(false);
  const prevTextRef = useRef(text);

  const prefersReducedMotion = useCallback(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const stopAnimation = useCallback(() => {
    if (rafRef.current !== 0) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  const startScramble = useCallback(
    (durationMs: number) => {
      stopAnimation();
      if (prefersReducedMotion() || text.length === 0) {
        setDisplayText(text);
        return;
      }

      const chars = Array.from(text);
      const len = chars.length;
      const glyphBuffer = chars.map((ch) => (/\s/.test(ch) ? ch : randomGlyph()));
      const startTime = performance.now();
      let lastSwapTime = -Infinity;

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / durationMs);
        const resolvedCount = Math.floor(progress * len);

        if (progress >= 1) {
          setDisplayText(text);
          rafRef.current = 0;
          return;
        }

        if (now - lastSwapTime >= swapIntervalMs) {
          lastSwapTime = now;
          let out = '';
          for (let i = 0; i < len; i++) {
            const ch = chars[i];
            if (i < resolvedCount || /\s/.test(ch)) {
              out += ch;
            } else {
              const g = randomGlyph();
              glyphBuffer[i] = g;
              out += g;
            }
          }
          setDisplayText(out);
        }

        rafRef.current = window.requestAnimationFrame(tick);
      };

      // Render initial scrambled frame immediately
      let initial = '';
      for (let i = 0; i < len; i++) {
        initial += /\s/.test(chars[i]) ? chars[i] : glyphBuffer[i];
      }
      setDisplayText(initial);
      lastSwapTime = startTime;
      rafRef.current = window.requestAnimationFrame(tick);
    },
    [prefersReducedMotion, stopAnimation, swapIntervalMs, text]
  );

  // Trigger on first scroll into viewport via IntersectionObserver
  useEffect(() => {
    const el = elRef.current;
    if (!el) return;

    if (prefersReducedMotion()) {
      setDisplayText(text);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !hasRevealedRef.current) {
            hasRevealedRef.current = true;
            startScramble(scrollDurationMs);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      stopAnimation();
    };
  }, [prefersReducedMotion, scrollDurationMs, startScramble, stopAnimation, text]);

  // Re-decode cleanly if text prop changes (e.g. modal Prev/Next)
  useEffect(() => {
    if (prevTextRef.current !== text) {
      prevTextRef.current = text;
      if (hasRevealedRef.current) {
        startScramble(hoverDurationMs);
      } else {
        setDisplayText(text);
      }
    }
  }, [hoverDurationMs, startScramble, text]);

  const handleMouseEnter = () => {
    startScramble(hoverDurationMs);
  };

  return (
    <Tag
      ref={(node: HTMLElement | null) => {
        elRef.current = node;
      }}
      id={id}
      aria-label={text}
      onMouseEnter={handleMouseEnter}
      className={className}
    >
      <span aria-hidden="true">{displayText}</span>
    </Tag>
  );
}
