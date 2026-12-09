"use client";

import * as React from "react";
import { cn } from "../../lib/utils";

/* ── the corridor ────────────────────────────────────────────────
 * Two rails of cards ride from far behind the screen toward the
 * viewer. Perspective alone does the work that looks like two
 * animations: as a card's z grows it gets bigger *and* its screen x
 * sweeps outward from the vanishing point, because the projection
 * scales position and size by the same factor.
 *
 * Three things shape it, and each one fixes a specific artefact:
 *
 * 1. Depth is authored as *apparent size*, geometrically — each card
 *    is a constant ratio bigger than the one behind it, all the way
 *    out. Spacing a straight z-range evenly instead makes the near
 *    cards tear apart from each other as the projection blows up.
 * 2. The rails open hard in the first stretch and then hold
 *    (`fan` > 1). That opening cancels the — still slow — growth back
 *    there, so the ribbon leaves the centre as a flat band, bends
 *    once, and only then runs out on the diagonal. Parallel rails
 *    project to a straight cone with no bend at all.
 * 3. Neither end of the loop is ever on screen. A card dies with its
 *    inner edge past 50cqw, clear of the container's edge. And it is
 *    born *across* the axis — `railBirth` is negative, so the newest
 *    card starts on the far side and sweeps back through the centre.
 *    That plugs the throat: the axis stays covered at every instant,
 *    and a newborn lands behind cards that already cover it, so it
 *    needs no fade in. Birthing on its own side instead leaves a hole
 *    at dead centre that blinks open once every cycle.
 *
 * Every length is in `cqw` — a percentage of the container's width —
 * so the whole corridor keeps its proportions at any size. The
 * defaults were fitted numerically against a reference recording's
 * card-height and edge-position profile, not eyeballed.
 * ─────────────────────────────────────────────────────────────── */

/**
 * Geometry of the corridor. Every length is `cqw`, a percentage of the
 * container's width, so the shape is resolution-independent.
 *
 * These interact: the ribbon only stays solid while consecutive cards
 * overlap, which needs `exitHeight / birthHeight` spread over enough
 * `cards`. Raising `exitHeight`, dropping `cards`, or pulling `railExit`
 * in all push toward a visible tear near the frame edge.
 */
export type CorridorPath = {
  /** Strength of the projection. Lower is a wider-angle, more dramatic rush. @default 30 */
  perspective?: number;
  /** Card width in world units. @default 18 */
  cardWidth?: number;
  /** Card height in world units. @default 25 */
  cardHeight?: number;
  /** Corner radius applied to each card. @default 0.4 */
  cardRadius?: number;
  /** On-screen card height at the waist, where a card is born. @default 2.6 */
  birthHeight?: number;
  /** On-screen card height as a card leaves the frame. @default 46 */
  exitHeight?: number;
  /**
   * Lateral offset at birth. Negative starts the card across the axis so the
   * centre never opens up — see note 3 above. @default -11
   */
  railBirth?: number;
  /** Lateral offset once the rails have finished opening. @default 44 */
  railExit?: number;
  /** How front-loaded the opening is. >1 opens early then holds. @default 3.3 */
  fan?: number;
  /** Y-rotation at birth, degrees. @default 6 */
  turnBirth?: number;
  /** Y-rotation at exit, degrees. @default 28 */
  turnExit?: number;
  /** Keyframe stops used to trace the curve. Raise only if motion looks faceted. @default 24 */
  stops?: number;
};

const PATH: Required<CorridorPath> = {
  perspective: 30,
  cardWidth: 18,
  cardHeight: 25,
  cardRadius: 0.4,
  birthHeight: 2.6,
  exitHeight: 46,
  railBirth: -11,
  railExit: 44,
  fan: 3.3,
  turnBirth: 6,
  turnExit: 28,
  stops: 24,
};

