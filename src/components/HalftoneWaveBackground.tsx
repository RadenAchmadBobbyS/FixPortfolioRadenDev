import { useEffect, useRef } from 'react';

const STEP = 8;
const SQUARE = 2;
const PIXEL_OFFSET = (STEP - SQUARE) * 0.5;
const BRUSH_RADIUS = 42;
const BRUSH_RADIUS_SQ = BRUSH_RADIUS * BRUSH_RADIUS;
const INTERP_STEP = 6;
const MAX_JUMP_DIST = 480;
const SPRITE_SIZE = 7;
const SPRITE_DPR = 3;
const MAX_DPR = 2;
const LUT_SIZE = 64;
const HEAT_THRESHOLD = 0.004;
const HEAT_DECAY_RATE = 2.8;
const GLOW_POS_DAMPING = 12;
const GLOW_ALPHA_DAMPING = 8;
const GLOW_RADIUS = 116;
const BASE_BG_COLOR = '#1A1412';
const STATIC_TIME_SEC = 1.6;

interface ColorStop {
  t: number;
  r: number;
  g: number;
  b: number;
  a: number;
}

// Warm palette LUT: muted warm stone -> burnt terracotta -> terracotta flame -> peach coral -> warm ivory
// Balanced for 2x2px dots on 8px pitch: clearly legible like GitLab's halftone matrix without glaring over text
const PALETTE_STOPS: readonly ColorStop[] = [
  { t: 0.0, r: 140, g: 122, b: 115, a: 0.12 }, // #8C7A73 (fade-in edge)
  { t: 0.48, r: 140, g: 122, b: 115, a: 0.36 }, // #8C7A73 (main halftone body)
  { t: 0.7, r: 172, g: 68, b: 34, a: 0.5 },     // #AC4422
  { t: 0.85, r: 236, g: 105, b: 56, a: 0.64 },  // #EC6938
  { t: 0.94, r: 255, g: 181, b: 156, a: 0.72 }, // #FFB59C
  { t: 1.0, r: 245, g: 234, b: 230, a: 0.78 },  // #F5EAE6
];

// 4x4 normalized Bayer ordered dither matrix for crisp GitLab-like halftone lattice
const BAYER_4X4 = [
  0 / 16, 8 / 16, 2 / 16, 10 / 16,
  12 / 16, 4 / 16, 14 / 16, 6 / 16,
  3 / 16, 11 / 16, 1 / 16, 9 / 16,
  15 / 16, 7 / 16, 13 / 16, 5 / 16,
];

function buildColorLut(): readonly string[] {
  const lut: string[] = new Array(LUT_SIZE);
  for (let i = 0; i < LUT_SIZE; i++) {
    const t = i / (LUT_SIZE - 1);
    let upperIdx = 1;
    while (upperIdx < PALETTE_STOPS.length - 1 && t > PALETTE_STOPS[upperIdx].t) {
      upperIdx++;
    }
    const lower = PALETTE_STOPS[upperIdx - 1];
    const upper = PALETTE_STOPS[upperIdx];
    const span = upper.t - lower.t || 1;
    const localT = Math.max(0, Math.min(1, (t - lower.t) / span));

    const r = Math.round(lower.r + (upper.r - lower.r) * localT);
    const g = Math.round(lower.g + (upper.g - lower.g) * localT);
    const b = Math.round(lower.b + (upper.b - lower.b) * localT);
    const a = +(lower.a + (upper.a - lower.a) * localT).toFixed(3);
    lut[i] = `rgba(${r}, ${g}, ${b}, ${a})`;
  }
  return lut;
}

const COLOR_LUT = buildColorLut();

