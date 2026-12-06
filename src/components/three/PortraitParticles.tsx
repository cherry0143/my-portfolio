"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useSceneStore } from "@/lib/scene-store";
import {
  PORTRAIT_ASPECT, PORTRAIT_SOURCE, usePortraitStore,
} from "@/lib/portrait-state";

const TRAIL_COUNT = 8;
const DISTURB_W = 96;
const DISTURB_H = 128;
const vertexShader = /* glsl */ `
  attribute vec3 aColor;
  attribute vec3 aDetail;
  attribute float aOpacity;
  uniform float uTime, uHeight, uDpr, uStep, uScroll, uActive, uGather, uAspect;
  uniform vec2 uOrigin, uPointer, uVelocity, uParallax, uGatherOrigin;
  uniform vec4 uTrail[8];
  uniform sampler2D uDisturbMap;
  varying vec3 vColor;
  varying float vAlpha, vEnergy;

  void main() {
    vec3 p = position;
    vec2 offset = vec2(0.0);
    // Hover restores only the source pixels underneath the pointer, with a
    // feathered edge. A short trail keeps the reveal from snapping on movement.
    vec2 d = p.xy - uPointer;
    float radius = 0.13 + min(length(uVelocity) * 0.018, 0.035);
    float reveal = (1.0 - smoothstep(radius * 0.5, radius, length(d))) * uActive;
    for (int i = 0; i < 8; i++) {
      vec2 delta = p.xy - uTrail[i].xy;
      float age = max(0.0, uTime - uTrail[i].z);
      float recovery = exp(-age * 3.6);
      float local = (1.0 - smoothstep(0.045, 0.11, length(delta))) * recovery;
      reveal = max(reveal, local * min(1.0, uTrail[i].w));
    }
    // Click triggers a graceful fluid ripple followed by a sweeping gather
    // wavefront from the click origin, settling into a slow-mo water-fluid portrait.
    vec2 fromClick = position.xy - uGatherOrigin;
    float clickDist = length(fromClick);
    vec2 radialDir = clickDist > 0.001
      ? fromClick / clickDist
      : vec2(cos(aDetail.x * 6.283185), sin(aDetail.x * 6.283185));
    vec2 tangentDir = vec2(-radialDir.y, radialDir.x);

    float delay = 0.14 + min(clickDist * 0.44, 0.44);
    float gathered = smoothstep(delay, delay + 0.42, uGather);
    float scatter = 1.0 - max(reveal, gathered);

    // Soft fluid expansion wave on click before each ring locks in.
    float shockWave = uGather > 0.001
      ? exp(-pow((clickDist - uGather * 1.42) * 3.8, 2.0)) * (1.0 - smoothstep(0.45, 0.9, uGather))
      : 0.0;
    float edgeGlow = 4.0 * gathered * (1.0 - gathered);

    // Aesthetic fluid curl field for both resting dispersion and cursor scattering.
    float driftDir = aDetail.y > 0.5 ? 1.0 : -1.0;
    float curlA = sin(position.y * 8.5 + uTime * 0.55 + aDetail.x * 3.14);
    float curlB = cos(position.x * 8.5 - uTime * 0.48 + aDetail.y * 3.14);
    vec2 curlFlow = vec2(curlA, curlB);

    // Post-reveal persistent paint disturbance: brushing over the photo scatters
    // particles like disturbed wet paint and keeps them scattered until the cursor
    // leaves, then gathers all disturbed particles back together in slow motion.
    vec2 paintUv = clamp(vec2(position.x / uAspect + 0.5, 0.5 - position.y), 0.0, 1.0);
    vec4 paintSample = texture2D(uDisturbMap, paintUv);
    float paintAmt = smoothstep(0.0, 1.0, paintSample.r);
    vec2 paintDir = (paintSample.gb - 0.5) * 2.0;
    float postScatter = gathered * paintAmt;

    // Aesthetic scattered resting state (silky fluid mist around the silhouette).
    float scatterAngle = aDetail.x * 6.283185 + uTime * (0.2 + aDetail.y * 0.22) * driftDir;
    float scatterRadius = (0.042 + aDetail.y * 0.13) * (1.0 - aDetail.z * 0.34);
    offset += (vec2(cos(scatterAngle), sin(scatterAngle)) * 0.72 + curlFlow * 0.45) * scatterRadius * scatter;
    offset += (radialDir * (0.055 + aDetail.y * 0.075) + tangentDir * (0.05 * driftDir) + curlFlow * 0.035) * shockWave;
    offset += (tangentDir * (0.026 * driftDir) + curlFlow * 0.014) * edgeGlow;

    // Paint-disturbance scatter: particles disperse everywhere along the stroke
    // with multi-directional mist and harmonic fluid curls (no empty cursor hole).
    float mistAngle = aDetail.x * 6.283185 + uTime * 0.72 * driftDir + paintUv.x * 5.0 + paintUv.y * 5.0;
    vec2 isotropicMist = vec2(cos(mistAngle), sin(mistAngle)) * (0.042 + aDetail.y * 0.135);
    vec2 paintStreak = paintDir * (0.045 + aDetail.y * 0.095);
    vec2 paintCurl = curlFlow * (0.032 + aDetail.x * 0.038);
    offset += (isotropicMist + paintStreak + paintCurl) * postScatter;

    // Very slow-motion water-fluid wavy motion on the revealed portrait.
    float dissolve = smoothstep(aDetail.x * 0.27, 0.7 + aDetail.x * 0.3, uScroll);
    float fluidMask = gathered * (1.0 - dissolve);
    float w1 = sin(position.y * 7.2 - uTime * 0.46 + position.x * 2.8);
    float w2 = cos(position.x * 6.0 + uTime * 0.34 - position.y * 3.6);
    float w3 = sin((position.x - position.y) * 9.5 + uTime * 0.26);
    float faceCalm = 1.0 - aDetail.z * 0.42;
    vec2 waterWave = vec2(
      w1 * 0.0044 + w3 * 0.0022,
      w2 * 0.0038 - w3 * 0.0018
    ) * faceCalm * fluidMask;
    offset += waterWave;

    p.xy += offset;
    p.xy += uParallax * p.z * 0.018 * max(scatter, postScatter);
    p.xy += vec2(sin(uTime * 0.5 + aDetail.x * 6.28), cos(uTime * 0.38 + aDetail.x * 6.28))
      * 0.0035 * (1.0 - aDetail.z * 0.5) * scatter;

    // A staggered, reversible flow from the silhouette into the core atmosphere.
    float angle = aDetail.x * 6.283 + uScroll * 1.6;
    p.x += (cos(angle) * (0.15 + aDetail.y * 0.32) - position.x * 0.65) * dissolve;
    p.y += (0.16 + aDetail.y * 0.5 + sin(angle) * 0.14) * dissolve;
    p.z += dissolve * aDetail.y * 0.4 + (scatter + shockWave + postScatter) * 0.03 + (w1 + w2) * 0.012 * fluidMask;

    vec2 screen = uOrigin + p.xy * uHeight;
    gl_Position = projectionMatrix * vec4(screen, p.z * 20.0, 1.0);
    gl_PointSize = min(10.0, uStep * uHeight * uDpr * (1.95 + aDetail.y * 0.14)
      * (mix(1.0, 0.64, scatter) * mix(1.0, 0.72, postScatter) + shockWave * 0.28 + edgeGlow * 0.25)
      * (1.0 - dissolve * 0.45));
    float causticShimmer = max(0.0, w1 * w2) * 0.16 * fluidMask;
    vColor = aColor;
    vEnergy = min(dissolve * 0.8 + scatter * 0.42 + shockWave * 0.68 + edgeGlow * 0.65 + postScatter * 0.56 + causticShimmer, 1.0);
    vAlpha = aOpacity * (1.0 - smoothstep(0.82, 1.0, 0.5 - position.y))
      * mix(1.0, 0.72, scatter)
      * mix(1.0, 0.8, postScatter)
      * (1.0 - smoothstep(0.45, 1.0, uScroll))
      * (1.0 - dissolve * 0.32);
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha, vEnergy;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    float alpha = (1.0 - smoothstep(0.36, 0.5, r)) * vAlpha;
    if (alpha < 0.015) discard;
    vec3 accent = mix(vec3(0.04, 0.58, 0.72), vec3(0.3, 0.15, 0.65), step(0.55, vColor.b));
    gl_FragColor = vec4(mix(vColor, accent, vEnergy * 0.34) + accent * vEnergy * 0.12, alpha);
    #include <colorspace_fragment>
  }
`;

