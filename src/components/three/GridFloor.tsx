"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useSceneStore } from "@/lib/scene-store";
import { stageAt } from "@/lib/scene-config";

export function GridFloor() {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: 0.5 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uColor: { value: new THREE.Color("#00E5FF") },
      uAccent: { value: new THREE.Color("#8B5CF6") },
    }),
    [],
  );

  useFrame((state) => {
    const store = useSceneStore.getState();
    const stage = stageAt(store.timeline);
    const material = materialRef.current;
    if (!material) return;
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uOpacity.value +=
      (stage.grid * 0.52 - material.uniforms.uOpacity.value) * 0.05;
    material.uniforms.uPointer.value.x += (store.pointer.x - material.uniforms.uPointer.value.x) * 0.03;
    material.uniforms.uPointer.value.y += (store.pointer.y - material.uniforms.uPointer.value.y) * 0.03;
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.3, -2.75, 0]}>
      <planeGeometry args={[42, 42, 1, 1]} />
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        vertexShader={`
          varying vec2 vUv;
          varying vec3 vWorld;

          void main() {
            vUv = uv;
            vec4 world = modelMatrix * vec4(position, 1.0);
            vWorld = world.xyz;
            gl_Position = projectionMatrix * viewMatrix * world;
          }
        `}
        fragmentShader={`
          uniform float uTime;
          uniform float uOpacity;
          uniform vec2 uPointer;
          uniform vec3 uColor;
          uniform vec3 uAccent;
          varying vec2 vUv;
          varying vec3 vWorld;

          float gridLine(float value, float width) {
            float line = abs(fract(value - 0.5) - 0.5);
            return 1.0 - smoothstep(0.0, width, line);
          }

          void main() {
            vec2 uv = vWorld.xz * 0.34;
            float fine = max(gridLine(uv.x * 4.0, 0.025), gridLine(uv.y * 4.0, 0.025));
            float major = max(gridLine(uv.x, 0.012), gridLine(uv.y, 0.012));
            float radial = smoothstep(18.0, 2.0, length(vWorld.xz - vec2(1.3, 0.0)));
            float pulse = 0.5 + 0.5 * sin(vWorld.x * 1.1 + vWorld.z * 0.7 - uTime * 0.7);
            float scan = smoothstep(2.8, 0.0, abs(fract(vWorld.z * 0.035 + uTime * 0.03) - 0.5) * 10.0);
            float pointer = smoothstep(5.0, 0.0, distance(vWorld.xz, vec2(1.3 + uPointer.x * 3.0, uPointer.y * 2.0)));
            vec3 color = mix(uColor, uAccent, smoothstep(0.25, 0.9, vUv.x));
            float alpha = (fine * 0.11 + major * 0.18 + scan * 0.1) * radial * uOpacity;
            alpha += pointer * 0.035 * radial;
            alpha *= 0.75 + pulse * 0.25;
            if (alpha < 0.006) discard;
            gl_FragColor = vec4(color, alpha);
          }
        `}
      />
    </mesh>
  );
}
