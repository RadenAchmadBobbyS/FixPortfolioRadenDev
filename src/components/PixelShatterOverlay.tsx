import { useEffect, useRef } from 'react';

const GRID_STEP = 6;
const BLOCK_MIN = 4.8;
const BLOCK_MAX = 5.9;
const EFFECT_RADIUS = 21; // ~42px diameter
const EFFECT_RADIUS_SQ = EFFECT_RADIUS * EFFECT_RADIUS;
const OFFSET_MIN = 2.2;
const OFFSET_MAX = 5.8; // tight ±2px..±6px displacement
const RECOVER_RATE = 22; // fast snap-back recovery (~45ms)
const FAST_SNAP_RATE = 44; // instant clear when cursor jumps far away (no trail)
const MAX_DPR = 2;
const MAX_SAMPLE_DIM = 512;
const MAX_CACHED_IMAGES = 48;

const CARD_SELECTOR = '[data-pixel-card], .bento-tile, .grid-tile, .contact-card-reveal';
const EXCLUDED_ANCESTOR_SELECTOR = 'header, nav, footer, [role="dialog"], [aria-modal="true"]';
const INTERACTIVE_NON_CARD_SELECTOR = 'button, a, input, textarea, select, [role="button"]';

interface CachedImageBuffer {
  src: string;
  natW: number;
  natH: number;
  bufW: number;
  bufH: number;
  data: Uint8ClampedArray;
  tainted: boolean;
}

interface TransformInfo {
  rect: DOMRect;
  centerX: number;
  centerY: number;
  localW: number;
  localH: number;
  ia: number;
  ib: number;
  ic: number;
  id: number;
}

interface ActiveCell {
  key: string;
  col: number;
  row: number;
  x: number;
  y: number;
  life: number;
  offsetX: number;
  offsetY: number;
  size: number;
  phase: number;
  r: number;
  g: number;
  b: number;
  a: number;
}

interface TargetContext {
  kind: 'img' | 'card';
  cardEl: HTMLElement | null;
  imgEl: HTMLImageElement | null;
  cardRgb: [number, number, number];
}