function createBrandMonogramSprite(): HTMLCanvasElement {
  const sprite = document.createElement('canvas');
  sprite.width = SPRITE_SIZE * SPRITE_DPR;
  sprite.height = SPRITE_SIZE * SPRITE_DPR;
  const sctx = sprite.getContext('2d');
  if (!sctx) return sprite;

  sctx.scale(SPRITE_DPR, SPRITE_DPR);

  const grad = sctx.createLinearGradient(0.8, 0.8, 6.2, 6.2);
  grad.addColorStop(0, '#EC6938');
  grad.addColorStop(0.52, '#FFB59C');
  grad.addColorStop(1, '#F5EAE6');

  const cx = 3.5;
  const cy = 3.5;
  const ringRadius = 2.75;

  // Open circle with top-right gap (-45deg region)
  sctx.beginPath();
  sctx.arc(cx, cy, ringRadius, -0.08 * Math.PI, 1.58 * Math.PI);
  sctx.strokeStyle = grad;
  sctx.lineWidth = 0.78;
  sctx.lineCap = 'round';
  sctx.stroke();

  // Accent dot in top-right opening (#EC6938)
  const dotAngle = -Math.PI * 0.25;
  const dotX = cx + Math.cos(dotAngle) * ringRadius;
  const dotY = cy + Math.sin(dotAngle) * ringRadius;
  sctx.beginPath();
  sctx.arc(dotX, dotY, 0.62, 0, Math.PI * 2);
  sctx.fillStyle = '#EC6938';
  sctx.fill();

  // Geometric 'R' inside the circle
  sctx.beginPath();
  sctx.moveTo(2.45, 4.75);
  sctx.lineTo(2.45, 2.25);
  sctx.lineTo(3.65, 2.25);
  sctx.arc(3.65, 2.88, 0.63, -Math.PI * 0.5, Math.PI * 0.5);
  sctx.lineTo(2.45, 3.51);
  sctx.moveTo(3.45, 3.51);
  sctx.lineTo(4.55, 4.75);
  sctx.strokeStyle = grad;
  sctx.lineWidth = 0.78;
  sctx.lineCap = 'round';
  sctx.lineJoin = 'round';
  sctx.stroke();

  return sprite;
}