/** Sample the path once so the CSS keyframes trace the real curve. */
function keyframes(dir: 1 | -1, name: string, p: Required<CorridorPath>) {
  const steps: string[] = [];
  for (let s = 0; s <= p.stops; s++) {
    const u = s / p.stops;
    // Geometric in apparent size, so consecutive cards keep a constant size
    // ratio and the ribbon stays solid at both ends.
    const scale =
      (p.birthHeight / p.cardHeight) *
      Math.pow(p.exitHeight / p.birthHeight, u);
    const z = p.perspective * (1 - 1 / scale);
    const rail =
      p.railExit - (p.railExit - p.railBirth) * Math.pow(1 - u, p.fan);
    const turn = p.turnBirth + (p.turnExit - p.turnBirth) * u;
    steps.push(
      `${(u * 100).toFixed(2)}%{transform:translate3d(${(dir * rail).toFixed(
        2,
      )}cqw,0,${z.toFixed(2)}cqw) rotateY(${(-dir * turn).toFixed(2)}deg)}`,
    );
  }
  return `@keyframes ${name}{${steps.join("")}}`;
}

export type StreamImage = {
  src: string;
  /** Used as image alt text when rendered in the corridor. */
  alt?: string;
  /** Optional accessible button label when interactive. */
  label?: string;
  /** Optional short title shown in the hover overlay when interactive. */
  title?: string;
  /** Optional project code or tag shown alongside the hover title. */
  code?: string;
  /** Optional per-card click handler. */
  onClick?: () => void;
};

export type ImageStreamHeroProps = {
  /**
   * Images cycled onto the rails. Fewer than `cards` simply repeat.
   */
  images: StreamImage[];
  /**
   * Cards on each rail at once. More cards means a denser corridor, not a
   * faster one — spacing is derived from this and `speed`. Drop it far below
   * the default and consecutive cards grow too fast to stay overlapped near
   * the exit, which tears a gap in the ribbon.
   * @default 9
   */
  cards?: number;
  /**
   * Seconds for one card to travel the whole corridor.
   * @default 18
   */
  speed?: number;
  /**
   * Vertical placement of the corridor's axis, as a percentage of height.
   * @default 55
   */
  axis?: number;
  /** Override any part of the corridor geometry. Merged over the defaults. */
  path?: CorridorPath;
  /**
   * Render cards in black & white (grayscale) by default, revealing color on hover/focus.
   * @default false
   */
  grayscale?: boolean;
  /**
   * Distribute distinct images across left & right rails instead of mirroring identical images.
   * @default false
   */
  distinctRails?: boolean;
  /**
   * Pause corridor motion while hovering or keyboard-focusing an interactive card.
   * @default true
   */
  pauseOnCardHover?: boolean;
  /**
   * Softly fade cards at the left/right edges using an alpha mask so the parent
   * background shows through seamlessly.
   * @default false
   */
  edgeFade?: boolean;
  /** Optional click callback fired when any card is clicked. */
  onImageClick?: (image: StreamImage, index: number) => void;
  /** Content rendered above the corridor. */
  children?: React.ReactNode;
  className?: string;
};

