"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useSceneStore } from "@/lib/scene-store";
import { stageAt } from "@/lib/scene-config";
import { damp, seededRandom } from "@/lib/utils";

function ModuleCard({
  accent,
  offset,
  seed,
}: {
  accent: string;
  offset: [number, number, number];
  seed: number;
}) {
  const group = useRef<THREE.Group>(null);
  const material = useRef<THREE.MeshStandardMaterial>(null);
  const traces = useMemo(() => {
    const random = seededRandom(seed);
    const positions: number[] = [];
    for (let index = 0; index < 18; index += 1) {
      const x = (random() - 0.5) * 1.1;
      const y = (random() - 0.5) * 0.62;
      const length = 0.08 + random() * 0.26;
      positions.push(x, y, 0.041, x + length, y, 0.041);
      if (index % 4 === 0) positions.push(x, y, 0.041, x, y + 0.1, 0.041);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    return geometry;
  }, [seed]);

  useFrame((state, delta) => {
    const node = group.current;
    if (!node) return;
    const reducedMotion = useSceneStore.getState().reducedMotion;
    const targetY = reducedMotion
      ? offset[1]
      : offset[1] + Math.sin(state.clock.elapsedTime * 0.55 + seed) * 0.06;
    node.position.y = damp(node.position.y, targetY, 2.6, delta);
    node.rotation.y = damp(
      node.rotation.y,
      reducedMotion ? 0 : offset[0] > 0 ? 0.22 : -0.24,
      2.2,
      delta,
    );
    node.rotation.z = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.28 + seed) * 0.03;
    if (material.current) material.current.emissiveIntensity = 0.4;
  });

  return (
    <group ref={group} position={offset} rotation={[0.05, offset[0] > 0 ? 0.22 : -0.24, 0]}>
      <RoundedBox args={[1.55, 0.9, 0.07]} radius={0.035} smoothness={2}>
        <meshStandardMaterial
          ref={material}
          color="#0a0d0f"
          metalness={0.9}
          roughness={0.24}
          emissive={accent}
          emissiveIntensity={0.4}
        />
      </RoundedBox>
      <lineSegments geometry={traces} position={[0, 0, 0.04]}>
        <lineBasicMaterial
          color={accent}
          transparent
          opacity={0.42}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>
      <mesh position={[0, -0.43, 0.041]}>
        <boxGeometry args={[1.1, 0.018, 0.012]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={2.6}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[-0.56, 0.31, 0.042]}>
        <planeGeometry args={[0.2, 0.08]} />
        <meshBasicMaterial color={accent} transparent opacity={0.6} />
      </mesh>
      <pointLight color={accent} intensity={0.8} distance={2} position={[0, 0, 0.5]} />
    </group>
  );
}

export function ProjectModules() {
  const group = useRef<THREE.Group>(null);
  const { size } = useThree();
  const opacity = useRef(0);

  useFrame((state, delta) => {
    const store = useSceneStore.getState();
    const stage = stageAt(store.timeline);
    opacity.current = damp(opacity.current, stage.projectCards, 3.4, delta);
    const node = group.current;
    if (!node) return;
    node.visible = opacity.current > 0.015;
    const mobile = size.width < 768;
    node.position.x = damp(node.position.x, mobile ? 0.32 : 2.06, 3, delta);
    node.position.y = damp(node.position.y, mobile ? -0.45 : 0.12, 3, delta);
    node.scale.x = damp(node.scale.x, mobile ? 0.72 : 1, 3, delta);
    node.scale.y = damp(node.scale.y, mobile ? 0.72 : 1, 3, delta);
    node.scale.z = damp(node.scale.z, mobile ? 0.72 : 1, 3, delta);
    const reducedMotion = store.reducedMotion;
    node.rotation.y = reducedMotion
      ? 0
      : Math.sin(state.clock.elapsedTime * 0.16) * 0.06 + store.pointer.x * 0.04;
    node.children.forEach((child) => {
      child.visible = opacity.current > 0.015;
    });
  });

  return (
    <group ref={group} position={[2.06, 0.12, 0.3]} visible={false}>
      <ModuleCard accent="#00E5FF" offset={[-0.55, 0.48, 0.3]} seed={9001} />
      <ModuleCard accent="#8B5CF6" offset={[0.62, -0.46, 0.05]} seed={9143} />
    </group>
  );
}
