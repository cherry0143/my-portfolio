"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { useSceneStore } from "@/lib/scene-store";
import { damp } from "@/lib/utils";
import { fragmentConfigs, type CoreRuntime } from "./energy-core-config";

type EnergyLinksProps = {
  runtime: RefObject<CoreRuntime>;
  count?: number;
};

/**
 * Replaces the old circuit-board timeline with free-floating energy conduits.
 * During the education stage the links brighten and packets of light travel
 * outward between the separated fragments, tying the whole structure into an
 * interconnected digital system.
 */
export function EnergyLinks({ runtime, count = fragmentConfigs.length }: EnergyLinksProps) {
  const group = useRef<THREE.Group>(null);
  const lineMaterial = useRef<THREE.LineBasicMaterial>(null);
  const packetMaterial = useRef<THREE.PointsMaterial>(null);
  const packets = useRef<THREE.Points>(null);
  const opacity = useRef(0);

  const { lineGeometry, packetGeometry, packetPaths } = useMemo(() => {
    const anchors = fragmentConfigs.slice(0, count).map((fragment) => {
      const direction = new THREE.Vector3(...fragment.direction);
      const end = direction.clone().multiplyScalar(fragment.distance);
      const control = end
        .clone()
        .multiplyScalar(0.52)
        .add(new THREE.Vector3(0, (fragment.seed % 2 === 0 ? 1 : -1) * 0.55, 0));
      return new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), control, end);
    });

    const linePositions: number[] = [];
    anchors.forEach((curve) => {
      const samples = 22;
      let previous = curve.getPoint(0);
      for (let i = 1; i <= samples; i += 1) {
        const point = curve.getPoint(i / samples);
        linePositions.push(previous.x, previous.y, previous.z, point.x, point.y, point.z);
        previous = point;
      }
    });

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(linePositions, 3),
    );

    const paths = anchors.flatMap((curve, index) => [
      { curve, phase: (index * 0.271) % 1, speed: 0.14 + (index % 5) * 0.022, reverse: false },
      { curve, phase: (index * 0.619 + 0.33) % 1, speed: 0.11 + (index % 4) * 0.02, reverse: true },
    ]);

    const packetGeometry = new THREE.BufferGeometry();
    packetGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(paths.length * 3), 3),
    );

    return {
      lineGeometry: geometry,
      packetGeometry,
      packetPaths: paths,
    };
  }, [count]);

  useFrame((state, delta) => {
    const core = runtime.current;
    const node = group.current;
    if (!core || !node) return;

    const reducedMotion = useSceneStore.getState().reducedMotion;
    opacity.current = damp(opacity.current, core.circuits, 3.4, delta);
    node.visible = opacity.current > 0.012;

    if (lineMaterial.current) lineMaterial.current.opacity = opacity.current * 0.34;
    if (packetMaterial.current) packetMaterial.current.opacity = opacity.current * 0.95;

    if (!reducedMotion) {
      node.rotation.y += delta * 0.035;
    }

    const time = reducedMotion ? 0 : state.clock.elapsedTime;
    const attribute = packetGeometry.getAttribute("position") as THREE.BufferAttribute;

    packetPaths.forEach((packet, index) => {
      const progress = packet.reverse
        ? 1 - ((packet.phase + time * packet.speed) % 1)
        : (packet.phase + time * packet.speed) % 1;
      const point = packet.curve.getPoint(progress);
      attribute.setXYZ(index, point.x, point.y, point.z);
    });
    attribute.needsUpdate = true;
  });

  return (
    <group ref={group} visible={false}>
      <lineSegments geometry={lineGeometry}>
        <lineBasicMaterial
          ref={lineMaterial}
          color="#2AC7D8"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </lineSegments>
      <points ref={packets} geometry={packetGeometry}>
        <pointsMaterial
          ref={packetMaterial}
          color="#EAFDFF"
          size={0.058}
          sizeAttenuation
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