function cellHash(col: number, row: number): number {
  let h = (col * 374761393 + row * 668265263) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

interface GridState {
  width: number;
  height: number;
  cols: number;
  rows: number;
  totalCells: number;
  heatGrid: Float32Array;
  ditherGrid: Float32Array;
  colCenter1: Float32Array;
  colCenter2: Float32Array;
  colInvTwoSig1: Float32Array;
  colInvTwoSig2: Float32Array;
  colAmp1: Float32Array;
  colAmp2: Float32Array;
  colLeftBias: Float32Array;
  rowLeftMask: Float32Array;
  bucketHead: Int32Array;
  bucketNext: Int32Array;
  heatedNext: Int32Array;
}

function createGridState(width: number, height: number, prev: GridState | null): GridState {
  const cols = Math.max(1, Math.ceil(width / STEP));
  const rows = Math.max(1, Math.ceil(height / STEP));
  const totalCells = cols * rows;

  const heatGrid = new Float32Array(totalCells);
  const ditherGrid = new Float32Array(totalCells);

  for (let r = 0; r < rows; r++) {
    const rowOffset = r * cols;
    const bayerRow = (r & 3) << 2;
    for (let c = 0; c < cols; c++) {
      const bayer = BAYER_4X4[bayerRow + (c & 3)];
      const organic = cellHash(c, r);
      ditherGrid[rowOffset + c] = 0.05 + (bayer * 0.52 + organic * 0.48) * 0.92;
    }
  }

  const rowLeftMask = new Float32Array(rows);
  for (let r = 0; r < rows; r++) {
    const yNorm = (r * STEP + STEP * 0.5) / Math.max(1, height);
    const dy = (yNorm - 0.74) / 0.24;
    rowLeftMask[r] = Math.exp(-dy * dy);
  }

  if (prev) {
    const copyCols = Math.min(prev.cols, cols);
    const copyRows = Math.min(prev.rows, rows);
    for (let r = 0; r < copyRows; r++) {
      const prevRowOffset = r * prev.cols;
      const nextRowOffset = r * cols;
      for (let c = 0; c < copyCols; c++) {
        heatGrid[nextRowOffset + c] = prev.heatGrid[prevRowOffset + c];
      }
    }
  }

  return {
    width,
    height,
    cols,
    rows,
    totalCells,
    heatGrid,
    ditherGrid,
    colCenter1: new Float32Array(cols),
    colCenter2: new Float32Array(cols),
    colInvTwoSig1: new Float32Array(cols),
    colInvTwoSig2: new Float32Array(cols),
    colAmp1: new Float32Array(cols),
    colAmp2: new Float32Array(cols),
    colLeftBias: new Float32Array(cols),
    rowLeftMask,
    bucketHead: new Int32Array(LUT_SIZE),
    bucketNext: new Int32Array(totalCells),
    heatedNext: new Int32Array(totalCells),
  };
}

export function HalftoneWaveBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const spriteCanvas = createBrandMonogramSprite();

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarsePointerQuery = window.matchMedia('(pointer: coarse)');

    let prefersReducedMotion = reducedMotionQuery.matches;
    let isCoarsePointer = coarsePointerQuery.matches;

    let grid: GridState | null = null;
    let rafId = 0;
    let lastTimestamp = 0;
    let elapsedTime = 0;

    let hasLastPointer = false;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let targetX = 0;
    let targetY = 0;
    let targetGlowAlpha = 0;
    let glowX = 0;
    let glowY = 0;
    let glowAlpha = 0;

    const injectBrushHeat = (px: number, py: number) => {
      if (!grid) return;
      const { cols, rows, heatGrid } = grid;
      const minCol = Math.max(0, Math.floor((px - BRUSH_RADIUS) / STEP));
      const maxCol = Math.min(cols - 1, Math.ceil((px + BRUSH_RADIUS) / STEP));
      const minRow = Math.max(0, Math.floor((py - BRUSH_RADIUS) / STEP));
      const maxRow = Math.min(rows - 1, Math.ceil((py + BRUSH_RADIUS) / STEP));

      for (let r = minRow; r <= maxRow; r++) {
        const cy = r * STEP + STEP * 0.5;
        const dy = cy - py;
        const dySq = dy * dy;
        const rowOffset = r * cols;

        for (let c = minCol; c <= maxCol; c++) {
          const cx = c * STEP + STEP * 0.5;
          const dx = cx - px;
          const dSq = dx * dx + dySq;
          if (dSq < BRUSH_RADIUS_SQ) {
            const falloff = 1 - Math.sqrt(dSq) / BRUSH_RADIUS;
            const energy = falloff * falloff;
            const idx = rowOffset + c;
            if (energy > heatGrid[idx]) {
              heatGrid[idx] = energy;
            }
          }
        }
      }
    };

    const drawAtmosphericGradients = (width: number, height: number, t: number) => {
      const maxDim = Math.max(width, height);

      const gx1 = width * (0.34 + 0.1 * Math.sin(t * 0.075));
      const gy1 = height * (0.46 + 0.09 * Math.cos(t * 0.065));
      const gr1 = maxDim * 0.52;
      const grad1 = ctx.createRadialGradient(gx1, gy1, 0, gx1, gy1, gr1);
      grad1.addColorStop(0, 'rgba(172, 68, 34, 0.055)');
      grad1.addColorStop(0.45, 'rgba(236, 105, 56, 0.022)');
      grad1.addColorStop(1, 'rgba(26, 20, 18, 0)');
      ctx.fillStyle = grad1;
      ctx.fillRect(0, 0, width, height);

      const gx2 = width * (0.74 + 0.09 * Math.cos(t * 0.055));
      const gy2 = height * (0.36 + 0.1 * Math.sin(t * 0.068));
      const gr2 = maxDim * 0.42;
      const grad2 = ctx.createRadialGradient(gx2, gy2, 0, gx2, gy2, gr2);
      grad2.addColorStop(0, 'rgba(255, 181, 156, 0.028)');
      grad2.addColorStop(0.5, 'rgba(172, 68, 34, 0.012)');
      grad2.addColorStop(1, 'rgba(26, 20, 18, 0)');
      ctx.fillStyle = grad2;
      ctx.fillRect(0, 0, width, height);
    };

    const precomputeColumns = (state: GridState, t: number) => {
      const {
        cols,
        width,
        height,
        colCenter1,
        colCenter2,
        colInvTwoSig1,
        colInvTwoSig2,
        colAmp1,
        colAmp2,
        colLeftBias,
      } = state;

      const invWidth = width > 0 ? 1 / width : 0;

      for (let c = 0; c < cols; c++) {
        const xPx = c * STEP + STEP * 0.5;
        const xNorm = xPx * invWidth;
        const diagOffset = xNorm - 0.5;

        // Primary sculpted horizontal-diagonal wave band (sweeps upper-center -> right, always moving & never vanishing)
        colCenter1[c] =
          height * 0.32 -
          diagOffset * height * 0.3 +
          height * 0.095 * Math.sin(xNorm * 3.5 - t * 0.38) +
          height * 0.035 * Math.cos(xNorm * 6.0 + t * 0.24);
        const sig1 = height * (0.115 + 0.025 * Math.sin(xNorm * 2.5 + t * 0.22));
        colInvTwoSig1[c] = 1 / (2 * sig1 * sig1);
        const env1 = 0.58 + 0.42 * Math.sin(xNorm * 3.2 - t * 0.3 + 0.4);
        colAmp1[c] = 0.86 * env1;

        // Secondary counter-drifting diagonal ribbon (lower-left -> bottom-right, leaving center-left clean)
        colCenter2[c] =
          height * 0.72 +
          diagOffset * height * 0.22 +
          height * 0.085 * Math.cos(xNorm * 3.1 + t * 0.28) +
          height * 0.03 * Math.sin(xNorm * 5.0 - t * 0.2);
        const sig2 = height * (0.1 + 0.02 * Math.cos(xNorm * 2.8 - t * 0.18));
        colInvTwoSig2[c] = 1 / (2 * sig2 * sig2);
        const env2 = 0.54 + 0.46 * Math.cos(xNorm * 2.9 + t * 0.24 - 0.5);
        colAmp2[c] = 0.72 * env2;

        // Subtle localized left-edge density pocket (keeps upper-left clean negative space)
        const leftT = Math.max(0, 1 - xNorm / 0.32);
        colLeftBias[c] = 0.26 * leftT * leftT * (3 - 2 * leftT);
      }
    };

    const renderFrame = (t: number, dt: number) => {
      if (!grid) return;
      const {
        width,
        height,
        cols,
        rows,
        heatGrid,
        ditherGrid,
        colCenter1,
        colCenter2,
        colInvTwoSig1,
        colInvTwoSig2,
        colAmp1,
        colAmp2,
        colLeftBias,
        rowLeftMask,
        bucketHead,
        bucketNext,
        heatedNext,
      } = grid;

      ctx.fillStyle = BASE_BG_COLOR;
      ctx.fillRect(0, 0, width, height);

      drawAtmosphericGradients(width, height, t);

      if (!prefersReducedMotion && !isCoarsePointer) {
        const posFactor = 1 - Math.exp(-GLOW_POS_DAMPING * dt);
        const alphaFactor = 1 - Math.exp(-GLOW_ALPHA_DAMPING * dt);
        glowX += (targetX - glowX) * posFactor;
        glowY += (targetY - glowY) * posFactor;
        glowAlpha += (targetGlowAlpha - glowAlpha) * alphaFactor;

        if (glowAlpha > 0.005) {
          const pointerGlow = ctx.createRadialGradient(
            glowX,
            glowY,
            0,
            glowX,
            glowY,
            GLOW_RADIUS
          );
          pointerGlow.addColorStop(0, `rgba(236, 105, 56, ${(0.065 * glowAlpha).toFixed(3)})`);
          pointerGlow.addColorStop(0.45, `rgba(255, 181, 156, ${(0.025 * glowAlpha).toFixed(3)})`);
          pointerGlow.addColorStop(1, 'rgba(26, 20, 18, 0)');
          ctx.fillStyle = pointerGlow;
          ctx.fillRect(
            glowX - GLOW_RADIUS,
            glowY - GLOW_RADIUS,
            GLOW_RADIUS * 2,
            GLOW_RADIUS * 2
          );
        }
      }

      precomputeColumns(grid, t);
      bucketHead.fill(-1);

      let heatedHead = -1;
      const heatDecay = dt > 0 ? Math.exp(-HEAT_DECAY_RATE * dt) : 1;

      for (let r = 0; r < rows; r++) {
        const yPx = r * STEP + STEP * 0.5;
        const rowOffset = r * cols;
        const leftVertWeight = rowLeftMask[r];

        for (let c = 0; c < cols; c++) {
          const idx = rowOffset + c;
          let heat = heatGrid[idx];

          if (heat > HEAT_THRESHOLD) {
            if (dt > 0) {
              heat *= heatDecay;
              if (heat <= HEAT_THRESHOLD) {
                heat = 0;
                heatGrid[idx] = 0;
              } else {
                heatGrid[idx] = heat;
                heatedNext[idx] = heatedHead;
                heatedHead = idx;
              }
            } else {
              heatedNext[idx] = heatedHead;
              heatedHead = idx;
            }
          } else if (heat !== 0) {
            heat = 0;
            heatGrid[idx] = 0;
          }

          const dy1 = yPx - colCenter1[c];
          const d1Sq = dy1 * dy1 * colInvTwoSig1[c];
          const g1 = d1Sq < 7 ? colAmp1[c] * Math.exp(-d1Sq) : 0;

          const dy2 = yPx - colCenter2[c];
          const d2Sq = dy2 * dy2 * colInvTwoSig2[c];
          const g2 = d2Sq < 7 ? colAmp2[c] * Math.exp(-d2Sq) : 0;

          const raw = g1 + g2 + colLeftBias[c] * leftVertWeight;
          if (raw <= 0.04) continue;

          const excess = raw - ditherGrid[idx] * 0.54;
          if (excess > 0) {
            const fade = Math.min(1, excess * 3.0);
            const pixelMask =
              heat > 0.25 ? Math.max(0, 1 - (heat - 0.25) / 0.55) : 1;
            const normalized = Math.min(1, raw * 0.85) * fade * pixelMask;
            if (normalized > 0.015) {
              const lutIdx = Math.min(LUT_SIZE - 1, (normalized * (LUT_SIZE - 1)) | 0);
              bucketNext[idx] = bucketHead[lutIdx];
              bucketHead[lutIdx] = idx;
            }
          }
        }
      }

      // Draw halftone square pixels batched by color LUT bucket
      for (let b = 0; b < LUT_SIZE; b++) {
        let cell = bucketHead[b];
        if (cell === -1) continue;
        ctx.fillStyle = COLOR_LUT[b];
        while (cell !== -1) {
          const r = (cell / cols) | 0;
          const c = cell - r * cols;
          ctx.fillRect(c * STEP + PIXEL_OFFSET, r * STEP + PIXEL_OFFSET, SQUARE, SQUARE);
          cell = bucketNext[cell];
        }
      }

      // Draw interactive mini ® monogram sprites on heated cursor trail cells
      if (heatedHead !== -1) {
        let cell = heatedHead;
        while (cell !== -1) {
          const heat = heatGrid[cell];
          const inv = 1 - heat;
          const eased = 1 - inv * inv * inv;
          const drawSize = SPRITE_SIZE * (0.55 + 0.55 * eased);
          const halfSize = drawSize * 0.5;
          const r = (cell / cols) | 0;
          const c = cell - r * cols;
          const cx = c * STEP + STEP * 0.5;
          const cy = r * STEP + STEP * 0.5;

          ctx.globalAlpha = Math.min(0.42, heat * 0.45);
          ctx.drawImage(spriteCanvas, cx - halfSize, cy - halfSize, drawSize, drawSize);
          cell = heatedNext[cell];
        }
        ctx.globalAlpha = 1;
      }
    };

    const resize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);

      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      grid = createGridState(width, height, grid);

      if (prefersReducedMotion) {
        renderFrame(STATIC_TIME_SEC, 0);
      }
    };

    const tick = (now: number) => {
      if (prefersReducedMotion) return;
      if (lastTimestamp === 0) lastTimestamp = now;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000));
      lastTimestamp = now;
      elapsedTime += dt;

      renderFrame(elapsedTime, dt);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId !== 0) return;
      lastTimestamp = 0;
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (prefersReducedMotion || isCoarsePointer || e.pointerType === 'touch') return;

      const nx = e.clientX;
      const ny = e.clientY;
      targetX = nx;
      targetY = ny;
      targetGlowAlpha = 1;

      if (!hasLastPointer) {
        hasLastPointer = true;
        lastPointerX = nx;
        lastPointerY = ny;
        glowX = nx;
        glowY = ny;
        injectBrushHeat(nx, ny);
        return;
      }

      const dx = nx - lastPointerX;
      const dy = ny - lastPointerY;
      const dist = Math.hypot(dx, dy);

      if (dist > MAX_JUMP_DIST) {
        injectBrushHeat(nx, ny);
      } else if (dist > 0.5) {
        const steps = Math.max(1, Math.ceil(dist / INTERP_STEP));
        for (let s = 1; s <= steps; s++) {
          const t = s / steps;
          injectBrushHeat(lastPointerX + dx * t, lastPointerY + dy * t);
        }
      } else {
        injectBrushHeat(nx, ny);
      }

      lastPointerX = nx;
      lastPointerY = ny;
    };

    const handlePointerLeave = () => {
      hasLastPointer = false;
      targetGlowAlpha = 0;
    };

    const handleReducedMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      if (prefersReducedMotion) {
        stopLoop();
        if (grid) {
          grid.heatGrid.fill(0);
        }
        hasLastPointer = false;
        glowAlpha = 0;
        targetGlowAlpha = 0;
        renderFrame(STATIC_TIME_SEC, 0);
      } else {
        startLoop();
      }
    };

    const handleCoarsePointerChange = (e: MediaQueryListEvent) => {
      isCoarsePointer = e.matches;
      if (isCoarsePointer) {
        hasLastPointer = false;
        targetGlowAlpha = 0;
      }
    };

    resize();
    if (!prefersReducedMotion) {
      startLoop();
    }

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    window.addEventListener('blur', handlePointerLeave);
    reducedMotionQuery.addEventListener('change', handleReducedMotionChange);
    coarsePointerQuery.addEventListener('change', handleCoarsePointerChange);

    return () => {
      stopLoop();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      window.removeEventListener('blur', handlePointerLeave);
      reducedMotionQuery.removeEventListener('change', handleReducedMotionChange);
      coarsePointerQuery.removeEventListener('change', handleCoarsePointerChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-[1]"
    />
  );
}
