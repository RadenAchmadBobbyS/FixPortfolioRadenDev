import { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from '../utils/soundEngine';

export interface CreatureSpec {
  id: string;
  name: string;
  shapeLabel: string;
  shapeId: number;
  bodyColor: [number, number, number];
  rimColor: [number, number, number];
  eyeColor: [number, number, number];
  blushColor: [number, number, number];
  darkEyes: boolean;
  eyeOffsetX: number;
  eyeOffsetY: number;
  phase: number;
  pitchFactor: number;
}

/**
 * Six distinct 3D SDF mascot creatures, starting with Mochi in its original
 * warm espresso-charcoal & terracotta palette, followed by 5 colorful shapes.
 */
const CREATURES: CreatureSpec[] = [
  {
    id: 'mochi',
    name: 'Mochi',
    shapeLabel: 'Cube',
    shapeId: 0,
    bodyColor: [0.118, 0.088, 0.078], // Original Mochi espresso charcoal
    rimColor: [0.925, 0.412, 0.22], // Terracotta rim
    eyeColor: [0.99, 0.94, 0.91],
    blushColor: [0.92, 0.41, 0.22],
    darkEyes: false,
    eyeOffsetX: 0.175,
    eyeOffsetY: -0.04,
    phase: 0.0,
    pitchFactor: 1.0,
  },
  {
    id: 'orb',
    name: 'Bola',
    shapeLabel: 'Sphere',
    shapeId: 1,
    bodyColor: [0.80, 0.29, 0.15], // Terracotta Coral
    rimColor: [1.0, 0.75, 0.60],
    eyeColor: [0.10, 0.06, 0.05],
    blushColor: [1.0, 0.56, 0.48],
    darkEyes: true,
    eyeOffsetX: 0.165,
    eyeOffsetY: 0.02,
    phase: 1.05,
    pitchFactor: 1.15,
  },
  {
    id: 'prism',
    name: 'Tri',
    shapeLabel: 'Triangle',
    shapeId: 2,
    bodyColor: [0.14, 0.48, 0.36], // Emerald Sage
    rimColor: [0.56, 0.96, 0.78],
    eyeColor: [0.96, 0.99, 0.96],
    blushColor: [0.96, 0.54, 0.46],
    darkEyes: false,
    eyeOffsetX: 0.15,
    eyeOffsetY: -0.15,
    phase: 2.1,
    pitchFactor: 1.28,
  },
  {
    id: 'bean',
    name: 'Kapsul',
    shapeLabel: 'Capsule',
    shapeId: 3,
    bodyColor: [0.93, 0.58, 0.43], // Warm Peach
    rimColor: [1.0, 0.92, 0.86],
    eyeColor: [0.11, 0.07, 0.06],
    blushColor: [0.96, 0.36, 0.32],
    darkEyes: true,
    eyeOffsetX: 0.145,
    eyeOffsetY: 0.07,
    phase: 3.15,
    pitchFactor: 0.92,
  },
  {
    id: 'gem',
    name: 'Diam',
    shapeLabel: 'Diamond',
    shapeId: 4,
    bodyColor: [0.25, 0.31, 0.75], // Cobalt Indigo
    rimColor: [0.68, 0.75, 1.0],
    eyeColor: [1.0, 0.96, 0.86],
    blushColor: [0.96, 0.50, 0.68],
    darkEyes: false,
    eyeOffsetX: 0.145,
    eyeOffsetY: -0.01,
    phase: 4.2,
    pitchFactor: 1.38,
  },
  {
    id: 'star',
    name: 'Bintang',
    shapeLabel: 'Star',
    shapeId: 5,
    bodyColor: [0.90, 0.60, 0.14], // Honey Marigold
    rimColor: [1.0, 0.90, 0.48],
    eyeColor: [0.11, 0.07, 0.05],
    blushColor: [0.96, 0.40, 0.30],
    darkEyes: true,
    eyeOffsetX: 0.132,
    eyeOffsetY: -0.02,
    phase: 5.25,
    pitchFactor: 1.48,
  },
];

// Mood IDs: 0=curious, 1=happy, 2=wink, 3=shy, 4=playful, 5=angry
const MOOD_NAMES = ['Curious', 'Happy', 'Wink', 'Shy', 'Playful', 'Grumpy'] as const;

const FOOTER_LETTERS: Array<{
  char: string;
  isSup?: boolean;
}> = [
  { char: 'R' },
  { char: 'A' },
  { char: 'B' },
  { char: 'S' },
  { char: '®', isSup: true },
];

const VERT_SRC = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;

uniform vec4 uTileRect;
uniform float uTime;
uniform vec2 uLook;
uniform float uBlink;
uniform float uBounce;
uniform float uSquash;
uniform float uMood;
uniform float uShape;
uniform float uPhase;
uniform float uHover;
uniform vec3 uBodyColor;
uniform vec3 uRimColor;
uniform vec3 uEyeColor;
uniform vec3 uBlushColor;
uniform float uDarkEyes;
uniform vec2 uEyeOffset;

mat2 rot2(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

float sdSphere(vec3 p, float r) {
  return length(p) - r;
}

float sdRoundBox(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}

float sdTriPrism(vec3 p, vec2 h) {
  vec3 q = abs(p);
  return max(q.z - h.y, max(q.x * 0.8660254 + p.y * 0.5, -p.y) - h.x * 0.5);
}

float sdCapsule3D(vec3 p, vec3 a, vec3 b, float r) {
  vec3 pa = p - a;
  vec3 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}

float sdOctahedron(vec3 p, float s) {
  p = abs(p);
  float m = p.x + p.y + p.z - s;
  vec3 q;
  if (3.0 * p.x < m) q = p.xyz;
  else if (3.0 * p.y < m) q = p.yzx;
  else if (3.0 * p.z < m) q = p.zxy;
  else return m * 0.57735027;
  float k = clamp(0.5 * (q.z - q.y + s), 0.0, s);
  return length(vec3(q.x, q.y - s + k, q.z - k));
}

float sdStar5(vec2 p, float r, float rf) {
  const vec2 k1 = vec2(0.809016994375, -0.587785252292);
  const vec2 k2 = vec2(-k1.x, k1.y);
  p.x = abs(p.x);
  p -= 2.0 * max(dot(k1, p), 0.0) * k1;
  p -= 2.0 * max(dot(k2, p), 0.0) * k2;
  p.x = abs(p.x);
  p.y -= r;
  vec2 ba = rf * vec2(-k1.y, k1.x) - vec2(0.0, 1.0);
  float h = clamp(dot(p, ba) / dot(ba, ba), 0.0, r);
  return length(p - ba * h) * sign(p.y * ba.x - p.x * ba.y);
}

float sdCapsule2D(vec2 p, vec2 a, vec2 b, float r) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - r;
}

float sdArch2D(vec2 p, float r, float thickness) {
  return (p.y > 0.0 ? abs(length(p) - r) : length(vec2(abs(p.x) - r, p.y))) - thickness;
}

vec3 toLocal(vec3 p) {
  bool isAngry = uMood > 4.5;
  bool isShy = uMood > 2.5 && uMood < 3.5;
  bool isPlayful = uMood > 3.5 && uMood < 4.5;

  float uvBottom = -0.5 * uTileRect.w / min(uTileRect.z, uTileRect.w);
  float baseUvY = uvBottom + 0.045;
  float baseWorldY = baseUvY * (4.10 / 1.65);

  // Anchor creature near bottom of tile so it sits on top of the letters with room to jump
  float idleBob = abs(sin(uTime * 2.3 + uPhase)) * 0.12;
  float centerY = baseWorldY + 0.70 + idleBob + uBounce * 0.68;
  p.y -= centerY;

  if (isAngry) {
    p.x -= sin(uTime * 48.0 + uPhase) * 0.024;
    p.y -= cos(uTime * 57.0 + uPhase) * 0.018;
  } else if (isShy) {
    p.xy *= rot2(-0.08 + sin(uTime * 4.2 + uPhase) * 0.03);
    p.xz *= rot2(0.12);
  }

  // Squash and stretch tied to bounce velocity/compression + breathing
  float breath = sin(uTime * 4.6 + uPhase * 2.0) * 0.025;
  float sy = clamp(1.0 + breath + uSquash * 0.22, 0.72, 1.32);
  float sxz = 1.0 / sqrt(sy);
  p.y /= sy;
  p.x /= sxz;
  p.z /= sxz;

  // Playful rhythmic tilt or hover perk
  if (isPlayful) {
    p.xy *= rot2(sin(uTime * 3.4 + uPhase) * 0.11);
  } else {
    p.xy *= rot2(sin(uTime * 1.4 + uPhase) * 0.045 + uHover * 0.05);
  }

  // Turn toward cursor
  p.xz *= rot2(uLook.x);
  p.yz *= rot2(-uLook.y);
  return p;
}

float mapScene(vec3 p) {
  vec3 q = toLocal(p);
  if (uShape < 0.5) {
    // 0: Mochi Rounded Cube
    return sdRoundBox(q, vec3(0.42, 0.39, 0.39), 0.30);
  } else if (uShape < 1.5) {
    // 1: Round Sphere (Bulat)
    return sdSphere(q, 0.67);
  } else if (uShape < 2.5) {
    // 2: Rounded Triangle (Segitiga)
    return sdTriPrism(q + vec3(0.0, 0.12, 0.0), vec2(0.70, 0.26)) - 0.15;
  } else if (uShape < 3.5) {
    // 3: Pill / Capsule
    return sdCapsule3D(q, vec3(0.0, -0.20, 0.0), vec3(0.0, 0.20, 0.0), 0.49);
  } else if (uShape < 4.5) {
    // 4: Diamond / Octahedron
    return sdOctahedron(q, 0.69) - 0.14;
  } else {
    // 5: Chubby 5-Point Star
    float d2 = sdStar5(q.xy, 0.68, 0.56);
    vec2 w = vec2(d2, abs(q.z) - 0.21);
    return min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - 0.13;
  }
}

vec3 calcNormal(vec3 p) {
  vec2 e = vec2(0.002, -0.002);
  return normalize(
    e.xyy * mapScene(p + e.xyy) +
    e.yyx * mapScene(p + e.yyx) +
    e.yxy * mapScene(p + e.yxy) +
    e.xxx * mapScene(p + e.xxx)
  );
}

void main() {
  vec2 localFrag = gl_FragCoord.xy - uTileRect.xy;
  vec2 uv = (localFrag - 0.5 * uTileRect.zw) / min(uTileRect.z, uTileRect.w);

  bool isCurious = uMood < 0.5;
  bool isHappy = uMood > 0.5 && uMood < 1.5;
  bool isWink = uMood > 1.5 && uMood < 2.5;
  bool isShy = uMood > 2.5 && uMood < 3.5;
  bool isPlayful = uMood > 3.5 && uMood < 4.5;
  bool isAngry = uMood > 4.5;

  vec3 ro = vec3(0.0, 0.0, 4.10);
  vec3 rd = normalize(vec3(uv, -1.65));

  float t = 0.0;
  float d = 0.0;
  bool hit = false;

  for (int i = 0; i < 64; i++) {
    vec3 p = ro + rd * t;
    d = mapScene(p);
    if (d < 0.0014) {
      hit = true;
      break;
    }
    if (t > 9.5) break;
    t += d;
  }

  vec3 col = vec3(0.0);
  float outAlpha = 0.0;

  // Soft contact shadow directly on the letter-top baseline
  float uvBottom = -0.5 * uTileRect.w / min(uTileRect.z, uTileRect.w);
  float shadowY = uvBottom + 0.032;
  float idleBob = abs(sin(uTime * 2.3 + uPhase)) * 0.12;
  float heightAboveBase = max(0.0, idleBob + uBounce * 0.68);
  float shadowShrink = 1.0 + heightAboveBase * 0.65;
  vec2 shadowUv = (uv - vec2(0.0, shadowY)) * vec2(1.90 * shadowShrink, 9.5 * shadowShrink);
  float shadowDist = length(shadowUv);
  float shadowAlpha = exp(-shadowDist * shadowDist * 3.4) * clamp(0.55 - heightAboveBase * 0.35, 0.12, 0.55);

  if (hit) {
    vec3 p = ro + rd * t;
    vec3 n = calcNormal(p);
    vec3 v = -rd;
    vec3 q = toLocal(p);

    vec3 keyDir = normalize(vec3(-0.58, 0.76, 0.82));
    vec3 fillDir = normalize(vec3(0.76, -0.28, 0.45));

    float diffKey = max(dot(n, keyDir), 0.0);
    float diffFill = max(dot(n, fillDir), 0.0);

    vec3 halfVec = normalize(keyDir + v);
    float specBroad = pow(max(dot(n, halfVec), 0.0), 14.0);
    float specTight = pow(max(dot(n, halfVec), 0.0), 52.0);
    float fresnel = pow(1.0 - max(dot(n, v), 0.0), 2.8);

    vec3 baseBody = isAngry
      ? mix(uBodyColor, vec3(0.65, 0.12, 0.10), 0.45)
      : uBodyColor;
    vec3 rimCol = isAngry ? vec3(1.0, 0.25, 0.20) : uRimColor;

    // Warm studio 3D shading scaled nicely for both dark & vibrant bodies
    float luma = dot(baseBody, vec3(0.299, 0.587, 0.114));
    vec3 bodyCol = baseBody * mix(0.62, 0.82, 1.0 - luma);
    bodyCol += mix(vec3(0.32, 0.26, 0.22), baseBody * 0.55 + vec3(0.18), luma) * pow(diffKey, 1.25);
    bodyCol += (rimCol * 0.24) * diffFill;
    bodyCol += vec3(0.22, 0.19, 0.17) * specBroad;
    bodyCol += vec3(0.24, 0.22, 0.20) * specTight;
    bodyCol += rimCol * fresnel * (0.45 + 0.25 * uHover);

    float bottomAo = smoothstep(-0.85, -0.18, q.y);
    bodyCol *= mix(0.58, 1.0, bottomAo);

    // Front face features
    if (q.z > 0.16) {
      vec2 gazeOffset = vec2(uLook.x * 0.028, -uLook.y * 0.022);
      vec2 leftCenter = vec2(-uEyeOffset.x, uEyeOffset.y) + gazeOffset;
      vec2 rightCenter = vec2(uEyeOffset.x, uEyeOffset.y) + gazeOffset;

      // Cheek blush
      if (isHappy || isWink || isShy || isPlayful || isAngry || uHover > 0.05) {
        vec2 blushL = leftCenter + vec2(-0.072, -0.105);
        vec2 blushR = rightCenter + vec2(0.072, -0.105);
        float bL = exp(-dot(q.xy - blushL, q.xy - blushL) * (isShy ? 75.0 : 110.0));
        float bR = exp(-dot(q.xy - blushR, q.xy - blushR) * (isShy ? 75.0 : 110.0));
        float bStrength = isShy ? 0.55 : (isHappy ? 0.42 : (isAngry ? 0.45 : 0.30));
        bStrength = max(bStrength, uHover * 0.36);
        vec3 bCol = isAngry ? vec3(0.95, 0.16, 0.14) : uBlushColor;
        bodyCol = mix(bodyCol, bCol, clamp((bL + bR) * bStrength, 0.0, 0.64));
      }

      float eyeHalfH = max(0.004, 0.064 * uBlink);
      float eyeR = 0.043;
      float dEye = 1.0;
      float dBrow = 1.0;
      vec3 eyeCol = uEyeColor;
      vec3 browCol = uDarkEyes > 0.5 ? vec3(0.16, 0.10, 0.08) : vec3(0.98, 0.88, 0.82);

      if (isCurious) {
        float dEyeL = sdCapsule2D(q.xy - leftCenter, vec2(0.0, -eyeHalfH), vec2(0.0, eyeHalfH), eyeR);
        float dEyeR = sdCapsule2D(q.xy - rightCenter, vec2(0.0, -eyeHalfH * 0.96), vec2(0.0, eyeHalfH * 0.96), eyeR * 0.97);
        dEye = min(dEyeL, dEyeR);

        // Specular catchlight inside glossy eyes
        float glintL = exp(-dot(q.xy - (leftCenter + vec2(-0.014, 0.030)), q.xy - (leftCenter + vec2(-0.014, 0.030))) * 2000.0);
        float glintR = exp(-dot(q.xy - (rightCenter + vec2(-0.014, 0.030)), q.xy - (rightCenter + vec2(-0.014, 0.030))) * 2000.0);
        eyeCol += vec3(uDarkEyes > 0.5 ? 0.88 : 0.12) * (glintL + glintR) * smoothstep(0.25, 0.7, uBlink);
      } else if (isHappy) {
        float dEyeL = sdArch2D(q.xy - (leftCenter + vec2(0.0, -0.022)), 0.064, 0.021);
        float dEyeR = sdArch2D(q.xy - (rightCenter + vec2(0.0, -0.022)), 0.064, 0.021);
        dEye = min(dEyeL, dEyeR);
      } else if (isWink) {
        float dEyeL = sdArch2D(q.xy - (leftCenter + vec2(0.0, -0.02)), 0.062, 0.020);
        float dEyeR = sdCapsule2D(q.xy - rightCenter, vec2(0.0, -eyeHalfH), vec2(0.0, eyeHalfH), eyeR);
        dEye = min(dEyeL, dEyeR);
        float glintR = exp(-dot(q.xy - (rightCenter + vec2(-0.014, 0.030)), q.xy - (rightCenter + vec2(-0.014, 0.030))) * 2000.0);
        eyeCol += vec3(uDarkEyes > 0.5 ? 0.88 : 0.12) * glintR * smoothstep(0.25, 0.7, uBlink);
      } else if (isShy) {
        vec2 shyLook = vec2(-0.02, -0.015);
        float dEyeL = sdArch2D((q.xy - (leftCenter + shyLook)) * vec2(1.0, -1.0) + vec2(0.0, 0.018), 0.052, 0.017);
        float dEyeR = sdArch2D((q.xy - (rightCenter + shyLook)) * vec2(1.0, -1.0) + vec2(0.0, 0.018), 0.052, 0.017);
        dEye = min(dEyeL, dEyeR);
        float dBrowL = sdCapsule2D(q.xy - (leftCenter + vec2(0.0, 0.088)), vec2(-0.044, -0.012), vec2(0.042, 0.012), 0.012);
        float dBrowR = sdCapsule2D(q.xy - (rightCenter + vec2(0.0, 0.088)), vec2(-0.042, 0.012), vec2(0.044, -0.012), 0.012);
        dBrow = min(dBrowL, dBrowR);
      } else if (isPlayful) {
        float dEyeL = sdCapsule2D(q.xy - leftCenter, vec2(0.0, -eyeHalfH * 1.05), vec2(0.0, eyeHalfH * 1.05), eyeR * 1.04);
        float dEyeR = sdArch2D(q.xy - (rightCenter + vec2(0.0, -0.02)), 0.062, 0.020);
        dEye = min(dEyeL, dEyeR);
        float glintL1 = exp(-dot(q.xy - (leftCenter + vec2(-0.014, 0.032)), q.xy - (leftCenter + vec2(-0.014, 0.032))) * 1800.0);
        float glintL2 = exp(-dot(q.xy - (leftCenter + vec2(0.014, -0.024)), q.xy - (leftCenter + vec2(0.014, -0.024))) * 2400.0);
        eyeCol += vec3(uDarkEyes > 0.5 ? 0.88 : 0.14) * (glintL1 + glintL2) * smoothstep(0.25, 0.7, uBlink);
      } else {
        // Angry
        float angH = max(0.004, 0.040 * uBlink);
        float dEyeL = sdCapsule2D(q.xy - (leftCenter + vec2(0.0, -0.014)), vec2(-0.022, angH * 0.45), vec2(0.022, -angH * 0.35), 0.032);
        float dEyeR = sdCapsule2D(q.xy - (rightCenter + vec2(0.0, -0.014)), vec2(-0.022, -angH * 0.35), vec2(0.022, angH * 0.45), 0.032);
        dEye = min(dEyeL, dEyeR);
        float dBrowL = sdCapsule2D(q.xy - (leftCenter + vec2(0.01, 0.082)), vec2(-0.058, 0.034), vec2(0.056, -0.024), 0.018);
        float dBrowR = sdCapsule2D(q.xy - (rightCenter + vec2(-0.01, 0.082)), vec2(-0.056, -0.024), vec2(0.058, 0.034), 0.018);
        dBrow = min(dBrowL, dBrowR);
        eyeCol = vec3(1.0, 0.26, 0.20);
        browCol = vec3(1.0, 0.45, 0.36);
      }

      float eyeMask = smoothstep(0.006, -0.004, dEye);
      float browMask = smoothstep(0.006, -0.004, dBrow);
      bodyCol = mix(bodyCol, eyeCol, eyeMask);
      bodyCol = mix(bodyCol, browCol, browMask);
    }

    float edgeAlpha = smoothstep(0.0, 0.14, max(dot(n, v), 0.0));
    col = bodyCol;
    outAlpha = mix(0.22, 1.0, edgeAlpha);
  } else if (shadowAlpha > 0.005) {
    col = vec3(0.04, 0.02, 0.015);
    outAlpha = shadowAlpha;
  }

  col = pow(max(col, 0.0), vec3(0.95));
  gl_FragColor = vec4(col, outAlpha);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, src: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

interface CreatureRuntimeState {
  lookX: number;
  lookY: number;
  bouncePos: number;
  bounceVel: number;
  blinkVal: number;
  nextBlinkAt: number;
  doubleBlinkQueued: boolean;
  nextHopAt: number;
  mood: number;
  hoverAmt: number;
  clickStreak: number;
  lastClickAt: number;
  moodResetAt: number;
}

function createInitialStates(nowSec: number): CreatureRuntimeState[] {
  return CREATURES.map((c, idx) => ({
    lookX: 0,
    lookY: 0,
    bouncePos: 0,
    bounceVel: 0,
    blinkVal: 1,
    nextBlinkAt: nowSec + 1.2 + idx * 0.55 + Math.random() * 1.4,
    doubleBlinkQueued: false,
    nextHopAt: nowSec + 1.8 + idx * 0.75 + Math.random() * 2.2,
    mood: idx === 1 ? 1 : idx === 5 ? 4 : 0, // Mochi curious, Bola happy, Bintang playful
    hoverAmt: 0,
    clickStreak: 0,
    lastClickAt: 0,
    moodResetAt: 0,
  }));
}

export function FooterCreatures3D() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const statesRef = useRef<CreatureRuntimeState[]>(
    createInitialStates(typeof performance !== 'undefined' ? performance.now() * 0.001 : 0)
  );
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const hoveredIdxRef = useRef<number | null>(null);
  const isVisibleRef = useRef(true);

  const [activeBadge, setActiveBadge] = useState<{
    idx: number;
    moodIdx: number;
  } | null>(null);
  const badgeTimerRef = useRef<number | null>(null);

  const triggerCreatureBounce = useCallback(
    (idx: number, strength = 4.6, cycleMood = false) => {
      const s = statesRef.current[idx];
      if (!s) return;

      const nowSec = performance.now() * 0.001;
      s.bounceVel = Math.max(s.bounceVel, strength);

      if (cycleMood) {
        if (nowSec - s.lastClickAt > 4.2) {
          s.clickStreak = 0;
        }
        s.clickStreak += 1;
        s.lastClickAt = nowSec;

        if (s.clickStreak >= 4) {
          s.mood = 5; // Grumpy if poked repeatedly
          s.moodResetAt = nowSec + 3.2;
          soundEngine.playGrumpyBuzz();
        } else {
          // Cycle cute positive expressions: Curious(0) -> Happy(1) -> Wink(2) -> Shy(3) -> Playful(4)
          const order = [0, 1, 2, 3, 4];
          const curPos = order.indexOf(s.mood);
          s.mood = order[(curPos + 1) % order.length];
          s.moodResetAt = nowSec + 4.5;
          soundEngine.playMoodPop();
        }

        // Trigger immediate blink on click
        s.nextBlinkAt = nowSec;
        setActiveBadge({ idx, moodIdx: s.mood });
        if (badgeTimerRef.current !== null) {
          window.clearTimeout(badgeTimerRef.current);
        }
        badgeTimerRef.current = window.setTimeout(() => {
          setActiveBadge(null);
          badgeTimerRef.current = null;
        }, 2200);
      }
    },
    []
  );

  const handleCreatureEnter = useCallback(
    (idx: number) => {
      hoveredIdxRef.current = idx;
      const s = statesRef.current[idx];
      if (!s) return;
      s.bounceVel = Math.max(s.bounceVel, 3.6);
      setActiveBadge({ idx, moodIdx: s.mood });
    },
    []
  );

  const handleCreatureLeave = useCallback((idx: number) => {
    if (hoveredIdxRef.current === idx) {
      hoveredIdxRef.current = null;
    }
    setActiveBadge((prev) => (prev && prev.idx === idx ? null : prev));
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const gl = canvas.getContext('webgl', {
      antialias: true,
      alpha: true,
      premultipliedAlpha: false,
      powerPreference: 'high-performance',
    });
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(prog, 'aPos');
    const uTileRect = gl.getUniformLocation(prog, 'uTileRect');
    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uLook = gl.getUniformLocation(prog, 'uLook');
    const uBlink = gl.getUniformLocation(prog, 'uBlink');
    const uBounce = gl.getUniformLocation(prog, 'uBounce');
    const uSquash = gl.getUniformLocation(prog, 'uSquash');
    const uMood = gl.getUniformLocation(prog, 'uMood');
    const uShape = gl.getUniformLocation(prog, 'uShape');
    const uPhase = gl.getUniformLocation(prog, 'uPhase');
    const uHover = gl.getUniformLocation(prog, 'uHover');
    const uBodyColor = gl.getUniformLocation(prog, 'uBodyColor');
    const uRimColor = gl.getUniformLocation(prog, 'uRimColor');
    const uEyeColor = gl.getUniformLocation(prog, 'uEyeColor');
    const uBlushColor = gl.getUniformLocation(prog, 'uBlushColor');
    const uDarkEyes = gl.getUniformLocation(prog, 'uDarkEyes');
    const uEyeOffset = gl.getUniformLocation(prog, 'uEyeOffset');

    let canvasRect = canvas.getBoundingClientRect();

    const resize = () => {
      canvasRect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(6, Math.round(canvasRect.width * dpr));
      const h = Math.max(1, Math.round(canvasRect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const io = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries.some((e) => e.isIntersecting);
      },
      { rootMargin: '140px' }
    );
    io.observe(container);

    const onScrollOrResize = () => {
      canvasRect = canvas.getBoundingClientRect();
    };
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current = { x: e.clientX, y: e.clientY, active: true };
    };
    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);

    let lastTime = performance.now();
    let rafId = 0;

    const render = (now: number) => {
      rafId = window.requestAnimationFrame(render);
      if (!isVisibleRef.current) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const t = now * 0.001;

      gl.disable(gl.SCISSOR_TEST);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.SCISSOR_TEST);

      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      const count = CREATURES.length;
      const tileW = canvas.width / count;
      const tileH = canvas.height;
      const rectW = canvasRect.width || 1;
      const rectH = canvasRect.height || 1;

      for (let i = 0; i < count; i++) {
        const spec = CREATURES[i];
        const s = statesRef.current[i];
        const isHovered = hoveredIdxRef.current === i;

        // Reset temporary mood after timeout back to creature default
        if (s.moodResetAt > 0 && t > s.moodResetAt) {
          s.mood = i === 1 ? 1 : i === 5 ? 4 : 0;
          s.moodResetAt = 0;
          s.clickStreak = 0;
        }

        // Autonomous playful hops
        if (!prefersReduced && t >= s.nextHopAt) {
          s.bounceVel = Math.max(s.bounceVel, 2.2 + Math.random() * 1.6);
          s.nextHopAt = t + 2.6 + Math.random() * 3.4;
        }

        // Spring physics for bounce
        const force = -175 * s.bouncePos - 10.5 * s.bounceVel;
        s.bounceVel += force * dt;
        s.bouncePos += s.bounceVel * dt;

        // Blinking schedule (independent + occasional double blink)
        if (t >= s.nextBlinkAt) {
          const blinkElapsed = t - s.nextBlinkAt;
          const blinkDur = 0.2;
          if (blinkElapsed < blinkDur) {
            s.blinkVal = Math.abs(Math.cos((blinkElapsed / blinkDur) * Math.PI));
          } else {
            s.blinkVal = 1.0;
            if (!s.doubleBlinkQueued && Math.random() < 0.22) {
              s.doubleBlinkQueued = true;
              s.nextBlinkAt = t + 0.14;
            } else {
              s.doubleBlinkQueued = false;
              s.nextBlinkAt = t + 2.4 + Math.random() * 3.2;
            }
          }
        } else {
          s.blinkVal = 1.0;
        }

        // Cursor look vector calculated from THIS creature's own center
        let targetLookX = Math.sin(t * 0.7 + spec.phase) * 0.12;
        let targetLookY = Math.cos(t * 0.85 + spec.phase) * 0.05;

        if (pointerRef.current.active) {
          const cx = canvasRect.left + ((i + 0.5) / count) * rectW;
          const cy = canvasRect.top + rectH * 0.74;
          const dx = pointerRef.current.x - cx;
          const dy = pointerRef.current.y - cy;
          const nx = Math.max(-1, Math.min(1, dx / 280));
          const ny = Math.max(-1, Math.min(1, dy / 240));
          targetLookX = nx * 0.52;
          targetLookY = ny * 0.34;
        }

        s.lookX += (targetLookX - s.lookX) * Math.min(1, dt * 8.5);
        s.lookY += (targetLookY - s.lookY) * Math.min(1, dt * 8.5);
        s.hoverAmt += ((isHovered ? 1 : 0) - s.hoverAmt) * Math.min(1, dt * 10);

        const vx = Math.round(i * tileW);
        const nextVx = Math.round((i + 1) * tileW);
        const vw = Math.max(1, nextVx - vx);
        const vh = Math.max(1, Math.round(tileH));

        gl.viewport(vx, 0, vw, vh);
        gl.scissor(vx, 0, vw, vh);

        const squash = prefersReduced
          ? 0
          : Math.max(-0.9, Math.min(0.9, s.bounceVel * 0.12 - Math.max(0, -s.bouncePos) * 2.2));

        gl.uniform4f(uTileRect, vx, 0, vw, vh);
        gl.uniform1f(uTime, prefersReduced ? 0.0 : t);
        gl.uniform2f(uLook, s.lookX, s.lookY);
        gl.uniform1f(uBlink, Math.max(0.05, s.blinkVal));
        gl.uniform1f(uBounce, prefersReduced ? 0.0 : Math.max(-0.08, s.bouncePos));
        gl.uniform1f(uSquash, squash);
        gl.uniform1f(uMood, s.mood);
        gl.uniform1f(uShape, spec.shapeId);
        gl.uniform1f(uPhase, spec.phase);
        gl.uniform1f(uHover, s.hoverAmt);
        gl.uniform3f(uBodyColor, spec.bodyColor[0], spec.bodyColor[1], spec.bodyColor[2]);
        gl.uniform3f(uRimColor, spec.rimColor[0], spec.rimColor[1], spec.rimColor[2]);
        gl.uniform3f(uEyeColor, spec.eyeColor[0], spec.eyeColor[1], spec.eyeColor[2]);
        gl.uniform3f(uBlushColor, spec.blushColor[0], spec.blushColor[1], spec.blushColor[2]);
        gl.uniform1f(uDarkEyes, spec.darkEyes ? 1.0 : 0.0);
        gl.uniform2f(uEyeOffset, spec.eyeOffsetX, spec.eyeOffsetY);

        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
      if (badgeTimerRef.current !== null) {
        window.clearTimeout(badgeTimerRef.current);
      }
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full max-w-5xl mx-auto pt-4 sm:pt-6 select-none"
    >
      {/* 6 3D WebGL Creatures perched directly on top of the display letters */}
      <div className="relative z-20 w-full h-24 sm:h-36 md:h-44 lg:h-48 -mb-3 sm:-mb-5 md:-mb-6 pointer-events-none">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="w-full h-full block pointer-events-none"
        />

        {/* Tight circular hit targets strictly over each 3D creature body (never on letters) */}
        <div className="absolute inset-0 grid grid-cols-6 pointer-events-none">
          {CREATURES.map((creature, idx) => {
            const isShown = activeBadge?.idx === idx;
            const badgeMood = isShown
              ? MOOD_NAMES[activeBadge.moodIdx] ?? 'Curious'
              : 'Curious';

            const badgePosClass =
              idx === 0
                ? 'left-0'
                : idx === CREATURES.length - 1
                  ? 'right-0'
                  : 'left-1/2 -translate-x-1/2';

            return (
              <div
                key={creature.id}
                className="relative h-full flex items-end justify-center pb-3 sm:pb-5 md:pb-6 pointer-events-none"
              >
                {/* Floating micro tag above hovered/clicked creature */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute ${badgePosClass} -top-1 sm:top-1 z-30 transition-all duration-200 ${
                    isShown
                      ? 'opacity-100 -translate-y-2 scale-100'
                      : 'opacity-0 translate-y-0 scale-95'
                  }`}
                >
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-container-lowest/95 border border-primary/45 text-[10px] font-mono text-primary whitespace-nowrap shadow-md">
                    <span className="font-semibold">{creature.name}</span>
                    <span className="text-on-surface-variant/75">• {badgeMood}</span>
                  </span>
                </div>

                <button
                  type="button"
                  data-sound="custom"
                  onPointerEnter={() => handleCreatureEnter(idx)}
                  onPointerLeave={() => handleCreatureLeave(idx)}
                  onFocus={() => handleCreatureEnter(idx)}
                  onBlur={() => handleCreatureLeave(idx)}
                  onClick={() => triggerCreatureBounce(idx, 5.4, true)}
                  aria-label={`${creature.name} (${creature.shapeLabel} 3D mascot) — click to bounce and change expression`}
                  className="pointer-events-auto w-[58%] max-w-[100px] aspect-square rounded-full cursor-pointer bg-transparent focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/70"
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Monumental Footer Display Letters directly underneath the 6 creatures (non-interactive) */}
      <div
        aria-label="RABS brand wordmark"
        className="relative z-10 w-full flex items-baseline justify-between px-1 sm:px-3 pointer-events-none select-none"
      >
        {FOOTER_LETTERS.map((item) => (
          <span
            key={item.char}
            className={`font-display uppercase tracking-tight leading-[0.82] text-on-surface/90 ${
              item.isSup
                ? 'text-[10vw] sm:text-[64px] md:text-[84px] lg:text-[104px] self-start pt-1 sm:pt-2'
                : 'text-[21vw] sm:text-[128px] md:text-[168px] lg:text-[204px]'
            }`}
          >
            {item.char}
          </span>
        ))}
      </div>
    </div>
  );
}