export function ImageStreamHero({
  images,
  cards = 9,
  speed = 18,
  axis = 55,
  path,
  grayscale = false,
  distinctRails = false,
  pauseOnCardHover = true,
  edgeFade = false,
  onImageClick,
  children,
  className,
  ...props
}: React.ComponentProps<"div"> & ImageStreamHeroProps) {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const stage = `ish-s-${id}`;
  const right = `ish-r-${id}`;
  const left = `ish-l-${id}`;
  const card = `ish-c-${id}`;

  const p = React.useMemo(() => ({ ...PATH, ...path }), [path]);

  const isInteractive =
    Boolean(onImageClick) || images.some((img) => Boolean(img.onClick));

  const css = React.useMemo(
    () =>
      `${keyframes(1, right, p)}${keyframes(-1, left, p)}` +
      (isInteractive && pauseOnCardHover
        ? `.${stage}:has(button:hover,button:focus-visible) .${card}{animation-play-state:paused}`
        : "") +
      // Pausing rather than disabling keeps the corridor whole: every card is
      // already dropped mid-flight by its negative delay, so it freezes as a
      // finished still instead of collapsing onto the axis.
      `@media(prefers-reduced-motion:reduce){.${card}{animation-play-state:paused}}`,
    [stage, right, left, card, p, isInteractive, pauseOnCardHover],
  );

  const edgeMask = edgeFade
    ? "linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)"
    : undefined;

  return (
    <div
      className={cn("relative overflow-hidden", className)}
      {...props}
      style={{
        containerType: "inline-size",
        ...(edgeMask ? { maskImage: edgeMask, WebkitMaskImage: edgeMask } : {}),
        ...props.style,
      }}
    >
      <style>{css}</style>

      <div
        aria-hidden={!isInteractive || undefined}
        className={cn(stage, "pointer-events-none absolute inset-0")}
        style={{
          perspective: `${p.perspective}cqw`,
          perspectiveOrigin: `50% ${axis}%`,
        }}
      >
        <div
          className="absolute inset-0"
          style={{ transformStyle: "preserve-3d" }}
        >
          {[right, left].map((name, railIdx) =>
            Array.from({ length: cards }, (_, i) => {
              const total = Math.max(images.length, 1);
              const imgIndex = distinctRails
                ? (i * 2 + railIdx) % total
                : i % total;
              const img = images[imgIndex];

              const cardStyle: React.CSSProperties = {
                left: "50%",
                top: `${axis}%`,
                width: `${p.cardWidth}cqw`,
                height: `${p.cardHeight}cqw`,
                marginLeft: `${-p.cardWidth / 2}cqw`,
                marginTop: `${-p.cardHeight / 2}cqw`,
                borderRadius: `${p.cardRadius}cqw`,
                animation: `${name} ${speed}s linear infinite`,
                // Negative delay drops each card mid-flight, so the
                // corridor is already full on the first frame.
                animationDelay: `${-(i * speed) / cards}s`,
                backfaceVisibility: "hidden",
              };

              const imageClasses = cn(
                "h-full w-full object-cover pointer-events-none transition-all duration-500 ease-out",
                grayscale &&
                  "grayscale brightness-[0.8] contrast-[1.08] group-hover:grayscale-0 group-hover:brightness-100 group-hover:contrast-100 group-focus-visible:grayscale-0 group-focus-visible:brightness-100 group-focus-visible:contrast-100",
                isInteractive && "group-hover:scale-105",
              );

              if (isInteractive && img) {
                return (
                  <button
                    key={`${name}-${i}`}
                    type="button"
                    data-sound="custom"
                    aria-label={
                      img.label ??
                      img.alt ??
                      img.title ??
                      "Open project case study"
                    }
                    onClick={() => {
                      img.onClick?.();
                      onImageClick?.(img, imgIndex);
                    }}
                    className={cn(
                      card,
                      "group pointer-events-auto absolute overflow-hidden bg-surface-container-low focus:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer transition-colors duration-200",
                    )}
                    style={cardStyle}
                  >
                    <img
                      src={img.src}
                      alt={img.alt ?? ""}
                      loading="lazy"
                      decoding="async"
                      className={imageClasses}
                      draggable={false}
                    />
                    {(img.title || img.code) && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-surface-dim/95 via-surface-dim/70 to-transparent px-2.5 py-2 text-left opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-300"
                      >
                        {img.code && (
                          <span className="block font-mono text-[10px] leading-tight text-primary uppercase tracking-wider">
                            {img.code}
                          </span>
                        )}
                        {img.title && (
                          <span className="block font-title text-xs leading-tight text-on-surface truncate">
                            {img.title}
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                );
              }

              return (
                <div
                  key={`${name}-${i}`}
                  className={cn(card, "absolute overflow-hidden")}
                  style={cardStyle}
                >
                  {img ? (
                    <img
                      src={img.src}
                      alt={img.alt ?? ""}
                      loading="lazy"
                      decoding="async"
                      className={imageClasses}
                      draggable={false}
                    />
                  ) : null}
                </div>
              );
            }),
          )}
        </div>
      </div>

      {children}
    </div>
  );
}

export default ImageStreamHero;
