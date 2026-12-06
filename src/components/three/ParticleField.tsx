"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useSceneStore } from "@/lib/scene-store";
import { seededRandom } from "@/lib/utils";

type ParticleFieldProps = {
  count: number;
};

export function ParticleField({ count }: ParticleFieldProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const reducedMotion = useSceneStore((state) => state.reducedMotion);

  const { geometry, material } = useMemo(() => {
    const random = seededRandom(4913);
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);

    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (random() - 0.5) * 21;
      positions[i * 3 + 1] = (random() - 0.35) * 14;
      positions[i * 3 + 2] = (random() - 0.5) * 11 - 2;
      sizes[i] = random() * 1.8 + 0.35;
      phases[i] = random() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: 1 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uColorA: { value: new THREE.Color("#00E5FF") },
        uColorB: { value: new THREE.Color("#8B5CF6") },
      },
      vertexShader: `
        uniform float uTime;
        uniform float uPixelRatio;
        uniform vec2 uPointer;
        attribute float aSize;
        attribute float aPhase;
        varying float vAlpha;
        varying float vMix;

        void main() {
          vec3 pos = position;
          float drift = sin(uTime * 0.18 + aPhase) * 0.16;
          pos.y += drift;
          pos.x += cos(uTime * 0.11 + aPhase * 1.7) * 0.08;

          vec2 pointerWorld = uPointer * 5.0;
          float proximity = smoothstep(4.0, 0.0, distance(pos.xy, pointerWorld));
          pos.z += proximity * 0.12;

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          float perspective = clamp(1.0 / -mvPosition.z, 0.02, 1.0);
          gl_PointSize = aSize * uPixelRatio * (44.0 * perspective);
          gl_Position = projectionMatrix * mvPosition;

          vAlpha = 0.2 + proximity * 0.45;
          vMix = fract(aPhase / 6.283 + 0.36);
        }
      `,
      fragmentShader: `
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        varying float vAlpha;
        varying float vMix;

        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float dist = length(uv);
          float core = smoothstep(0.5, 0.02, dist);
          float glow = smoothstep(0.5, 0.18, dist) * 0.35;
          float alpha = (core + glow) * vAlpha;
          if (alpha < 0.008) discard;
          vec3 color = mix(uColorA, uColorB, step(0.74, vMix));
          gl_FragColor = vec4(color, alpha);
        }
      `,
    });

    return { geometry: geo, material: mat };
  }, [count]);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const store = useSceneStore.getState();
    material.uniforms.uTime.value = reducedMotion ? 0 : state.clock.elapsedTime;
    material.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 1.8);
    material.uniforms.uPointer.value.x +=
      (store.pointer.x - material.uniforms.uPointer.value.x) * 0.025;
    material.uniforms.uPointer.value.y +=
      (store.pointer.y - material.uniforms.uPointer.value.y) * 0.025;
    if (!reducedMotion) {
      pointsRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.025) * 0.035;
    }
  });

  return <points ref={pointsRef} geometry={geometry} material={material} frustumCulled={false} />;
}