type Pass = {
  scene: THREE.Scene;
  camera: THREE.OrthographicCamera;
  backdrop: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  points: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial> | null;
  rect: DOMRect;
  hero: DOMRect;
  visible: boolean;
  active: boolean;
  pointer: THREE.Vector2;
  velocity: THREE.Vector2;
  lastPointerTime: number;
  lastTrailTime: number;
  trailIndex: number;
  time: number;
  contextLost: boolean;
  gatherStarted: number | null;
  originalVisible: boolean;
  prevPointer: THREE.Vector2;
  hasPrevPointer: boolean;
  disturbR: Float32Array;
  disturbVx: Float32Array;
  disturbVy: Float32Array;
  disturbData: Uint8Array;
  disturbTexture: THREE.DataTexture;
  hasDisturbance: boolean;
};

// A second render pass on the EXISTING renderer, not another WebGL canvas.
// The core's camera, materials, animation timeline and postprocessing stay intact.
export function PortraitParticles() {
  const element = usePortraitStore((state) => state.element);
  const reduced = useSceneStore((state) => state.reducedMotion);
  const { gl } = useThree();
  const passRef = useRef<Pass | null>(null);

  useEffect(() => {
    if (!element) return;
    let cancelled = false;
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(0, 1, 1, 0, -100, 100);
    const backdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ color: "#050505", transparent: true, depthWrite: false, toneMapped: false }),
    );
    backdrop.position.z = -50;
    backdrop.renderOrder = -1;
    backdrop.frustumCulled = false;
    scene.add(backdrop);
    const heroElement = element.closest<HTMLElement>(".hero-section")!;
    const totalTexels = DISTURB_W * DISTURB_H;
    const disturbR = new Float32Array(totalTexels);
    const disturbVx = new Float32Array(totalTexels);
    const disturbVy = new Float32Array(totalTexels);
    const disturbData = new Uint8Array(totalTexels * 4);
    for (let i = 0; i < totalTexels; i++) {
      const o = i * 4;
      disturbData[o] = 0;
      disturbData[o + 1] = 128;
      disturbData[o + 2] = 128;
      disturbData[o + 3] = 255;
    }
    const disturbTexture = new THREE.DataTexture(
      disturbData,
      DISTURB_W,
      DISTURB_H,
      THREE.RGBAFormat,
      THREE.UnsignedByteType,
    );
    disturbTexture.minFilter = THREE.LinearFilter;
    disturbTexture.magFilter = THREE.LinearFilter;
    disturbTexture.wrapS = THREE.ClampToEdgeWrapping;
    disturbTexture.wrapT = THREE.ClampToEdgeWrapping;
    disturbTexture.flipY = false;
    disturbTexture.generateMipmaps = false;
    disturbTexture.needsUpdate = true;

    const pass: Pass = {
      scene, camera, backdrop, points: null,
      rect: element.getBoundingClientRect(), hero: heroElement.getBoundingClientRect(),
      visible: true, active: false, pointer: new THREE.Vector2(0, 0),
      velocity: new THREE.Vector2(), lastPointerTime: 0, lastTrailTime: 0,
      trailIndex: 0, time: 0, contextLost: false, gatherStarted: null, originalVisible: false,
      prevPointer: new THREE.Vector2(0, 0), hasPrevPointer: false,
      disturbR, disturbVx, disturbVy, disturbData, disturbTexture, hasDisturbance: false,
    };
    passRef.current = pass;
    usePortraitStore.getState().setReady(false);
    usePortraitStore.getState().setPhase("scattered");

    const measure = () => {
      pass.rect = element.getBoundingClientRect();
      pass.hero = heroElement.getBoundingClientRect();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    observer.observe(heroElement);
    const intersection = new IntersectionObserver(([entry]) => {
      pass.visible = entry.isIntersecting;
      if (!pass.visible) pass.active = false;
    }, { rootMargin: "100px" });
    intersection.observe(heroElement);
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);

    const move = (event: PointerEvent) => {
      if (reduced) return;
      const rect = pass.rect;
      const x = (event.clientX - rect.left - rect.width / 2) / rect.height;
      const y = (rect.top + rect.height / 2 - event.clientY) / rect.height;
      const now = performance.now();
      const dt = Math.max(0.016, (now - pass.lastPointerTime) / 1000);
      if (pass.active) {
        pass.velocity.set((x - pass.pointer.x) / dt, (y - pass.pointer.y) / dt).clampLength(0, 2.5);
      }
      pass.pointer.set(x, y);
      if (!pass.active && pass.points) pass.points.material.uniforms.uPointer.value.copy(pass.pointer);
      pass.active = true;
      pass.lastPointerTime = now;
    };
    const leave = () => {
      pass.active = false;
      pass.hasPrevPointer = false;
    };
    const gather = (event: MouseEvent) => {
      if (reduced || !pass.points || pass.gatherStarted !== null) return;
      const rect = pass.rect;
      // Keyboard activation starts at the face, pointer activation at the cursor.
      const x = event.detail === 0 ? 0 : (event.clientX - rect.left - rect.width / 2) / rect.height;
      const y = event.detail === 0 ? 0.16 : (rect.top + rect.height / 2 - event.clientY) / rect.height;
      pass.points.material.uniforms.uGatherOrigin.value.set(x, y);
      pass.gatherStarted = pass.time;
      usePortraitStore.getState().setPhase("gathering");
    };
    const keydown = (event: KeyboardEvent) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      element.click();
    };
    const endTouch = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") leave();
    };
    const lost = () => {
      pass.contextLost = true;
      usePortraitStore.getState().setReady(false);
    };
    const restored = () => { pass.contextLost = false; };
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerenter", move);
    element.addEventListener("pointerdown", move);
    element.addEventListener("pointerleave", leave);
    element.addEventListener("pointercancel", leave);
    element.addEventListener("pointerup", endTouch);
    element.addEventListener("blur", leave);
    element.addEventListener("click", gather);
    element.addEventListener("keydown", keydown);
    gl.domElement.addEventListener("webglcontextlost", lost);
    gl.domElement.addEventListener("webglcontextrestored", restored);

    const img = new window.Image();
    img.onload = () => {
      if (cancelled || reduced) return;
      try {
        const columns = window.matchMedia("(pointer: coarse), (max-width: 767px)").matches ? 220 : 340;
        const rows = Math.round(columns / PORTRAIT_ASPECT);
        const sample = document.createElement("canvas");
        sample.width = columns;
        sample.height = rows;
        const ctx = sample.getContext("2d", { willReadFrequently: true });
        if (!ctx) return;
        // Sample the supplied alpha channel; no invented silhouette or face.
        ctx.drawImage(img, 0, 0, columns, rows);
        const pixels = ctx.getImageData(0, 0, columns, rows).data;
        const positions: number[] = [];
        const colors: number[] = [];
        const details: number[] = [];
        const opacities: number[] = [];
        const color = new THREE.Color();
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < columns; x++) {
            const i = (y * columns + x) * 4;
            if (pixels[i + 3] < 16) continue;
            const u = (x + 0.5) / columns;
            const v = (y + 0.5) / rows;
            const focus = Math.exp(-((u - 0.53) ** 2 / 0.045 + (v - 0.34) ** 2 / 0.065));
            const seed = ((x * 374761 + y * 668265) % 65521) / 65521;
            positions.push((u - 0.5) * PORTRAIT_ASPECT, 0.5 - v, focus * 0.65 + seed * 0.12);
            color.setRGB(pixels[i] / 255, pixels[i + 1] / 255, pixels[i + 2] / 255, THREE.SRGBColorSpace);
            colors.push(color.r, color.g, color.b);
            opacities.push(pixels[i + 3] / 255);
            details.push(seed, ((x * 127 + y * 311) % 997) / 997, focus);
          }
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
        geometry.setAttribute("aColor", new THREE.Float32BufferAttribute(colors, 3));
        geometry.setAttribute("aDetail", new THREE.Float32BufferAttribute(details, 3));
        geometry.setAttribute("aOpacity", new THREE.Float32BufferAttribute(opacities, 1));
        const material = new THREE.ShaderMaterial({
          vertexShader, fragmentShader, transparent: true, depthWrite: false,
          depthTest: false, toneMapped: false,
          uniforms: {
            uTime: { value: 0 }, uHeight: { value: 1 }, uDpr: { value: 1 },
            uStep: { value: 1 / rows }, uScroll: { value: 0 }, uActive: { value: 0 },
            uAspect: { value: PORTRAIT_ASPECT },
            uOrigin: { value: new THREE.Vector2() }, uPointer: { value: new THREE.Vector2() },
            uVelocity: { value: new THREE.Vector2() }, uParallax: { value: new THREE.Vector2() },
            uTrail: { value: Array.from({ length: TRAIL_COUNT }, () => new THREE.Vector4(10, 10, -100, 0)) },
            uGather: { value: 0 }, uGatherOrigin: { value: new THREE.Vector2() },
            uDisturbMap: { value: disturbTexture },
          },
        });
        pass.points = new THREE.Points(geometry, material);
        pass.points.frustumCulled = false;
        scene.add(pass.points);
        // Useful diagnostics without updating React on every frame.
        element.dataset.particleCount = String(positions.length / 3);
      } catch {
        // Keep the already-visible original image if decoding/sampling fails.
        usePortraitStore.getState().setReady(false);
      }
    };
    img.onerror = () => { if (!cancelled) usePortraitStore.getState().setReady(false); };
    if (!reduced) img.src = PORTRAIT_SOURCE;

    return () => {
      cancelled = true;
      img.onload = null;
      img.onerror = null;
      observer.disconnect();
      intersection.disconnect();
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerenter", move);
      element.removeEventListener("pointerdown", move);
      element.removeEventListener("pointerleave", leave);
      element.removeEventListener("pointercancel", leave);
      element.removeEventListener("pointerup", endTouch);
      element.removeEventListener("blur", leave);
      element.removeEventListener("click", gather);
      element.removeEventListener("keydown", keydown);
      gl.domElement.removeEventListener("webglcontextlost", lost);
      gl.domElement.removeEventListener("webglcontextrestored", restored);
      pass.points?.geometry.dispose();
      pass.points?.material.dispose();
      pass.disturbTexture.dispose();
      backdrop.geometry.dispose();
      backdrop.material.dispose();
      scene.clear();
      passRef.current = null;
      delete element.dataset.particleCount;
      element.style.removeProperty("--portrait-original-opacity");
      usePortraitStore.getState().setReady(false);
    };
  }, [element, gl, reduced]);

  useFrame(({ gl, size, scene, camera }, delta) => {
    // Desktop is rendered by the existing EffectComposer at priority 1. On
    // mobile it is absent, so this pass must preserve the normal scene render.
    if (size.width < 768) gl.render(scene, camera);
    const pass = passRef.current;
    if (!pass || !pass.visible || pass.contextLost || document.hidden) return;
    const { rect, hero, points } = pass;
    if (rect.height <= 0 || hero.bottom <= 0) return;
    const dt = Math.min(delta, 0.05);
    pass.time += dt;
    const progress = THREE.MathUtils.smoothstep(-hero.top, hero.height * 0.08, hero.height * 0.76);
    pass.camera.left = 0;
    pass.camera.right = size.width;
    pass.camera.top = size.height;
    pass.camera.bottom = 0;
    pass.camera.updateProjectionMatrix();
    pass.backdrop.position.set(size.width / 2, size.height / 2, -50);
    pass.backdrop.scale.set(size.width, size.height, 1);
    pass.backdrop.material.opacity = 1 - THREE.MathUtils.smoothstep(progress, 0.02, 0.9);
    if (points) {
      const u = points.material.uniforms;
      u.uTime.value = pass.time;
      u.uHeight.value = rect.height;
      u.uDpr.value = gl.getPixelRatio();
      u.uScroll.value = progress;
      if (pass.gatherStarted !== null) {
        u.uGather.value = Math.min(1, (pass.time - pass.gatherStarted) / 3.2);
        if (u.uGather.value === 1 && usePortraitStore.getState().phase !== "formed") {
          usePortraitStore.getState().setPhase("formed");
        }
      }
      // Keep the WebGL particle layer live after reveal so the slow-motion
      // water-fluid wave and persistent paint-disturbance stay continuous.
      u.uActive.value = THREE.MathUtils.damp(u.uActive.value, pass.active ? 1 : 0, pass.active ? 12 : 16, dt);
      if (u.uGather.value >= 0.99) {
        if (pass.active) {
          const fromX = pass.hasPrevPointer ? pass.prevPointer.x : pass.pointer.x;
          const fromY = pass.hasPrevPointer ? pass.prevPointer.y : pass.pointer.y;
          const toX = pass.pointer.x;
          const toY = pass.pointer.y;
          const vx = THREE.MathUtils.clamp(pass.velocity.x * 0.55, -1, 1);
          const vy = THREE.MathUtils.clamp(pass.velocity.y * 0.55, -1, 1);

          const u0 = fromX / PORTRAIT_ASPECT + 0.5;
          const v0 = 0.5 - fromY;
          const u1 = toX / PORTRAIT_ASPECT + 0.5;
          const v1 = 0.5 - toY;
          const du = (u1 - u0) * DISTURB_W;
          const dv = (v1 - v0) * DISTURB_H;
          const steps = Math.min(12, Math.max(1, Math.ceil(Math.hypot(du, dv) / 3.5)));
          const brushR = 14;
          const brushR2 = brushR * brushR;

          for (let s = 0; s <= steps; s++) {
            const t = s / steps;
            const cx = (u0 + (u1 - u0) * t) * (DISTURB_W - 1);
            const cy = (v0 + (v1 - v0) * t) * (DISTURB_H - 1);
            const minX = Math.max(0, Math.floor(cx - brushR));
            const maxX = Math.min(DISTURB_W - 1, Math.ceil(cx + brushR));
            const minY = Math.max(0, Math.floor(cy - brushR));
            const maxY = Math.min(DISTURB_H - 1, Math.ceil(cy + brushR));

            for (let y = minY; y <= maxY; y++) {
              const dy = y - cy;
              const dy2 = dy * dy;
              for (let x = minX; x <= maxX; x++) {
                const dx = x - cx;
                const d2 = dx * dx + dy2;
                if (d2 >= brushR2) continue;
                const falloff = 1 - Math.sqrt(d2) / brushR;
                const soft = falloff * falloff * (3 - 2 * falloff);
                const idx = y * DISTURB_W + x;
                if (soft > pass.disturbR[idx]) pass.disturbR[idx] = soft;
                pass.disturbVx[idx] = pass.disturbVx[idx] * (1 - soft * 0.65) + vx * soft * 0.65;
                pass.disturbVy[idx] = pass.disturbVy[idx] * (1 - soft * 0.65) + vy * soft * 0.65;
                const o = idx * 4;
                pass.disturbData[o] = Math.round(pass.disturbR[idx] * 255);
                pass.disturbData[o + 1] = Math.round(THREE.MathUtils.clamp(pass.disturbVx[idx] * 0.5 + 0.5, 0, 1) * 255);
                pass.disturbData[o + 2] = Math.round(THREE.MathUtils.clamp(pass.disturbVy[idx] * 0.5 + 0.5, 0, 1) * 255);
              }
            }
          }
          pass.prevPointer.copy(pass.pointer);
          pass.hasPrevPointer = true;
          pass.hasDisturbance = true;
          pass.disturbTexture.needsUpdate = true;
        } else if (pass.hasDisturbance) {
          let anyActive = false;
          const decay = dt * 0.34;
          const total = DISTURB_W * DISTURB_H;
          for (let i = 0; i < total; i++) {
            const val = pass.disturbR[i];
            if (val <= 0) continue;
            const next = Math.max(0, val - decay);
            pass.disturbR[i] = next;
            if (next > 0) {
              anyActive = true;
              pass.disturbVx[i] *= Math.max(0, 1 - decay);
              pass.disturbVy[i] *= Math.max(0, 1 - decay);
            } else {
              pass.disturbVx[i] = 0;
              pass.disturbVy[i] = 0;
            }
            const o = i * 4;
            pass.disturbData[o] = Math.round(next * 255);
            pass.disturbData[o + 1] = Math.round(THREE.MathUtils.clamp(pass.disturbVx[i] * 0.5 + 0.5, 0, 1) * 255);
            pass.disturbData[o + 2] = Math.round(THREE.MathUtils.clamp(pass.disturbVy[i] * 0.5 + 0.5, 0, 1) * 255);
          }
          pass.hasDisturbance = anyActive;
          pass.disturbTexture.needsUpdate = true;
        }
      }
      const originalVisible = false;
      if (pass.originalVisible !== originalVisible) {
        element?.style.setProperty("--portrait-original-opacity", "0");
        pass.originalVisible = originalVisible;
      }
      // Gentle counter-scroll lets released particles linger into the next scene.
      u.uOrigin.value.set(rect.left + rect.width / 2, size.height - rect.top - rect.height / 2 - progress * rect.height * 0.22);
      u.uPointer.value.lerp(pass.pointer, 1 - Math.exp(-dt * 24));
      pass.velocity.multiplyScalar(Math.exp(-dt * 10));
      u.uVelocity.value.lerp(pass.velocity, 1 - Math.exp(-dt * 12));
      if (pass.active) u.uParallax.value.lerp(pass.pointer, 1 - Math.exp(-dt * 3));
      else u.uParallax.value.multiplyScalar(Math.exp(-dt * 3));
      if (pass.active && pass.velocity.lengthSq() > 0.015 && pass.time - pass.lastTrailTime > 0.055) {
        u.uTrail.value[pass.trailIndex].set(pass.pointer.x, pass.pointer.y, pass.time, Math.min(1.8, pass.velocity.length()));
        pass.trailIndex = (pass.trailIndex + 1) % TRAIL_COUNT;
        pass.lastTrailTime = pass.time;
      }
      points.visible = !reduced && progress < 0.999;
    }
    const autoClear = gl.autoClear;
    gl.autoClear = false;
    gl.clearDepth();
    gl.render(pass.scene, pass.camera);
    gl.autoClear = autoClear;
    if (points && !reduced && !usePortraitStore.getState().ready) {
      usePortraitStore.getState().setReady(true);
    }
  }, 2);

  return null;
}