function cellHash(col: number, row: number, seed: number): number {
  let h = (col * 374761393 + row * 668265263 + seed * 1442695041) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function parseRgbString(color: string): [number, number, number, number] | null {
  const match = color.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
  if (!match) return null;
  const r = Math.round(parseFloat(match[1]));
  const g = Math.round(parseFloat(match[2]));
  const b = Math.round(parseFloat(match[3]));
  const a = match[4] !== undefined ? parseFloat(match[4]) : 1;
  return [r, g, b, Number.isFinite(a) ? a : 1];
}

function resolveCardBackgroundColor(hoveredEl: HTMLElement, cardEl: HTMLElement): [number, number, number] {
  let curr: HTMLElement | null = hoveredEl;
  while (curr) {
    const parsed = parseRgbString(getComputedStyle(curr).backgroundColor);
    if (parsed && parsed[3] > 0.15) {
      return [parsed[0], parsed[1], parsed[2]];
    }
    if (curr === cardEl) break;
    curr = curr.parentElement;
  }

  const cardParsed = parseRgbString(getComputedStyle(cardEl).backgroundColor);
  if (cardParsed && cardParsed[3] > 0.05) {
    return [cardParsed[0], cardParsed[1], cardParsed[2]];
  }
  return [34, 27, 24]; // fallback #221B18
}

function computeTransformInfo(el: HTMLElement): TransformInfo {
  const rect = el.getBoundingClientRect();
  const centerX = rect.left + rect.width * 0.5;
  const centerY = rect.top + rect.height * 0.5;
  const localW = el.clientWidth || el.offsetWidth || rect.width;
  const localH = el.clientHeight || el.offsetHeight || rect.height;

  let m = new DOMMatrix();
  let curr: HTMLElement | null = el;
  while (curr && curr !== document.documentElement) {
    const t = getComputedStyle(curr).transform;
    if (t && t !== 'none') {
      m = new DOMMatrix(t).multiply(m);
    }
    curr = curr.parentElement;
  }

  const det = m.a * m.d - m.b * m.c;
  if (!Number.isFinite(det) || Math.abs(det) < 1e-6) {
    return {
      rect,
      centerX,
      centerY,
      localW,
      localH,
      ia: 1,
      ib: 0,
      ic: 0,
      id: 1,
    };
  }

  return {
    rect,
    centerX,
    centerY,
    localW,
    localH,
    ia: m.d / det,
    ib: -m.b / det,
    ic: -m.c / det,
    id: m.a / det,
  };
}

function toLocalPoint(info: TransformInfo, vx: number, vy: number): { lx: number; ly: number } {
  const dvx = vx - info.centerX;
  const dvy = vy - info.centerY;
  return {
    lx: info.localW * 0.5 + info.ia * dvx + info.ic * dvy,
    ly: info.localH * 0.5 + info.ib * dvx + info.id * dvy,
  };
}

function isInsideLocal(info: TransformInfo, lx: number, ly: number): boolean {
  return lx >= 0 && lx <= info.localW && ly >= 0 && ly <= info.localH;
}

interface ClipBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

function getClipBox(el: HTMLElement): ClipBox | null {
  let left = 0;
  let top = 0;
  let right = window.innerWidth;
  let bottom = window.innerHeight;
  let hasClip = false;

  let curr = el.parentElement;
  while (curr && curr !== document.body && curr !== document.documentElement) {
    const style = getComputedStyle(curr);
    const ox = style.overflowX;
    const oy = style.overflowY;
    if (
      ox === 'hidden' ||
      ox === 'auto' ||
      ox === 'scroll' ||
      ox === 'clip' ||
      oy === 'hidden' ||
      oy === 'auto' ||
      oy === 'scroll' ||
      oy === 'clip'
    ) {
      // Only clip axes that actually constrain overflow
      const r = curr.getBoundingClientRect();
      if (ox !== 'visible') {
        left = Math.max(left, r.left);
        right = Math.min(right, r.right);
        hasClip = true;
      }
      if (oy !== 'visible') {
        top = Math.max(top, r.top);
        bottom = Math.min(bottom, r.bottom);
        hasClip = true;
      }
    }
    curr = curr.parentElement;
  }

  return hasClip ? { left, top, right, bottom } : null;
}

function isInsideClipBox(clip: ClipBox | null, vx: number, vy: number): boolean {
  if (!clip) return true;
  return vx >= clip.left && vx <= clip.right && vy >= clip.top && vy <= clip.bottom;
}

function parseObjectPositionToken(token: string | undefined, freeSpace: number): number {
  if (!token) return freeSpace * 0.5;
  if (token.endsWith('%')) {
    const pct = parseFloat(token) / 100;
    return freeSpace * (Number.isFinite(pct) ? pct : 0.5);
  }
  if (token.endsWith('px')) {
    const px = parseFloat(token);
    return Number.isFinite(px) ? px : freeSpace * 0.5;
  }
  if (token === 'left' || token === 'top') return 0;
  if (token === 'right' || token === 'bottom') return freeSpace;
  return freeSpace * 0.5;
}

function mapImgLocalToUv(
  imgEl: HTMLImageElement,
  natW: number,
  natH: number,
  boxW: number,
  boxH: number,
  lx: number,
  ly: number
): { u: number; v: number } | null {
  if (natW <= 0 || natH <= 0 || boxW <= 0 || boxH <= 0) return null;

  const style = getComputedStyle(imgEl);
  const objectFit = style.objectFit || 'fill';
  const posTokens = (style.objectPosition || '50% 50%').trim().split(/\s+/);

  const imgAspect = natW / natH;
  const boxAspect = boxW / boxH;

  let renderW = boxW;
  let renderH = boxH;

  if (objectFit === 'cover') {
    if (imgAspect > boxAspect) {
      renderH = boxH;
      renderW = boxH * imgAspect;
    } else {
      renderW = boxW;
      renderH = boxW / imgAspect;
    }
  } else if (objectFit === 'contain') {
    if (imgAspect > boxAspect) {
      renderW = boxW;
      renderH = boxW / imgAspect;
    } else {
      renderH = boxH;
      renderW = boxH * imgAspect;
    }
  } else if (objectFit === 'scale-down') {
    if (natW <= boxW && natH <= boxH) {
      renderW = natW;
      renderH = natH;
    } else if (imgAspect > boxAspect) {
      renderW = boxW;
      renderH = boxW / imgAspect;
    } else {
      renderH = boxH;
      renderW = boxH * imgAspect;
    }
  } else if (objectFit === 'none') {
    renderW = natW;
    renderH = natH;
  }

  const offsetX = parseObjectPositionToken(posTokens[0], boxW - renderW);
  const offsetY = parseObjectPositionToken(posTokens[1] ?? posTokens[0], boxH - renderH);

  const u = (lx - offsetX) / renderW;
  const v = (ly - offsetY) / renderH;

  if (u < 0 || u > 1 || v < 0 || v > 1) return null;
  return { u, v };
}

export function PixelShatterOverlay() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarsePointerQuery = window.matchMedia('(pointer: coarse)');

    let prefersReducedMotion = reducedMotionQuery.matches;
    let isCoarsePointer = coarsePointerQuery.matches;

    let viewW = window.innerWidth;
    let viewH = window.innerHeight;
    let rafId = 0;
    let lastTimestamp = 0;
    let elapsedSec = 0;

    let pointerActive = false;
    let cursorX = -9999;
    let cursorY = -9999;
    let lastScrollX = window.scrollX;
    let lastScrollY = window.scrollY;

    const activeCells = new Map<string, ActiveCell>();
    const imageCache = new Map<string, CachedImageBuffer>();
    const sampleCanvas = document.createElement('canvas');
    const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });

    const getImageBuffer = (imgEl: HTMLImageElement): CachedImageBuffer | null => {
      if (!imgEl.complete || imgEl.naturalWidth <= 0 || imgEl.naturalHeight <= 0) {
        return null;
      }
      const src = imgEl.currentSrc || imgEl.src;
      if (!src) return null;

      const existing = imageCache.get(src);
      if (
        existing &&
        existing.natW === imgEl.naturalWidth &&
        existing.natH === imgEl.naturalHeight
      ) {
        return existing.tainted ? null : existing;
      }

      if (!sampleCtx) return null;

      const natW = imgEl.naturalWidth;
      const natH = imgEl.naturalHeight;
      const scale = Math.min(1, MAX_SAMPLE_DIM / Math.max(natW, natH));
      const bufW = Math.max(1, Math.round(natW * scale));
      const bufH = Math.max(1, Math.round(natH * scale));

      sampleCanvas.width = bufW;
      sampleCanvas.height = bufH;
      sampleCtx.clearRect(0, 0, bufW, bufH);

      try {
        sampleCtx.drawImage(imgEl, 0, 0, bufW, bufH);
        const imgData = sampleCtx.getImageData(0, 0, bufW, bufH);
        const entry: CachedImageBuffer = {
          src,
          natW,
          natH,
          bufW,
          bufH,
          data: imgData.data,
          tainted: false,
        };
        if (imageCache.size >= MAX_CACHED_IMAGES) {
          const oldestKey = imageCache.keys().next().value;
          if (oldestKey !== undefined) imageCache.delete(oldestKey);
        }
        imageCache.set(src, entry);
        return entry;
      } catch {
        const taintedEntry: CachedImageBuffer = {
          src,
          natW,
          natH,
          bufW: 0,
          bufH: 0,
          data: new Uint8ClampedArray(0),
          tainted: true,
        };
        imageCache.set(src, taintedEntry);
        return null;
      }
    };

    const sampleBufferAtUv = (
      buf: CachedImageBuffer,
      u: number,
      v: number
    ): [number, number, number, number] | null => {
      const { bufW, bufH, data } = buf;
      const cx = Math.min(bufW - 1, Math.max(0, Math.floor(u * bufW)));
      const cy = Math.min(bufH - 1, Math.max(0, Math.floor(v * bufH)));
      const centerIdx = (cy * bufW + cx) * 4;
      const centerAlpha = data[centerIdx + 3];
      if (centerAlpha < 24) return null;

      // Average a tight 2x2 neighborhood inside the cell for stable, realistic RGB
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let count = 0;

      const stepX = Math.max(1, Math.round(bufW * 0.004));
      const stepY = Math.max(1, Math.round(bufH * 0.004));

      for (let oy = -stepY; oy <= stepY; oy += stepY * 2) {
        const sy = Math.min(bufH - 1, Math.max(0, cy + oy));
        for (let ox = -stepX; ox <= stepX; ox += stepX * 2) {
          const sx = Math.min(bufW - 1, Math.max(0, cx + ox));
          const idx = (sy * bufW + sx) * 4;
          if (data[idx + 3] >= 24) {
            rSum += data[idx];
            gSum += data[idx + 1];
            bSum += data[idx + 2];
            count++;
          }
        }
      }

      if (count === 0) {
        return [data[centerIdx], data[centerIdx + 1], data[centerIdx + 2], centerAlpha / 255];
      }

      return [
        Math.round(rSum / count),
        Math.round(gSum / count),
        Math.round(bSum / count),
        centerAlpha / 255,
      ];
    };

    const computeCardBlockColor = (
      baseRgb: [number, number, number],
      col: number,
      row: number
    ): [number, number, number] => {
      const h1 = cellHash(col, row, 11);
      const h2 = cellHash(col, row, 23);

      // Subtle tonal shift so blocks separate cleanly on dark or light card surfaces
      const tonalShift = (h1 - 0.5) * 20;
      let r = baseRgb[0] + tonalShift;
      let g = baseRgb[1] + tonalShift;
      let b = baseRgb[2] + tonalShift;

      // Subtle warm terracotta/peach accent blend matching Rabs® card palette
      const warmMix = h2 > 0.72 ? 0.09 + ((h2 - 0.72) / 0.28) * 0.17 : 0.03;
      r = r * (1 - warmMix) + 236 * warmMix;
      g = g * (1 - warmMix) + 105 * warmMix;
      b = b * (1 - warmMix) + 56 * warmMix;

      return [
        Math.max(0, Math.min(255, Math.round(r))),
        Math.max(0, Math.min(255, Math.round(g))),
        Math.max(0, Math.min(255, Math.round(b))),
      ];
    };

    const resolveTargetAtPoint = (vx: number, vy: number): TargetContext | null => {
      if (prefersReducedMotion || isCoarsePointer || !pointerActive) return null;
      if (vx < 0 || vy < 0 || vx > viewW || vy > viewH) return null;

      // Never render when a modal dialog is open anywhere
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) {
        return null;
      }

      const rawEl = document.elementFromPoint(vx, vy);
      if (!(rawEl instanceof HTMLElement || rawEl instanceof SVGElement)) return null;

      const el = rawEl instanceof HTMLElement ? rawEl : rawEl.closest('*');
      if (!(el instanceof HTMLElement)) return null;

      // Ignore navbar, footer, and modals
      if (el.closest(EXCLUDED_ANCESTOR_SELECTOR)) {
        return null;
      }

      // Direct <img> hit
      if (el instanceof HTMLImageElement) {
        const parentCard = el.closest<HTMLElement>(CARD_SELECTOR);
        return {
          kind: 'img',
          cardEl: parentCard,
          imgEl: el,
          cardRgb: parentCard ? resolveCardBackgroundColor(el, parentCard) : [26, 20, 18],
        };
      }

      // Check card match
      const cardEl = el.closest<HTMLElement>(CARD_SELECTOR);
      if (!cardEl) {
        return null;
      }

      // Ignore plain standalone/nested buttons, links, or form inputs inside a non-button card
      const interactiveEl = el.closest<HTMLElement>(INTERACTIVE_NON_CARD_SELECTOR);
      if (
        interactiveEl &&
        interactiveEl !== cardEl &&
        !interactiveEl.matches(CARD_SELECTOR) &&
        !interactiveEl.hasAttribute('data-pixel-card-part')
      ) {
        return null;
      }

      // Check if cursor is over a pointer-events-none <img> inside this card (e.g. bento-tile, grid-tile)
      const imgs = cardEl.querySelectorAll('img');
      let hitImg: HTMLImageElement | null = null;
      for (let i = 0; i < imgs.length; i++) {
        const candidate = imgs[i];
        const imgInfo = computeTransformInfo(candidate);
        const { lx, ly } = toLocalPoint(imgInfo, vx, vy);
        if (isInsideLocal(imgInfo, lx, ly)) {
          hitImg = candidate;
          break;
        }
      }

      return {
        kind: hitImg ? 'img' : 'card',
        cardEl,
        imgEl: hitImg,
        cardRgb: resolveCardBackgroundColor(el, cardEl),
      };
    };

    const spawnAndRefreshCells = (target: TargetContext | null): Set<string> => {
      const touchedKeys = new Set<string>();
      if (!target) return touchedKeys;

      const scrollX = window.scrollX;
      const scrollY = window.scrollY;

      const cardInfo = target.cardEl ? computeTransformInfo(target.cardEl) : null;
      const imgInfo = target.imgEl ? computeTransformInfo(target.imgEl) : null;
      const imgBuf = target.imgEl ? getImageBuffer(target.imgEl) : null;
      const clipTarget = target.cardEl ?? target.imgEl;
      const clipBox = clipTarget ? getClipBox(clipTarget) : null;

      // Check if standalone portrait <img> uses a bottom gradient mask (for smooth edge fade)
      let hasBottomMask = false;
      if (target.imgEl && !target.cardEl) {
        const maskImg =
          target.imgEl.style.maskImage ||
          target.imgEl.style.webkitMaskImage ||
          getComputedStyle(target.imgEl).maskImage;
        if (maskImg && maskImg.includes('linear-gradient')) {
          hasBottomMask = true;
        }
      }

      const docCursorX = cursorX + scrollX;
      const docCursorY = cursorY + scrollY;

      const minCol = Math.floor((docCursorX - EFFECT_RADIUS) / GRID_STEP);
      const maxCol = Math.floor((docCursorX + EFFECT_RADIUS) / GRID_STEP);
      const minRow = Math.floor((docCursorY - EFFECT_RADIUS) / GRID_STEP);
      const maxRow = Math.floor((docCursorY + EFFECT_RADIUS) / GRID_STEP);

      for (let row = minRow; row <= maxRow; row++) {
        const docCellY = row * GRID_STEP;
        const viewCellY = docCellY - scrollY;
        const viewCenterY = viewCellY + GRID_STEP * 0.5;
        const dy = viewCenterY - cursorY;
        const dySq = dy * dy;

        for (let col = minCol; col <= maxCol; col++) {
          const docCellX = col * GRID_STEP;
          const viewCellX = docCellX - scrollX;
          const viewCenterX = viewCellX + GRID_STEP * 0.5;
          const dx = viewCenterX - cursorX;
          const distSq = dx * dx + dySq;

          if (distSq > EFFECT_RADIUS_SQ) continue;
          if (!isInsideClipBox(clipBox, viewCenterX, viewCenterY)) continue;

          const dist = Math.sqrt(distSq);
          const normDist = dist / EFFECT_RADIUS;

          // Dense packed core near cursor center, crisp organic stepped pixel fracture at outer rim
          if (normDist > 0.62) {
            const edgeT = (normDist - 0.62) / 0.38;
            const keepScore = cellHash(col, row, 3);
            if (keepScore < edgeT * 0.88) continue;
          }

          // Check geometry containment so shatter does not spill onto empty background
          let insideCard = false;
          if (cardInfo) {
            const lp = toLocalPoint(cardInfo, viewCenterX, viewCenterY);
            insideCard = isInsideLocal(cardInfo, lp.lx, lp.ly);
          }

          let insideImg = false;
          let imgLocalX = 0;
          let imgLocalY = 0;
          if (imgInfo) {
            const lp = toLocalPoint(imgInfo, viewCenterX, viewCenterY);
            imgLocalX = lp.lx;
            imgLocalY = lp.ly;
            insideImg = isInsideLocal(imgInfo, lp.lx, lp.ly);
          }

          if (!insideCard && !insideImg) continue;

          let r = 0;
          let g = 0;
          let b = 0;
          let a = 1;
          let colorResolved = false;

          if (insideImg && imgInfo && imgBuf && target.imgEl) {
            const uv = mapImgLocalToUv(
              target.imgEl,
              imgBuf.natW,
              imgBuf.natH,
              imgInfo.localW,
              imgInfo.localH,
              imgLocalX,
              imgLocalY
            );
            if (uv) {
              const sampled = sampleBufferAtUv(imgBuf, uv.u, uv.v);
              if (!sampled) {
                // Transparent cutout pixel on standalone <img> -> skip empty air
                if (!target.cardEl) continue;
              } else {
                [r, g, b, a] = sampled;
                if (hasBottomMask && imgInfo.localH > 0) {
                  const yRatio = imgLocalY / imgInfo.localH;
                  if (yRatio > 0.68) {
                    const maskFade = Math.max(0, Math.min(1, (0.98 - yRatio) / 0.3));
                    a *= maskFade;
                  }
                }
                if (a < 0.08) continue;
                colorResolved = true;
              }
            } else if (!target.cardEl) {
              // Outside object-contain image region on standalone <img>
              continue;
            }
          }

          if (!colorResolved) {
            if (!target.cardEl || !insideCard) continue;
            [r, g, b] = computeCardBlockColor(target.cardRgb, col, row);
            a = 1;
          }

          const key = `${col},${row}`;
          touchedKeys.add(key);

          const existing = activeCells.get(key);
          if (existing) {
            existing.x = viewCellX;
            existing.y = viewCellY;
            existing.life = 1;
            existing.r = r;
            existing.g = g;
            existing.b = b;
            existing.a = a;
          } else {
            const hAngle = cellHash(col, row, 5);
            const hMag = cellHash(col, row, 7);
            const hSize = cellHash(col, row, 9);
            const hPhase = cellHash(col, row, 13);

            // Blend slight radial push from cursor center with deterministic fracture angle
            const randomAngle = hAngle * Math.PI * 2;
            const radialAngle = dist > 0.5 ? Math.atan2(dy, dx) : randomAngle;
            const angle = Math.atan2(
              Math.sin(randomAngle) * 0.72 + Math.sin(radialAngle) * 0.28,
              Math.cos(randomAngle) * 0.72 + Math.cos(radialAngle) * 0.28
            );
            const mag = OFFSET_MIN + hMag * (OFFSET_MAX - OFFSET_MIN);

            activeCells.set(key, {
              key,
              col,
              row,
              x: viewCellX,
              y: viewCellY,
              life: 1,
              offsetX: Math.cos(angle) * mag,
              offsetY: Math.sin(angle) * mag,
              size: BLOCK_MIN + hSize * (BLOCK_MAX - BLOCK_MIN),
              phase: hPhase * Math.PI * 2,
              r,
              g,
              b,
              a,
            });
          }
        }
      }

      return touchedKeys;
    };

    const renderFrame = (dt: number, touchedKeys: Set<string>) => {
      ctx.clearRect(0, 0, viewW, viewH);

      const cellsToRender: ActiveCell[] = [];

      for (const [key, cell] of activeCells) {
        if (touchedKeys.has(key)) {
          cell.life = 1;
        } else {
          const distFromCursor = Math.hypot(
            cell.x + GRID_STEP * 0.5 - cursorX,
            cell.y + GRID_STEP * 0.5 - cursorY
          );
          const rate =
            !pointerActive || distFromCursor > EFFECT_RADIUS * 1.45
              ? FAST_SNAP_RATE
              : RECOVER_RATE;
          cell.life -= rate * dt;
          if (cell.life <= 0.01) {
            activeCells.delete(key);
            continue;
          }
        }
        cellsToRender.push(cell);
      }

      if (cellsToRender.length === 0) {
        return false;
      }

      // Pass 1: Dark crack gaps at original cell positions underneath displaced blocks
      for (let i = 0; i < cellsToRender.length; i++) {
        const cell = cellsToRender[i];
        const gapAlpha = Math.min(0.92, cell.life * cell.a * 0.92);
        ctx.fillStyle = `rgba(12, 9, 8, ${gapAlpha.toFixed(3)})`;
        ctx.fillRect(cell.x - 0.2, cell.y - 0.2, GRID_STEP + 0.4, GRID_STEP + 0.4);
      }

      // Pass 2: Crisp displaced pixel blocks with subtle micro-tremor while active
      for (let i = 0; i < cellsToRender.length; i++) {
        const cell = cellsToRender[i];
        const pull = cell.life;
        const inset = (GRID_STEP - cell.size) * 0.5;

        // Subtle tremor while alive, smoothly settling as block snaps back
        const jitterAmp = 0.42 * pull;
        const jx = Math.sin(elapsedSec * 15 + cell.phase) * jitterAmp;
        const jy = Math.cos(elapsedSec * 18 + cell.phase * 1.37) * jitterAmp;

        const drawX = cell.x + inset + cell.offsetX * pull + jx;
        const drawY = cell.y + inset + cell.offsetY * pull + jy;

        // Subtle fracture shadow beneath displaced block
        ctx.fillStyle = `rgba(8, 5, 4, ${(0.38 * pull * cell.a).toFixed(3)})`;
        ctx.fillRect(drawX + 0.9, drawY + 0.9, cell.size, cell.size);

        // Actual sampled pixel block
        const blockAlpha = Math.min(1, pull * cell.a);
        ctx.fillStyle = `rgba(${cell.r}, ${cell.g}, ${cell.b}, ${blockAlpha.toFixed(3)})`;
        ctx.fillRect(drawX, drawY, cell.size, cell.size);
      }

      return true;
    };

    const tick = (now: number) => {
      if (prefersReducedMotion || isCoarsePointer) {
        activeCells.clear();
        ctx.clearRect(0, 0, viewW, viewH);
        rafId = 0;
        return;
      }

      if (lastTimestamp === 0) lastTimestamp = now;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000));
      lastTimestamp = now;
      elapsedSec += dt;

      const target = resolveTargetAtPoint(cursorX, cursorY);
      const touchedKeys = spawnAndRefreshCells(target);
      const hasActive = renderFrame(dt, touchedKeys);

      if (hasActive) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
        lastTimestamp = 0;
      }
    };

    const startLoop = () => {
      if (rafId !== 0 || prefersReducedMotion || isCoarsePointer) return;
      lastTimestamp = 0;
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoopAndClear = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTimestamp = 0;
      activeCells.clear();
      ctx.clearRect(0, 0, viewW, viewH);
    };

    const resize = () => {
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      canvas.width = Math.max(1, Math.floor(viewW * dpr));
      canvas.height = Math.max(1, Math.floor(viewH * dpr));
      canvas.style.width = `${viewW}px`;
      canvas.style.height = `${viewH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (prefersReducedMotion || isCoarsePointer || e.pointerType === 'touch') return;

      pointerActive = true;
      cursorX = e.clientX;
      cursorY = e.clientY;

      const target = resolveTargetAtPoint(cursorX, cursorY);
      if (target) {
        const touchedKeys = spawnAndRefreshCells(target);
        if (touchedKeys.size > 0 || activeCells.size > 0) {
          startLoop();
        }
      }
    };

    const handlePointerLeave = () => {
      pointerActive = false;
    };

    const handleScroll = () => {
      const nextScrollX = window.scrollX;
      const nextScrollY = window.scrollY;
      const dsx = nextScrollX - lastScrollX;
      const dsy = nextScrollY - lastScrollY;
      lastScrollX = nextScrollX;
      lastScrollY = nextScrollY;

      if (activeCells.size === 0) return;

      if (dsx !== 0 || dsy !== 0) {
        for (const cell of activeCells.values()) {
          cell.x -= dsx;
          cell.y -= dsy;
        }
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        pointerActive = false;
        stopLoopAndClear();
      }
    };

    const handleReducedMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      if (prefersReducedMotion) {
        pointerActive = false;
        stopLoopAndClear();
      }
    };

    const handleCoarsePointerChange = (e: MediaQueryListEvent) => {
      isCoarsePointer = e.matches;
      if (isCoarsePointer) {
        pointerActive = false;
        stopLoopAndClear();
      }
    };

    resize();

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true, capture: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    window.addEventListener('blur', handlePointerLeave);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    reducedMotionQuery.addEventListener('change', handleReducedMotionChange);
    coarsePointerQuery.addEventListener('change', handleCoarsePointerChange);

    return () => {
      stopLoopAndClear();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll, true);
      document.removeEventListener('mouseleave', handlePointerLeave);
      window.removeEventListener('blur', handlePointerLeave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      reducedMotionQuery.removeEventListener('change', handleReducedMotionChange);
      coarsePointerQuery.removeEventListener('change', handleCoarsePointerChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-[48]"
    />
  );
}
