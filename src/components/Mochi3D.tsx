import { useEffect, useRef } from "react";

interface Mochi3DProps {
  className?: string;
}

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

vec3 toLocal(vec3 p) {
  float bob = sin(uTime * 2.2) * 0.045 + uBounce * 0.14;
  p.y -= bob;

  // Subtle squash and stretch on bounce & breathing
  float breath = sin(uTime * 2.2 - 0.5) * 0.018;
  float sy = 1.0 + breath + uBounce * 0.10;
  float sxz = 1.0 / sqrt(sy);
  p.y /= sy;
  p.x /= sxz;
  p.z /= sxz;

  // Yaw and pitch rotation
  p.xz *= rot2(-uLook.x);
  p.yz *= rot2(uLook.y);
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

  // Warm dark studio backdrop matching site palette (#140F0E -> #29201D with subtle warm glow)
  float bgGlow = exp(-dot(uv - vec2(-0.04, 0.05), uv - vec2(-0.04, 0.05)) * 2.4);
  vec3 bgOuter = vec3(0.078, 0.059, 0.055);
  vec3 bgInner = vec3(0.175, 0.130, 0.115);
  vec3 bgCol = mix(bgOuter, bgInner, bgGlow);

  // Soft warm studio floor shadow below Mochi
  vec2 shadowUv = (uv - vec2(0.0, -0.25)) * vec2(1.95, 6.8);
  float shadowDist = length(shadowUv);
  float floorShadow = exp(-shadowDist * shadowDist * 3.8) * (0.76 - uBounce * 0.24);
  bgCol *= (1.0 - floorShadow);

  // Camera setup (framed so Mochi sits comfortably smaller with generous margin)
  vec3 ro = vec3(0.0, -0.02, 6.2);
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

  if (hit) {
    vec3 p = ro + rd * t;
    vec3 n = calcNormal(p);
    vec3 v = -rd;
    vec3 q = toLocal(p);

    // Studio key light (top-left-front) + warm terracotta rim light
    vec3 keyDir = normalize(vec3(-0.62, 0.72, 0.80));
    vec3 fillDir = normalize(vec3(0.75, -0.30, 0.45));

    float diffKey = max(dot(n, keyDir), 0.0);
    float diffFill = max(dot(n, fillDir), 0.0);

    vec3 halfVec = normalize(keyDir + v);
    float specBroad = pow(max(dot(n, halfVec), 0.0), 16.0);
    float specTight = pow(max(dot(n, halfVec), 0.0), 54.0);
    float fresnel = pow(1.0 - max(dot(n, v), 0.0), 3.2);

    // Warm espresso-charcoal body shading matching site surface tokens
    vec3 baseBody = vec3(0.118, 0.088, 0.078);
    vec3 bodyCol = baseBody;
    // Warm cream-peach key diffusion
    bodyCol += vec3(0.28, 0.22, 0.19) * pow(diffKey, 1.35);
    // Subtle terracotta fill from right-bottom (#EC6938 tint)
    bodyCol += vec3(0.10, 0.045, 0.025) * diffFill;
    // Soft peach-ivory specular highlights (#FFB59C / #F5EAE6)
    bodyCol += vec3(0.24, 0.19, 0.16) * specBroad;
    bodyCol += vec3(0.18, 0.14, 0.12) * specTight;
    // Warm terracotta-peach rim light
    bodyCol += vec3(0.24, 0.11, 0.065) * fresnel;

    // Ambient grounding near bottom edge
    float bottomAo = smoothstep(-0.85, -0.25, q.y);
    bodyCol *= mix(0.55, 1.0, bottomAo);

    // Two glossy warm-ivory pill eyes (#F5EAE6 / #FFB59C subtle tint)
    if (q.z > 0.25) {
      float eyeHalfH = max(0.004, 0.068 * uBlink);
      float eyeR = 0.044;
      vec2 leftCenter = vec2(-0.19, -0.05);
      vec2 rightCenter = vec2(0.19, -0.05);

      float dEyeL = sdCapsule2D(
        q.xy - leftCenter,
        vec2(0.0, -eyeHalfH),
        vec2(0.0, eyeHalfH),
        eyeR
      );
      float dEyeR = sdCapsule2D(
        q.xy - rightCenter,
        vec2(0.0, -eyeHalfH),
        vec2(0.0, eyeHalfH),
        eyeR
      );
      float dEye = min(dEyeL, dEyeR);
      float eyeMask = smoothstep(0.005, -0.004, dEye);

      // Warm cream-ivory vertical gloss inside each eye pill
      float eyeGrad = smoothstep(-0.15, 0.06, q.y);
      vec3 eyeCol = mix(vec3(0.95, 0.78, 0.72), vec3(0.98, 0.94, 0.92), eyeGrad);
      float glintL = exp(-dot(q.xy - (leftCenter + vec2(-0.014, 0.032)), q.xy - (leftCenter + vec2(-0.014, 0.032))) * 2200.0);
      float glintR = exp(-dot(q.xy - (rightCenter + vec2(-0.014, 0.032)), q.xy - (rightCenter + vec2(-0.014, 0.032))) * 2200.0);
      eyeCol += vec3(0.06, 0.05, 0.04) * (glintL + glintR);

      bodyCol = mix(bodyCol, eyeCol, eyeMask);
    }

    // Subtle edge AA blend
    float rimFade = smoothstep(0.0, 0.18, max(dot(n, v), 0.0));
    col = mix(bgCol, bodyCol, mix(0.65, 1.0, rimFade));
  }

  // Slight filmic gamma adjustment
  col = pow(max(col, 0.0), vec3(0.95));
  gl_FragColor = vec4(col, 1.0);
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

export function Mochi3D({ className = "" }: Mochi3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerTargetRef = useRef({ x: 0.28, y: -0.04, active: false });
  const bounceVelRef = useRef(0);
  const bouncePosRef = useRef(0);
  const blinkForceRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });

    if (!gl) {
      return;
    }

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

    const aPos = gl.getAttribLocation(prog, "aPos");
    const uRes = gl.getUniformLocation(prog, "uResolution");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uLook = gl.getUniformLocation(prog, "uLook");
    const uBlink = gl.getUniformLocation(prog, "uBlink");
    const uBounce = gl.getUniformLocation(prog, "uBounce");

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
      const rect = canvas.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / 360));
      const ny = Math.max(-1, Math.min(1, (e.clientY - cy) / 280));
      pointerTargetRef.current = {
        x: 0.12 + nx * 0.42,
        y: -0.02 + ny * 0.24,
        active: true,
      };
    };

    window.addEventListener("pointermove", onWindowPointerMove, { passive: true });

    let lookX = 0.28;
    let lookY = -0.04;
    let lastTime = performance.now();
    let rafId = 0;

    const render = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const t = now * 0.001;

      // Idle organic look motion blended with pointer tracking
      const idleX = 0.26 + Math.sin(t * 0.75) * 0.14;
      const idleY = -0.04 + Math.cos(t * 0.9) * 0.05;
      const targetX = pointerTargetRef.current.active
        ? pointerTargetRef.current.x
        : idleX;
      const targetY = pointerTargetRef.current.active
        ? pointerTargetRef.current.y
        : idleY;

      lookX += (targetX - lookX) * Math.min(1, dt * 6.5);
      lookY += (targetY - lookY) * Math.min(1, dt * 6.5);

      // Spring physics for click bounce
      const force = -160 * bouncePosRef.current - 12 * bounceVelRef.current;
      bounceVelRef.current += force * dt;
      bouncePosRef.current += bounceVelRef.current * dt;

      // Periodic natural blinking every ~3.4s
      const blinkCycle = t % 3.4;
      let blink = 1.0;
      if (blinkCycle > 3.16) {
        const p = (blinkCycle - 3.16) / 0.24;
        blink = Math.abs(Math.cos(p * Math.PI));
      }
      if (blinkForceRef.current > 0) {
        blinkForceRef.current = Math.max(0, blinkForceRef.current - dt * 5.0);
        blink = Math.min(blink, Math.abs(Math.cos(blinkForceRef.current * Math.PI)));
      }

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, t);
      gl.uniform2f(uLook, lookX, lookY);
      gl.uniform1f(uBlink, Math.max(0.05, blink));
      gl.uniform1f(uBounce, bouncePosRef.current);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("pointermove", onWindowPointerMove);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  const triggerBounce = () => {
    bounceVelRef.current = 4.6;
    blinkForceRef.current = 1.0;
  };

  return (
    <canvas
      ref={canvasRef}
      onClick={triggerBounce}
      aria-label="Interactive 3D Mochi character - move pointer to look around or click to bounce"
      className={`w-full h-full block cursor-pointer ${className}`}
    />
  );
}
