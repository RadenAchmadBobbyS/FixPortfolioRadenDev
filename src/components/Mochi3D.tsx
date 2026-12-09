import { useEffect, useRef, type MutableRefObject } from 'react';
import { useInteractive, type MascotMood } from '../context/InteractiveContext';

interface Mochi3DProps {
  transparentBg?: boolean;
  paused?: boolean;
  showCornerBadge?: boolean;
  showBubble?: boolean;
  className?: string;
  camZRef?: MutableRefObject<number>;
  flightTiltRef?: MutableRefObject<number>;
}

const MOOD_TO_FLOAT: Record<MascotMood, number> = {
  curious: 0,
  focused: 1,
  happy: 2,
  playful: 3,
  wink: 4,
  angry: 5,
  shy: 6,
};

const VERT_SRC = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;

varying vec2 vUv;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uLook;
uniform float uBlink;
uniform float uBounce;
uniform float uMood;
uniform float uTransparent;
uniform float uCamZ;
uniform float uFlightTilt;

mat2 rot2(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

float sdRoundBox(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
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
  bool isAngry = uMood > 4.5 && uMood < 5.5;
  bool isShy = uMood > 5.5;
  bool isPlayful = uMood > 2.5 && uMood < 3.5;

  float bobSpeed = isPlayful ? 3.4 : 2.2;
  float bobAmp = isPlayful ? 0.065 : (isShy ? 0.032 : 0.045);
  float bob = sin(uTime * bobSpeed) * bobAmp + uBounce * 0.14;
  p.y -= bob;

  if (isAngry) {
    // Rapid agitated tremor when angry
    p.x -= sin(uTime * 52.0) * 0.022;
    p.y -= cos(uTime * 61.0) * 0.016;
  } else if (isShy) {
    // Subtle bashful wiggle / head tilt
    p.xy *= rot2(-0.08 + sin(uTime * 4.5) * 0.025);
    p.xz *= rot2(0.14);
    p.yz *= rot2(0.08);
  }

  // Subtle squash and stretch on bounce & breathing
  float breath = sin(uTime * bobSpeed - 0.5) * 0.018;
  float sy = 1.0 + breath + uBounce * 0.10;
  float sxz = 1.0 / sqrt(sy);
  p.y /= sy;
  p.x /= sxz;
  p.z /= sxz;

  // Playful rhythmic head tilt
  if (isPlayful) {
    p.xy *= rot2(sin(uTime * 3.0) * 0.09);
  } else if (uMood < 0.5) {
    // Curious slight inquisitive tilt
    p.xy *= rot2(0.055 + sin(uTime * 1.3) * 0.03);
  }

  // Subtle dynamic bank & forward lean while hopping between Hero card and corner
  if (abs(uFlightTilt) > 0.001) {
    p.xy *= rot2(-uFlightTilt * 0.24);
    p.xz *= rot2(uFlightTilt * 0.16);
  }

  // Yaw and pitch rotation matching screen cursor direction
  p.xz *= rot2(uLook.x);
  p.yz *= rot2(-uLook.y);
  return p;
}

float mapScene(vec3 p) {
  vec3 q = toLocal(p);
  return sdRoundBox(q, vec3(0.46, 0.43, 0.43), 0.34);
}

vec3 calcNormal(vec3 p) {
  vec2 e = vec2(0.0018, -0.0018);
  return normalize(
    e.xyy * mapScene(p + e.xyy) +
    e.yyx * mapScene(p + e.yyx) +
    e.yxy * mapScene(p + e.yxy) +
    e.xxx * mapScene(p + e.xxx)
  );
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution) / min(uResolution.x, uResolution.y);

  bool isCurious = uMood < 0.5;
  bool isFocused = uMood > 0.5 && uMood < 1.5;
  bool isHappy = uMood > 1.5 && uMood < 2.5;
  bool isPlayful = uMood > 2.5 && uMood < 3.5;
  bool isWink = uMood > 3.5 && uMood < 4.5;
  bool isAngry = uMood > 4.5 && uMood < 5.5;
  bool isShy = uMood > 5.5;

  // Warm dark studio backdrop when docked in card (#140F0E -> #29201D)
  vec3 bgCol = vec3(0.0);
  if (uTransparent < 0.5) {
    float bgGlow = exp(-dot(uv - vec2(-0.04, 0.05), uv - vec2(-0.04, 0.05)) * 2.4);
    vec3 bgOuter = vec3(0.078, 0.059, 0.055);
    vec3 bgInner = vec3(0.175, 0.130, 0.115);
    if (isHappy || isPlayful) {
      bgInner += vec3(0.04, 0.018, 0.01);
    } else if (isShy) {
      bgInner += vec3(0.05, 0.018, 0.015);
    } else if (isAngry) {
      bgInner += vec3(0.08, 0.01, 0.01);
    }
    bgCol = mix(bgOuter, bgInner, bgGlow);

    vec2 shadowUv = (uv - vec2(0.0, -0.25)) * vec2(1.95, 6.8);
    float shadowDist = length(shadowUv);
    float floorShadow = exp(-shadowDist * shadowDist * 3.8) * (0.76 - uBounce * 0.24);
    bgCol *= (1.0 - floorShadow);
  }

  // Camera setup (zooms smoothly between docked card distance and floating corner)
  float camZ = uCamZ;
  vec3 ro = vec3(0.0, -0.02, camZ);
  vec3 rd = normalize(vec3(uv, -1.65));

  float t = 0.0;
  float d = 0.0;
  bool hit = false;

  for (int i = 0; i < 64; i++) {
    vec3 p = ro + rd * t;
    d = mapScene(p);
    if (d < 0.0012) {
      hit = true;
      break;
    }
    if (t > 9.5) break;
    t += d;
  }

  vec3 col = bgCol;
  float outAlpha = uTransparent > 0.5 ? 0.0 : 1.0;

  if (hit) {
    vec3 p = ro + rd * t;
    vec3 n = calcNormal(p);
    vec3 v = -rd;
    vec3 q = toLocal(p);

    vec3 keyDir = normalize(vec3(-0.62, 0.72, 0.80));
    vec3 fillDir = normalize(vec3(0.75, -0.30, 0.45));

    float diffKey = max(dot(n, keyDir), 0.0);
    float diffFill = max(dot(n, fillDir), 0.0);

    vec3 halfVec = normalize(keyDir + v);
    float specBroad = pow(max(dot(n, halfVec), 0.0), 16.0);
    float specTight = pow(max(dot(n, halfVec), 0.0), 54.0);
    float fresnel = pow(1.0 - max(dot(n, v), 0.0), 3.0);

    // Warm espresso-charcoal body, shifting subtly reddish when ANGRY
    vec3 baseBody = isAngry
      ? vec3(0.215, 0.082, 0.074)
      : vec3(0.118, 0.088, 0.078);
    vec3 rimCol = isAngry
      ? vec3(0.92, 0.20, 0.16)
      : vec3(0.24, 0.11, 0.065);

    vec3 bodyCol = baseBody;
    bodyCol += (isAngry ? vec3(0.32, 0.17, 0.15) : vec3(0.28, 0.22, 0.19)) * pow(diffKey, 1.35);
    bodyCol += (isAngry ? vec3(0.16, 0.04, 0.03) : vec3(0.10, 0.045, 0.025)) * diffFill;
    bodyCol += vec3(0.24, 0.19, 0.16) * specBroad;
    bodyCol += vec3(0.18, 0.14, 0.12) * specTight;
    bodyCol += rimCol * fresnel;

    float bottomAo = smoothstep(-0.85, -0.25, q.y);
    bodyCol *= mix(0.55, 1.0, bottomAo);

    // Facial expressions & blush on front face
    if (q.z > 0.25) {
      vec2 gazeOffset = vec2(uLook.x * 0.022, -uLook.y * 0.016);
      vec2 leftCenter = vec2(-0.19, -0.05) + gazeOffset;
      vec2 rightCenter = vec2(0.19, -0.05) + gazeOffset;

      // Cheek blush for Happy, Playful, Wink, Shy (strong rosy blush), and flushed red for Angry
      if (isHappy || isPlayful || isWink || isShy || isAngry) {
        vec2 blushL = leftCenter + vec2(-0.078, -0.115);
        vec2 blushR = rightCenter + vec2(0.078, -0.115);
        float bL = exp(-dot(q.xy - blushL, q.xy - blushL) * (isShy ? 72.0 : 105.0));
        float bR = exp(-dot(q.xy - blushR, q.xy - blushR) * (isShy ? 72.0 : 105.0));
        float blushStrength = isShy ? 0.52 : (isHappy ? 0.34 : (isAngry ? 0.40 : 0.26));
        if (isWink) bR *= 0.4;
        vec3 blushCol = isAngry
          ? vec3(0.88, 0.18, 0.15)
          : (isShy ? vec3(0.98, 0.48, 0.34) : vec3(0.92, 0.41, 0.22));
        bodyCol = mix(bodyCol, blushCol, clamp((bL + bR) * blushStrength, 0.0, 0.62));
      }

      float eyeHalfH = max(0.004, 0.068 * uBlink);
      float eyeR = 0.044;
      float dEye = 1.0;
      float dBrow = 1.0;
      vec3 eyeCol = vec3(0.98, 0.94, 0.92);
      vec3 browCol = vec3(0.96, 0.84, 0.78);

      if (isCurious) {
        // Mood 0: CURIOUS (wide glossy eyes + slightly raised curious brows)
        float dEyeL = sdCapsule2D(q.xy - leftCenter, vec2(0.0, -eyeHalfH * 1.04), vec2(0.0, eyeHalfH * 1.04), eyeR);
        float dEyeR = sdCapsule2D(q.xy - rightCenter, vec2(0.0, -eyeHalfH * 0.96), vec2(0.0, eyeHalfH * 0.96), eyeR * 0.96);
        dEye = min(dEyeL, dEyeR);

        // Subtle high curious brow on left eye
        float dBrowL = sdCapsule2D(q.xy - (leftCenter + vec2(0.0, 0.155)), vec2(-0.045, -0.008), vec2(0.045, 0.012), 0.013);
        dBrow = dBrowL;

        float eyeGrad = smoothstep(-0.15, 0.06, q.y);
        eyeCol = mix(vec3(0.95, 0.78, 0.72), vec3(0.99, 0.95, 0.93), eyeGrad);
        float glintL = exp(-dot(q.xy - (leftCenter + vec2(-0.014, 0.036)), q.xy - (leftCenter + vec2(-0.014, 0.036))) * 2200.0);
        float glintR = exp(-dot(q.xy - (rightCenter + vec2(-0.014, 0.032)), q.xy - (rightCenter + vec2(-0.014, 0.032))) * 2200.0);
        eyeCol += vec3(0.08, 0.07, 0.06) * (glintL + glintR);
      } else if (isFocused) {
        // Mood 1: FOCUSED (mata menyipit & alis datar serius)
        float sqH = max(0.003, 0.022 * uBlink);
        float dEyeL = sdCapsule2D(q.xy - (leftCenter + vec2(0.0, -0.012)), vec2(-0.048, 0.0), vec2(0.048, 0.0), 0.024 * max(0.25, uBlink));
        float dEyeR = sdCapsule2D(q.xy - (rightCenter + vec2(0.0, -0.012)), vec2(-0.048, 0.0), vec2(0.048, 0.0), 0.024 * max(0.25, uBlink));
        dEye = min(dEyeL, dEyeR);

        // Straight focused eyebrows
        float dBrowL = sdCapsule2D(q.xy - (leftCenter + vec2(0.0, 0.072)), vec2(-0.058, 0.006), vec2(0.055, -0.008), 0.016);
        float dBrowR = sdCapsule2D(q.xy - (rightCenter + vec2(0.0, 0.072)), vec2(-0.055, -0.008), vec2(0.058, 0.006), 0.016);
        dBrow = min(dBrowL, dBrowR);
        browCol = vec3(1.0, 0.71, 0.61); // #FFB59C peach brow accent
        eyeCol = mix(vec3(0.95, 0.78, 0.72), vec3(1.0, 0.94, 0.91), sqH * 10.0);
      } else if (isHappy) {
        // Mood 2: HAPPY (^ ^ cheerful arch eyes)
        float dEyeL = sdArch2D(q.xy - (leftCenter + vec2(0.0, -0.025)), 0.068, 0.022);
        float dEyeR = sdArch2D(q.xy - (rightCenter + vec2(0.0, -0.025)), 0.068, 0.022);
        dEye = min(dEyeL, dEyeR);
        eyeCol = vec3(1.0, 0.89, 0.84);
      } else if (isPlayful) {
        // Mood 3: PLAYFUL (lively wide sparkle eyes + cheerful asymmetric arch/pill)
        float dEyeL = sdCapsule2D(q.xy - leftCenter, vec2(0.0, -eyeHalfH * 0.95), vec2(0.0, eyeHalfH * 0.95), eyeR * 1.05);
        float dEyeR = sdArch2D(q.xy - (rightCenter + vec2(0.0, -0.022)), 0.066, 0.021);
        dEye = min(dEyeL, dEyeR);
        float glintL1 = exp(-dot(q.xy - (leftCenter + vec2(-0.014, 0.036)), q.xy - (leftCenter + vec2(-0.014, 0.036))) * 1800.0);
        float glintL2 = exp(-dot(q.xy - (leftCenter + vec2(0.016, -0.024)), q.xy - (leftCenter + vec2(0.016, -0.024))) * 2600.0);
        eyeCol = vec3(1.0, 0.86, 0.79) + vec3(0.12) * (glintL1 + glintL2);
      } else if (isWink) {
        // Mood 4: WINK (^ left wink + glossy right eye)
        float dEyeL = sdArch2D(q.xy - (leftCenter + vec2(0.0, -0.022)), 0.066, 0.021);
        float dEyeR = sdCapsule2D(q.xy - rightCenter, vec2(0.0, -eyeHalfH), vec2(0.0, eyeHalfH), eyeR);
        dEye = min(dEyeL, dEyeR);
        float glintR = exp(-dot(q.xy - (rightCenter + vec2(-0.014, 0.032)), q.xy - (rightCenter + vec2(-0.014, 0.032))) * 2200.0);
        eyeCol = mix(vec3(0.95, 0.78, 0.72), vec3(0.99, 0.93, 0.90), smoothstep(-0.15, 0.06, q.y));
        eyeCol += vec3(0.06, 0.05, 0.04) * glintR;
      } else if (isShy) {
        // Mood 6: SHY (bashful downcast curved eyes + soft raised inner brows + little shy blush lines)
        vec2 shyLook = vec2(-0.025, -0.02);
        float dEyeL = sdArch2D((q.xy - (leftCenter + shyLook)) * vec2(1.0, -1.0) + vec2(0.0, 0.02), 0.056, 0.018);
        float dEyeR = sdArch2D((q.xy - (rightCenter + shyLook)) * vec2(1.0, -1.0) + vec2(0.0, 0.02), 0.056, 0.018);
        dEye = min(dEyeL, dEyeR);

        // Soft upturned bashful brows
        float dBrowL = sdCapsule2D(q.xy - (leftCenter + vec2(0.0, 0.095)), vec2(-0.048, -0.014), vec2(0.044, 0.014), 0.013);
        float dBrowR = sdCapsule2D(q.xy - (rightCenter + vec2(0.0, 0.095)), vec2(-0.044, 0.014), vec2(0.048, -0.014), 0.013);
        dBrow = min(dBrowL, dBrowR);

        eyeCol = vec3(1.0, 0.88, 0.84);
        browCol = vec3(1.0, 0.71, 0.61);
      } else {
        // Mood 5: ANGRY (mata merah menyala + alis menukik tajam)
        float angH = max(0.004, 0.042 * uBlink);
        float dEyeL = sdCapsule2D(q.xy - (leftCenter + vec2(0.0, -0.015)), vec2(-0.022, angH * 0.45), vec2(0.024, -angH * 0.35), 0.034);
        float dEyeR = sdCapsule2D(q.xy - (rightCenter + vec2(0.0, -0.015)), vec2(-0.024, -angH * 0.35), vec2(0.022, angH * 0.45), 0.034);
        dEye = min(dEyeL, dEyeR);

        // Furrowed V-shaped eyebrows
        float dBrowL = sdCapsule2D(q.xy - (leftCenter + vec2(0.01, 0.088)), vec2(-0.065, 0.038), vec2(0.062, -0.026), 0.019);
        float dBrowR = sdCapsule2D(q.xy - (rightCenter + vec2(-0.01, 0.088)), vec2(-0.062, -0.026), vec2(0.065, 0.038), 0.019);
        dBrow = min(dBrowL, dBrowR);

        eyeCol = vec3(1.0, 0.26, 0.20);
        browCol = vec3(1.0, 0.42, 0.34);
      }

      float eyeMask = smoothstep(0.005, -0.004, dEye);
      float browMask = smoothstep(0.005, -0.004, dBrow);
      bodyCol = mix(bodyCol, eyeCol, eyeMask);
      bodyCol = mix(bodyCol, browCol, browMask);
    }

    if (uTransparent > 0.5) {
      float edgeAlpha = smoothstep(0.0, 0.14, max(dot(n, v), 0.0));
      col = bodyCol;
      outAlpha = mix(0.2, 1.0, edgeAlpha);
    } else {
      float rimFade = smoothstep(0.0, 0.18, max(dot(n, v), 0.0));
      col = mix(bgCol, bodyCol, mix(0.65, 1.0, rimFade));
      outAlpha = 1.0;
    }
  }

  // Orbiting 3D peach/terracotta particles for HAPPY mood
  if (isHappy) {
    float bobY = sin(uTime * 2.2) * 0.045 + uBounce * 0.14;
    for (int k = 0; k < 6; k++) {
      float fk = float(k);
      float ang = uTime * 1.85 + fk * 1.04719755;
      float orbitR = 1.02 + 0.10 * sin(fk * 2.1 + uTime * 1.4);
      vec3 pOrb = vec3(
        cos(ang) * orbitR,
        bobY + sin(ang * 1.5 + fk) * 0.38,
        sin(ang) * orbitR * 0.85
      );
      float tOrb = dot(pOrb - ro, rd);
      if (tOrb > 0.0 && (!hit || tOrb < t + 0.02)) {
        vec3 closest = ro + rd * tOrb;
        float distP = length(pOrb - closest);
        float pSize = 0.036 + 0.012 * sin(uTime * 4.0 + fk);
        float glow = smoothstep(pSize * 1.6, pSize * 0.35, distP);
        if (glow > 0.01) {
          vec3 pCol = mod(fk, 2.0) < 0.5
            ? vec3(1.0, 0.71, 0.61)   // #FFB59C peach
            : vec3(0.925, 0.412, 0.22); // #EC6938 terracotta
          col = mix(col, pCol, glow * 0.95);
          if (uTransparent > 0.5) {
            outAlpha = max(outAlpha, glow * 0.92);
          }
        }
      }
    }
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

export function Mochi3D({
  transparentBg = false,
  paused = false,
  showCornerBadge = true,
  showBubble = true,
  className = '',
  camZRef,
  flightTiltRef,
}: Mochi3DProps) {
  const {
    mood,
    moodLabel,
    bubbleText,
    bubbleVisible,
    pulseCount,
    setMascotHovered,
    handleMascotClick,
  } = useInteractive();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerTargetRef = useRef({ x: 0.0, y: 0.0, active: false });
  const bounceVelRef = useRef(0);
  const bouncePosRef = useRef(0);
  const blinkForceRef = useRef(0);
  const moodRef = useRef(MOOD_TO_FLOAT[mood]);
  const transparentRef = useRef(transparentBg ? 1.0 : 0.0);
  const pausedRef = useRef(paused);

  moodRef.current = MOOD_TO_FLOAT[mood];
  transparentRef.current = transparentBg ? 1.0 : 0.0;
  pausedRef.current = paused;

  // Trigger bounce & blink on click/wink pulses
  useEffect(() => {
    if (pulseCount > 0) {
      bounceVelRef.current = 4.8;
      blinkForceRef.current = 1.0;
    }
  }, [pulseCount]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      antialias: true,
      alpha: transparentBg,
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
    const uRes = gl.getUniformLocation(prog, 'uResolution');
    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uLook = gl.getUniformLocation(prog, 'uLook');
    const uBlink = gl.getUniformLocation(prog, 'uBlink');
    const uBounce = gl.getUniformLocation(prog, 'uBounce');
    const uMood = gl.getUniformLocation(prog, 'uMood');
    const uTransparent = gl.getUniformLocation(prog, 'uTransparent');
    const uCamZ = gl.getUniformLocation(prog, 'uCamZ');
    const uFlightTilt = gl.getUniformLocation(prog, 'uFlightTilt');

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const onWindowPointerMove = (e: PointerEvent) => {
      if (pausedRef.current) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / 360));
      const ny = Math.max(-1, Math.min(1, (e.clientY - cy) / 280));
      pointerTargetRef.current = {
        x: nx * 0.44,
        y: ny * 0.26,
        active: true,
      };
    };

    const onWindowPointerLeave = () => {
      pointerTargetRef.current.active = false;
    };

    window.addEventListener('pointermove', onWindowPointerMove, {
      passive: true,
    });
    document.addEventListener('mouseleave', onWindowPointerLeave);

    let lookX = 0.0;
    let lookY = 0.0;
    let lastTime = performance.now();
    let rafId = 0;

    const render = (now: number) => {
      rafId = window.requestAnimationFrame(render);
      if (pausedRef.current) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const t = now * 0.001;

      const idleX = Math.sin(t * 0.75) * 0.14;
      const idleY = Math.cos(t * 0.9) * 0.05;
      const targetX = pointerTargetRef.current.active
        ? pointerTargetRef.current.x
        : idleX;
      const targetY = pointerTargetRef.current.active
        ? pointerTargetRef.current.y
        : idleY;

      lookX += (targetX - lookX) * Math.min(1, dt * 7.5);
      lookY += (targetY - lookY) * Math.min(1, dt * 7.5);

      const force = -160 * bouncePosRef.current - 12 * bounceVelRef.current;
      bounceVelRef.current += force * dt;
      bouncePosRef.current += bounceVelRef.current * dt;

      const blinkCycle = t % 3.4;
      let blink = 1.0;
      if (blinkCycle > 3.16) {
        const p = (blinkCycle - 3.16) / 0.24;
        blink = Math.abs(Math.cos(p * Math.PI));
      }
      if (blinkForceRef.current > 0) {
        blinkForceRef.current = Math.max(0, blinkForceRef.current - dt * 5.0);
        blink = Math.min(
          blink,
          Math.abs(Math.cos(blinkForceRef.current * Math.PI))
        );
      }

      gl.viewport(0, 0, canvas.width, canvas.height);
      if (transparentRef.current > 0.5) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }

      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, t);
      gl.uniform2f(uLook, lookX, lookY);
      gl.uniform1f(uBlink, Math.max(0.05, blink));
      gl.uniform1f(uBounce, bouncePosRef.current);
      gl.uniform1f(uMood, moodRef.current);
      gl.uniform1f(uTransparent, transparentRef.current);
      gl.uniform1f(
        uCamZ,
        camZRef ? camZRef.current : transparentRef.current > 0.5 ? 5.15 : 6.2
      );
      gl.uniform1f(uFlightTilt, flightTiltRef ? flightTiltRef.current : 0.0);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', onWindowPointerMove);
      document.removeEventListener('mouseleave', onWindowPointerLeave);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [transparentBg]);

  const isAngry = mood === 'angry';

  return (
    <div
      className="relative w-full h-full"
      onMouseEnter={() => setMascotHovered(true)}
      onMouseLeave={() => setMascotHovered(false)}
    >
      {/* Compact Speech Bubble Popup directly above Mochi */}
      {showBubble && (
        <div
          aria-live="polite"
          className={`pointer-events-none select-none absolute bottom-full right-0 mb-2 z-20 transition-all duration-200 origin-bottom-right ${
            bubbleVisible
              ? 'opacity-100 translate-y-0 scale-100'
              : 'opacity-0 translate-y-1.5 scale-95'
          }`}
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
      )}

      <canvas
        ref={canvasRef}
        data-sound="custom"
        onClick={handleMascotClick}
        aria-label={`Interactive 3D Mochi mascot (${moodLabel} mood) - move pointer to look around or click to interact`}
        className={`w-full h-full block cursor-pointer ${className}`}
      />

      {showCornerBadge && (
        <span
          aria-hidden="true"
          className={`pointer-events-none select-none absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-surface/75 backdrop-blur-xs border text-[10px] font-mono uppercase tracking-wider ${
            isAngry
              ? 'border-error/70 text-error'
              : 'border-outline-variant/70 text-on-surface-variant'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isAngry ? 'bg-error' : 'bg-[#EC6938]'
            }`}
          />
          <span>{moodLabel}</span>
        </span>
      )}
    </div>
  );
}
