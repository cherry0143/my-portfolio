"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { useSceneStore } from "@/lib/scene-store";
import { stageAt } from "@/lib/scene-config";
import { clamp, damp, seededRandom } from "@/lib/utils";
import { EnergyLinks } from "./EnergyLinks";
import { CoreMechanism, CoreSurfaceProvider, useCoreSurface } from "./CoreDetails";
import {
  CORE_RADIUS,
  SHELL_THICKNESS,
  fragmentConfigs,
  type CoreRuntime,
  type FragmentConfig,
  type FragmentKind,
} from "./energy-core-config";

/* --------------------------------------------------------------------------
   Shell geometry
   -------------------------------------------------------------------------- */

type ShellPanelData = {
  key: string;
  geometry: THREE.BufferGeometry;
  hardware: THREE.BufferGeometry;
  center: THREE.Vector3;
  direction: THREE.Vector3;
  spin: number;
};

function sphericalPoint(radius: number, phi: number, theta: number) {
  const sinTheta = Math.sin(theta);
  return new THREE.Vector3(
    radius * sinTheta * Math.cos(phi),
    radius * Math.cos(theta),
    radius * sinTheta * Math.sin(phi),
  );
}

/**
 * Builds a genuinely thick curved titanium plate: outer surface, inner
 * surface and four side walls. Shared edge vertices give a soft machined
 * bevel when the normals are averaged.
 */
function buildPanelGeometry(
  phiStart: number,
  phiLength: number,
  thetaStart: number,
  thetaLength: number,
  radius: number,
  thickness: number,
  segmentsU: number,
  segmentsV: number,
) {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const innerRadius = radius - thickness;

  const point = (r: number, u: number, v: number) => {
    const phi = phiStart + (u / segmentsU) * phiLength;
    const theta = thetaStart + (v / segmentsV) * thetaLength;
    const sinTheta = Math.sin(theta);
    return [
      r * sinTheta * Math.cos(phi),
      r * Math.cos(theta),
      r * sinTheta * Math.sin(phi),
    ] as [number, number, number];
  };

  for (let v = 0; v <= segmentsV; v += 1) {
    for (let u = 0; u <= segmentsU; u += 1) {
      positions.push(...point(radius, u, v));
      uvs.push(u / segmentsU, v / segmentsV);
    }
  }
  const innerOffset = (segmentsU + 1) * (segmentsV + 1);
  for (let v = 0; v <= segmentsV; v += 1) {
    for (let u = 0; u <= segmentsU; u += 1) {
      positions.push(...point(innerRadius, u, v));
      uvs.push(u / segmentsU, v / segmentsV);
    }
  }

  const outer = (u: number, v: number) => v * (segmentsU + 1) + u;
  const inner = (u: number, v: number) => innerOffset + v * (segmentsU + 1) + u;

  for (let v = 0; v < segmentsV; v += 1) {
    for (let u = 0; u < segmentsU; u += 1) {
      const a = outer(u, v);
      const b = outer(u + 1, v);
      const c = outer(u + 1, v + 1);
      const d = outer(u, v + 1);
      indices.push(a, b, c, a, c, d);

      const ia = inner(u, v);
      const ib = inner(u + 1, v);
      const ic = inner(u + 1, v + 1);
      const id = inner(u, v + 1);
      indices.push(ia, ic, ib, ia, id, ic);
    }
  }

  const wall = (outerA: number, outerB: number, innerA: number, innerB: number) => {
    indices.push(outerA, outerB, innerA, outerB, innerB, innerA);
  };

  for (let u = 0; u < segmentsU; u += 1) {
    wall(outer(u, 0), outer(u + 1, 0), inner(u, 0), inner(u + 1, 0));
    wall(outer(u, segmentsV), outer(u + 1, segmentsV), inner(u, segmentsV), inner(u + 1, segmentsV));
  }
  for (let v = 0; v < segmentsV; v += 1) {
    wall(outer(0, v), outer(0, v + 1), inner(0, v), inner(0, v + 1));
    wall(
      outer(segmentsU, v),
      outer(segmentsU, v + 1),
      inner(segmentsU, v),
      inner(segmentsU, v + 1),
    );
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function buildShellPanels(mobile: boolean): ShellPanelData[] {
  const longitudes = mobile ? 6 : 8;
  const latitudes = 3;
  const gapPhi = 0.028;
  const gapTheta = 0.032;
  const panels: ShellPanelData[] = [];

  for (let lat = 0; lat < latitudes; lat += 1) {
    const thetaStart = (lat / latitudes) * Math.PI + gapTheta;
    const thetaLength = Math.PI / latitudes - gapTheta * 2;
    for (let lon = 0; lon < longitudes; lon += 1) {
      const phiStart = (lon / longitudes) * Math.PI * 2 + gapPhi;
      const phiLength = (Math.PI * 2) / longitudes - gapPhi * 2;
      const geometry = buildPanelGeometry(
        phiStart,
        phiLength,
        thetaStart,
        thetaLength,
        CORE_RADIUS,
        SHELL_THICKNESS,
        mobile ? 12 : 20,
        mobile ? 12 : 20,
      );
      const center = sphericalPoint(
        CORE_RADIUS,
        phiStart + phiLength * 0.5,
        thetaStart + thetaLength * 0.5,
      );
      geometry.translate(-center.x, -center.y, -center.z);
      const fasteners = [[0.12, 0.15], [0.88, 0.15], [0.12, 0.85], [0.88, 0.85]].map(([u, v]) => {
        const position = sphericalPoint(CORE_RADIUS + 0.01, phiStart + phiLength * u, thetaStart + thetaLength * v);
        const normal = position.clone().normalize();
        const bolt = new THREE.CylinderGeometry(0.024, 0.027, 0.016, 6);
        bolt.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal));
        bolt.translate(position.x - center.x, position.y - center.y, position.z - center.z);
        return bolt;
      });
      const hardware = mergeGeometries(fasteners);
      fasteners.forEach((fastener) => fastener.dispose());
      panels.push({
        key: `${lat}-${lon}`,
        geometry,
        hardware,
        center,
        direction: center.clone().normalize(),
        spin: ((lat * 7 + lon * 3) % 5) - 2,
      });
    }
  }

  return panels;
}

function Shell({ runtime }: { runtime: RefObject<CoreRuntime> }) {
  const surface = useCoreSurface();
  const { size } = useThree();
  const mobile = size.width < 768;
  const panels = useMemo(() => buildShellPanels(mobile), [mobile]);
  useEffect(() => () => panels.forEach((panel) => {
    panel.geometry.dispose();
    panel.hardware.dispose();
  }), [panels]);
  const groups = useRef<Array<THREE.Group | null>>([]);
  const materials = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const [panelHover, setPanelHover] = useState<number | null>(null);
  const hoveredComponent = useSceneStore((state) => state.hoveredComponent);
  const selectedComponent = useSceneStore((state) => state.selectedComponent);
  const setHoveredComponent = useSceneStore((state) => state.setHoveredComponent);
  const setSelectedComponent = useSceneStore((state) => state.setSelectedComponent);
  const active = hoveredComponent === "motherboard" || selectedComponent === "motherboard";

  useFrame((state, delta) => {
    const core = runtime.current;
    if (!core) return;
    const reducedMotion = useSceneStore.getState().reducedMotion;
    const time = reducedMotion ? 0 : state.clock.elapsedTime;
    const spread = 0.12 + core.explode * 1.05 + core.neural * 0.9;

    panels.forEach((panel, index) => {
      const group = groups.current[index];
      if (!group) return;
      const wobble = reducedMotion ? 0 : Math.sin(time * 0.5 + index * 1.7) * 0.035 * core.explode;
      group.position.set(
        panel.center.x + panel.direction.x * spread + panel.direction.y * wobble,
        panel.center.y + panel.direction.y * spread + wobble,
        panel.center.z + panel.direction.z * spread,
      );
      group.rotation.set(
        panel.direction.z * core.explode * 0.85 + (reducedMotion ? 0 : time * 0.02 * panel.spin),
        panel.direction.x * core.explode * 0.7 + (reducedMotion ? 0 : time * 0.03 * panel.spin),
        panel.direction.y * core.explode * 1.05,
      );
      const isActive = panelHover === index || active;
      const targetScale = isActive ? 1.055 : 1;
      group.scale.x = damp(group.scale.x, targetScale, 6, delta);
      group.scale.y = damp(group.scale.y, targetScale, 6, delta);
      group.scale.z = damp(group.scale.z, targetScale, 6, delta);

      const material = materials.current[index];
      if (material) {
        material.emissiveIntensity = damp(
          material.emissiveIntensity,
          isActive ? 1.15 : 0.06 + core.explode * 0.035,
          5,
          delta,
        );
      }
    });
  });

  return (
    <group>
      {panels.map((panel, index) => (
        <group
          key={panel.key}
          ref={(node) => {
            groups.current[index] = node;
          }}
          position={panel.center}
        >
          <mesh
            geometry={panel.geometry}
            onPointerOver={(event) => {
              event.stopPropagation();
              setPanelHover(index);
              setHoveredComponent("motherboard");
            }}
            onPointerOut={() => {
              setPanelHover(null);
              setHoveredComponent(null);
            }}
            onClick={(event) => {
              event.stopPropagation();
              setSelectedComponent("motherboard");
            }}
          >
            <meshStandardMaterial
              {...surface}
              ref={(material) => {
                materials.current[index] = material;
              }}
              color="#586676"
              metalness={0.96}
              roughness={0.52}
              bumpScale={0.004}
              envMapIntensity={1.5}
              emissive="#071018"
              emissiveIntensity={0.06}
            />
          </mesh>
          <mesh geometry={panel.hardware} raycast={() => undefined}>
            <meshStandardMaterial color="#75818e" metalness={0.96} roughness={0.3} />
          </mesh>
        </group>
      ))}
      <PolarHub />
    </group>
  );
}

function PolarHub() {
  return (
    <group>
      {[1, -1].map((side) => (
        <group key={side} position={[0, side * CORE_RADIUS * 0.985, 0]}>
          <mesh>
            <cylinderGeometry args={[0.24, 0.32, 0.07, 32]} />
            <meshStandardMaterial
              color="#152030"
              metalness={0.96}
              roughness={0.22}
              envMapIntensity={1.8}
            />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, side * 0.03, 0]}>
            <torusGeometry args={[0.19, 0.012, 8, 40]} />
            <meshStandardMaterial
              color="#00E5FF"
              emissive="#00E5FF"
              emissiveIntensity={1.5}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* --------------------------------------------------------------------------
   Concentric rings
   -------------------------------------------------------------------------- */

const ringConfigs = [
  { radius: 1.68, tube: 0.032, rotation: [Math.PI / 2, 0, 0], color: "#00E5FF", speed: 0.18, arc: 2.1, phase: 0 },
  { radius: 1.9, tube: 0.026, rotation: [Math.PI / 2.35, 0.35, 0], color: "#8B5CF6", speed: -0.13, arc: 1.5, phase: 1.2 },
  { radius: 1.58, tube: 0.022, rotation: [0.7, 0.2, Math.PI / 2.3], color: "#7DF9FF", speed: 0.23, arc: 1.9, phase: 2.4 },
  { radius: 2.08, tube: 0.02, rotation: [Math.PI / 2.8, -0.45, 0.25], color: "#A78BFA", speed: -0.1, arc: 1.3, phase: 3.1 },
] as const;

function CoreRings({ runtime }: { runtime: RefObject<CoreRuntime> }) {
  const surface = useCoreSurface();
  const groups = useRef<Array<THREE.Group | null>>([]);
  const accentMaterials = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const [hoveredRing, setHoveredRing] = useState<number | null>(null);
  const hoveredComponent = useSceneStore((state) => state.hoveredComponent);
  const selectedComponent = useSceneStore((state) => state.selectedComponent);
  const setHoveredComponent = useSceneStore((state) => state.setHoveredComponent);
  const setSelectedComponent = useSceneStore((state) => state.setSelectedComponent);
  const active = hoveredComponent === "ram" || selectedComponent === "ram";

  useFrame((state, delta) => {
    const core = runtime.current;
    if (!core) return;
    const store = useSceneStore.getState();
    const reducedMotion = store.reducedMotion;
    const time = reducedMotion ? 0 : state.clock.elapsedTime;
    const pointerX = reducedMotion ? 0 : store.pointer.x;
    const pointerY = reducedMotion ? 0 : store.pointer.y;
    const spread = 1 + core.explode * 0.5 + core.network * 0.12;

    ringConfigs.forEach((ring, index) => {
      const group = groups.current[index];
      if (!group) return;
      const isActive = hoveredRing === index || active;
      const targetScale = spread + (isActive ? 0.035 : 0);
      group.scale.x = damp(group.scale.x, targetScale, 4, delta);
      group.scale.y = damp(group.scale.y, targetScale, 4, delta);
      group.scale.z = damp(group.scale.z, targetScale, 4, delta);
      group.rotation.x = damp(
        group.rotation.x,
        ring.rotation[0] + (reducedMotion ? 0 : time * ring.speed * 0.35) + pointerY * 0.05,
        3,
        delta,
      );
      group.rotation.y = damp(
        group.rotation.y,
        ring.rotation[1] + (reducedMotion ? 0 : time * ring.speed) + pointerX * 0.08,
        3,
        delta,
      );
      group.rotation.z = damp(group.rotation.z, ring.rotation[2], 3, delta);

      const accent = accentMaterials.current[index];
      if (accent) {
        accent.emissiveIntensity = damp(
          accent.emissiveIntensity,
          isActive ? 3.4 : 1.4 + core.network * 0.7 + core.neural * 0.35,
          5,
          delta,
        );
      }
    });
  });

  return (
    <group>
      {ringConfigs.map((ring, index) => (
        <group
          key={ring.color + index}
          ref={(node) => {
            groups.current[index] = node;
          }}
          rotation={ring.rotation as unknown as [number, number, number]}
          onPointerOver={(event) => {
            event.stopPropagation();
            setHoveredRing(index);
            setHoveredComponent("ram");
          }}
          onPointerOut={() => {
            setHoveredRing(null);
            setHoveredComponent(null);
          }}
          onClick={(event) => {
            event.stopPropagation();
            setSelectedComponent("ram");
          }}
        >
          <mesh>
            <torusGeometry args={[ring.radius, ring.tube, 20, 192]} />
            <meshStandardMaterial
              {...surface}
              bumpScale={0.002}
              color="#66778c"
              metalness={0.96}
              roughness={0.45}
              envMapIntensity={1.7}
            />
          </mesh>
          <mesh rotation={[0, 0, ring.phase]}>
            <torusGeometry args={[ring.radius, ring.tube * 0.55, 8, 96, ring.arc]} />
            <meshStandardMaterial
              ref={(material) => {
                accentMaterials.current[index] = material;
              }}
              color={ring.color}
              emissive={ring.color}
              emissiveIntensity={1.4}
              toneMapped={false}
            />
          </mesh>
          {/* Wider invisible torus keeps the thin ring easy to hover. */}
          <mesh>
            <torusGeometry args={[ring.radius, 0.09, 8, 64]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
          </mesh>
          {[0, 1, 2].map((tick) => {
            const angle = tick * ((Math.PI * 2) / 3) + ring.phase;
            return (
              <mesh
                key={tick}
                position={[Math.cos(angle) * ring.radius, Math.sin(angle) * ring.radius, 0]}
                rotation={[0, 0, angle]}
              >
                <boxGeometry args={[0.09, 0.026, 0.026]} />
                <meshStandardMaterial
                  color={ring.color}
                  emissive={ring.color}
                  emissiveIntensity={1.1}
                  toneMapped={false}
                />
              </mesh>
            );
          })}
        </group>
      ))}
    </group>
  );
}

/* --------------------------------------------------------------------------
   Energy chamber + logic nucleus
   -------------------------------------------------------------------------- */

const chamberVertexShader = `
  varying vec3 vWorldPosition;
  varying vec3 vNormalW;
  varying vec3 vLocal;

  void main() {
    vLocal = position;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorldPosition = world.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const chamberFragmentShader = `
  uniform float uTime;
  uniform float uIntensity;
  uniform float uNeural;
  uniform vec3 uColorA;
  uniform vec3 uColorB;

  varying vec3 vWorldPosition;
  varying vec3 vNormalW;
  varying vec3 vLocal;

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPosition);
    float fresnel = pow(1.0 - abs(dot(normalize(vNormalW), viewDir)), 2.1);

    float latitude = vLocal.y * 5.2;
    float flow = sin(latitude + uTime * 1.35 + sin(vLocal.x * 4.0 + uTime * 0.7) * 1.6);
    float swirl = sin(atan(vLocal.z, vLocal.x) * 3.0 - uTime * 1.1 + vLocal.y * 3.0);
    float veins = smoothstep(0.3, 0.95, 0.5 + 0.5 * flow) * (0.55 + 0.45 * swirl);

    vec3 color = mix(uColorA, uColorB, 0.5 + 0.5 * swirl);
    float grid = abs(sin(latitude * 8.0)) * abs(sin(atan(vLocal.z, vLocal.x) * 36.0));
    float fineTraces = 1.0 - smoothstep(0.025, 0.025 + fwidth(grid) * 1.5, grid);
    float alpha = (0.018 + fresnel * 0.22 + fineTraces * 0.07)
      * uIntensity * (0.35 + veins * 0.45);
    alpha *= 0.75 + uNeural * 0.25;
    gl_FragColor = vec4(color, alpha);
  }
`;

function Chamber({ runtime }: { runtime: RefObject<CoreRuntime> }) {
  const surface = useCoreSurface();
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 1 },
      uNeural: { value: 0 },
      uColorA: { value: new THREE.Color("#00E5FF") },
      uColorB: { value: new THREE.Color("#8B5CF6") },
    }),
    [],
  );
  const haze = useRef<THREE.Group>(null);
  const nucleus = useRef<THREE.MeshStandardMaterial>(null);
  const hoveredComponent = useSceneStore((state) => state.hoveredComponent);
  const selectedComponent = useSceneStore((state) => state.selectedComponent);
  const setHoveredComponent = useSceneStore((state) => state.setHoveredComponent);
  const setSelectedComponent = useSceneStore((state) => state.setSelectedComponent);
  const activeChamber = hoveredComponent === "gpu" || selectedComponent === "gpu";
  const activeNucleus = hoveredComponent === "cpu" || selectedComponent === "cpu";

  useFrame((state, delta) => {
    const core = runtime.current;
    if (!core) return;
    const reducedMotion = useSceneStore.getState().reducedMotion;
    const time = reducedMotion ? 0 : state.clock.elapsedTime;
    uniforms.uTime.value = time;
    uniforms.uIntensity.value = damp(
      uniforms.uIntensity.value,
      0.72 + core.glow * 0.5 + (activeChamber ? 0.55 : 0),
      3,
      delta,
    );
    uniforms.uNeural.value = damp(uniforms.uNeural.value, core.neural, 3, delta);

    if (haze.current) {
      const pulse = reducedMotion ? 0 : Math.sin(time * 1.1) * 0.018;
      haze.current.scale.setScalar(1 + pulse + core.neural * 0.05);
    }
    if (nucleus.current) {
      nucleus.current.emissiveIntensity = damp(
        nucleus.current.emissiveIntensity,
        activeNucleus ? 0.32 : 0.07 + core.glow * 0.06,
        4,
        delta,
      );
      nucleus.current.color.set(activeNucleus ? "#8294a4" : "#586b7d");
    }
  });

  return (
    <group ref={haze}>
      <CoreMechanism />
      <mesh raycast={() => undefined}>
        <sphereGeometry args={[1.02, 64, 64]} />
        <shaderMaterial
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.FrontSide}
          vertexShader={chamberVertexShader}
          fragmentShader={chamberFragmentShader}
        />
      </mesh>
      <mesh raycast={() => undefined} scale={1.16}>
        <sphereGeometry args={[1.02, 40, 40]} />
        <shaderMaterial
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
          vertexShader={chamberVertexShader}
          fragmentShader={chamberFragmentShader}
        />
      </mesh>
      <mesh
        onPointerOver={(event) => {
          event.stopPropagation();
          setHoveredComponent("cpu");
        }}
        onPointerOut={() => setHoveredComponent(null)}
        onClick={(event) => {
          event.stopPropagation();
          setSelectedComponent("cpu");
        }}
      >
        <sphereGeometry args={[0.34, 96, 64]} />
        <meshPhysicalMaterial
          {...surface}
          ref={nucleus}
          color="#586b7d"
          emissive="#00E5FF"
          emissiveIntensity={0.13}
          metalness={0.92}
          roughness={0.48}
          bumpScale={0.006}
          clearcoat={0.18}
        />
      </mesh>
      <pointLight color="#00E5FF" intensity={6} distance={6} decay={2} />
      <pointLight color="#8B5CF6" intensity={5} distance={6} decay={2} position={[0, 0.2, -0.3]} />
    </group>
  );
}

/* --------------------------------------------------------------------------
   Neural lattice
   -------------------------------------------------------------------------- */

type NeuralNode = {
  position: THREE.Vector3;
  colorIndex: number;
  phase: number;
  base: number;
};

function buildNeural(mobile: boolean) {
  const count = mobile ? 30 : 55;
  const random = seededRandom(55213);
  const nodes: NeuralNode[] = [];

  for (let index = 0; index < count; index += 1) {
    const radius = 0.32 + Math.cbrt(random()) * 0.28;
    const theta = Math.acos(2 * random() - 1);
    const phi = random() * Math.PI * 2;
    const sinTheta = Math.sin(theta);
    nodes.push({
      position: new THREE.Vector3(
        radius * sinTheta * Math.cos(phi),
        radius * Math.cos(theta),
        radius * sinTheta * Math.sin(phi),
      ),
      colorIndex: index % 3,
      phase: random() * Math.PI * 2,
      base: 0.014 + random() * 0.009,
    });
  }

  // Add central glowing nodes
  const centralCount = mobile ? 5 : 12;
  for (let i = 0; i < centralCount; i++) {
    const angle = (i / centralCount) * Math.PI * 2;
    const r = 0.15 + random() * 0.1;
    nodes.push({
      position: new THREE.Vector3(
        r * Math.cos(angle),
        0.1 * Math.sin(i),
        r * Math.sin(angle),
      ),
      colorIndex: 2,
      phase: random() * Math.PI * 2,
      base: 0.022,
    });
  }

  const seen = new Set<string>();
  const edges: [number, number][] = [];
  nodes.forEach((node, index) => {
    const nearest = nodes
      .map((other, otherIndex) => ({
        otherIndex,
        distance: node.position.distanceToSquared(other.position),
      }))
      .filter((entry) => entry.otherIndex !== index)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 3);

    nearest.forEach(({ otherIndex }) => {
      const key = index < otherIndex ? `${index}-${otherIndex}` : `${otherIndex}-${index}`;
      if (!seen.has(key)) {
        seen.add(key);
        edges.push([index, otherIndex]);
      }
    });
  });

  return { nodes, edges };
}

function NeuralLattice({ runtime }: { runtime: RefObject<CoreRuntime> }) {
  const { size } = useThree();
  const mobile = size.width < 768;
  const { nodes, edges } = useMemo(() => buildNeural(mobile), [mobile]);
  const group = useRef<THREE.Group>(null);
  const nodeRefs = useRef<Array<THREE.Mesh | null>>([]);
  const [hoveredNode, setHoveredNode] = useState<number | null>(null);
  const setHoveredComponent = useSceneStore((state) => state.setHoveredComponent);
  const setSelectedComponent = useSceneStore((state) => state.setSelectedComponent);

  const nodeGeometry = useMemo(() => new THREE.SphereGeometry(1, 20, 14), []);

  const edgeGeometry = useMemo(() => {
    const positions = new Float32Array(edges.length * 6);
    edges.forEach(([from, to], index) => {
      const a = nodes[from].position;
      const b = nodes[to].position;
      positions.set([a.x, a.y, a.z, b.x, b.y, b.z], index * 6);
    });
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geometry;
  }, [edges, nodes]);

  const highlightGeometry = useMemo(() => {
    if (hoveredNode === null) return null;
    const activeEdges = edges.filter(([from, to]) => from === hoveredNode || to === hoveredNode);
    const positions = new Float32Array(activeEdges.length * 6);
    activeEdges.forEach(([from, to], index) => {
      const a = nodes[from].position;
      const b = nodes[to].position;
      positions.set([a.x, a.y, a.z, b.x, b.y, b.z], index * 6);
    });
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geometry;
  }, [edges, hoveredNode, nodes]);

  const materials = useMemo(
    () => [
      new THREE.MeshStandardMaterial({
        color: "#285b6b",
        emissive: "#00E5FF",
        emissiveIntensity: 0.4,
        metalness: 0.7,
        roughness: 0.35,
        transparent: true,
        opacity: 0,
      }),
      new THREE.MeshStandardMaterial({
        color: "#49416b",
        emissive: "#8B5CF6",
        emissiveIntensity: 0.4,
        metalness: 0.7,
        roughness: 0.35,
        transparent: true,
        opacity: 0,
      }),
      new THREE.MeshStandardMaterial({
        color: "#b2d5df", emissive: "#81d7e4", emissiveIntensity: 0.6,
        metalness: 0.65, roughness: 0.3, transparent: true, opacity: 0,
      }),
    ],
    [],
  );

  const edgeMaterial = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: "#2AC7D8",
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [],
  );

  const highlightMaterial = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: "#EAFDFF",
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [],
  );

  useFrame((state, delta) => {
    const core = runtime.current;
    const node = group.current;
    if (!core || !node) return;
    const store = useSceneStore.getState();
    const reducedMotion = store.reducedMotion;
    const time = reducedMotion ? 0 : state.clock.elapsedTime;

    node.visible = core.neural > 0.012;
    const targetScale = 0.86 + core.neural * 0.42 + core.explode * 0.04;
    node.scale.x = damp(node.scale.x, targetScale, 3, delta);
    node.scale.y = damp(node.scale.y, targetScale, 3, delta);
    node.scale.z = damp(node.scale.z, targetScale, 3, delta);

    node.rotation.y = damp(
      node.rotation.y,
      reducedMotion ? 0 : time * 0.14 + store.pointer.x * 0.12,
      2.6,
      delta,
    );
    node.rotation.x = damp(
      node.rotation.x,
      reducedMotion ? 0 : Math.sin(time * 0.4) * 0.08 - store.pointer.y * 0.08,
      2.6,
      delta,
    );

    materials.forEach((material) => {
      material.opacity = core.neural;
    });
    edgeMaterial.opacity = core.neural * 0.3;
    highlightMaterial.opacity = core.neural * 0.9;

    nodeRefs.current.forEach((mesh, index) => {
      if (!mesh) return;
      const data = nodes[index];
      const pulse = reducedMotion ? 1 : 0.85 + 0.25 * Math.sin(time * 1.8 + data.phase);
      const scale = data.base * (0.4 + core.neural * 0.85) * pulse * (hoveredNode === index ? 1.9 : 1);
      mesh.scale.setScalar(scale);
    });
  });

  return (
    <group ref={group} visible={false}>
      <lineSegments geometry={edgeGeometry}>
        <primitive object={edgeMaterial} attach="material" />
      </lineSegments>
      {highlightGeometry ? (
        <lineSegments geometry={highlightGeometry}>
          <primitive object={highlightMaterial} attach="material" />
        </lineSegments>
      ) : null}

      {nodes.map((node, index) => (
        <mesh
          key={`${node.position.x}-${node.position.y}-${index}`}
          ref={(mesh) => {
            nodeRefs.current[index] = mesh;
          }}
          geometry={nodeGeometry}
          material={materials[node.colorIndex]}
          position={node.position}
          onPointerOver={(event) => {
            event.stopPropagation();
            setHoveredNode(index);
            setHoveredComponent("neural");
          }}
          onPointerOut={() => {
            setHoveredNode(null);
            setHoveredComponent(null);
          }}
          onClick={(event) => {
            event.stopPropagation();
            setSelectedComponent("neural");
          }}
        />
      ))}

      {hoveredNode !== null ? (
        <group position={nodes[hoveredNode].position}>
          <mesh scale={0.16}>
            <sphereGeometry args={[1, 16, 16]} />
            <meshBasicMaterial
              color="#D7FDFF"
              transparent
              opacity={0.14}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
          <mesh scale={0.11} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.8, 0.94, 36]} />
            <meshBasicMaterial
              color="#EAFDFF"
              transparent
              opacity={0.8}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>
      ) : null}
    </group>
  );
}

/* --------------------------------------------------------------------------
   Floating mechanical fragments
   -------------------------------------------------------------------------- */

function FragmentVisual({ kind, accent }: { kind: FragmentKind; accent: string }) {
  const surface = useCoreSurface();
  if (kind === "ring") {
    return (
      <group>
        <mesh>
          <torusGeometry args={[0.16, 0.036, 12, 40]} />
          <meshStandardMaterial
            {...surface}
            bumpScale={0.003}
            color="#667381"
            metalness={0.96}
            roughness={0.22}
            envMapIntensity={1.7}
          />
        </mesh>
        <mesh>
          <torusGeometry args={[0.16, 0.011, 8, 40]} />
          <meshStandardMaterial
            color={accent}
            emissive={accent}
            emissiveIntensity={1.7}
            toneMapped={false}
          />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.02, 0.02, 0.12, 8]} />
          <meshStandardMaterial color="#4A5563" metalness={1} roughness={0.2} />
        </mesh>
      </group>
    );
  }

  if (kind === "crystal") {
    return (
      <group>
        <mesh>
          <octahedronGeometry args={[0.17, 0]} />
          <meshStandardMaterial
            {...surface}
            bumpScale={0.003}
            color="#495869"
            metalness={0.92}
            roughness={0.16}
            envMapIntensity={2.1}
            emissive={accent}
            emissiveIntensity={0.45}
          />
        </mesh>
        <mesh scale={1.18}>
          <octahedronGeometry args={[0.17, 0]} />
          <meshBasicMaterial
            color={accent}
            wireframe
            transparent
            opacity={0.5}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>
    );
  }

  return (
    <group>
      <RoundedBox args={[0.34, 0.2, 0.06]} radius={0.02} smoothness={2}>
        <meshStandardMaterial
          {...surface}
          bumpScale={0.003}
          color="#667381"
          metalness={0.97}
          roughness={0.22}
          envMapIntensity={2.0}
        />
      </RoundedBox>
      <mesh position={[0, 0, 0.036]}>
        <boxGeometry args={[0.22, 0.014, 0.012]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={2}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[-0.115, 0.062, 0.036]}>
        <boxGeometry args={[0.05, 0.014, 0.012]} />
        <meshStandardMaterial color="#5B6674" metalness={1} roughness={0.2} />
      </mesh>
    </group>
  );
}

function FragmentItem({
  config,
  runtime,
}: {
  config: FragmentConfig;
  runtime: RefObject<CoreRuntime>;
}) {
  const group = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const setHoveredComponent = useSceneStore((state) => state.setHoveredComponent);
  const setSelectedComponent = useSceneStore((state) => state.setSelectedComponent);

  useFrame((state, delta) => {
    const core = runtime.current;
    const node = group.current;
    if (!core || !node) return;
    const store = useSceneStore.getState();
    const reducedMotion = store.reducedMotion;
    const time = reducedMotion ? 0 : state.clock.elapsedTime;
    const pointerX = reducedMotion ? 0 : store.pointer.x;
    const pointerY = reducedMotion ? 0 : store.pointer.y;

    const spread = clamp(core.explode + core.projectCards * 0.3);
    const radius = 1.5 + (config.distance - 1.5) * spread;
    const [dx, dy, dz] = config.direction;
    const proximity = reducedMotion
      ? 0
      : Math.max(0, 1 - Math.hypot(dx - pointerX * 0.9, dy - pointerY * 0.9) / 0.9);
    const float = reducedMotion ? 0 : Math.sin(time * 0.7 + config.seed) * 0.06;

    node.position.x = damp(
      node.position.x,
      dx * radius + pointerX * 0.24 * proximity,
      3,
      delta,
    );
    node.position.y = damp(
      node.position.y,
      dy * radius + float + pointerY * 0.2 * proximity,
      3,
      delta,
    );
    node.position.z = damp(node.position.z, dz * radius, 3, delta);

    node.rotation.x = damp(
      node.rotation.x,
      config.rotation[0] + (reducedMotion ? 0 : time * 0.16) + core.explode * dz * 0.9,
      2.4,
      delta,
    );
    node.rotation.y = damp(
      node.rotation.y,
      config.rotation[1] + (reducedMotion ? 0 : time * 0.21),
      2.4,
      delta,
    );
    node.rotation.z = damp(
      node.rotation.z,
      config.rotation[2] + (reducedMotion ? 0 : time * 0.11) + core.explode * dx * 0.8,
      2.4,
      delta,
    );

    const targetScale = config.scale * (hovered ? 1.16 : 1);
    node.scale.x = damp(node.scale.x, targetScale, 5, delta);
    node.scale.y = damp(node.scale.y, targetScale, 5, delta);
    node.scale.z = damp(node.scale.z, targetScale, 5, delta);
  });

  return (
    <group
      ref={group}
      onPointerOver={(event) => {
        event.stopPropagation();
        setHovered(true);
        setHoveredComponent("ssd");
      }}
      onPointerOut={() => {
        setHovered(false);
        setHoveredComponent(null);
      }}
      onClick={(event) => {
        event.stopPropagation();
        setSelectedComponent("ssd");
      }}
    >
      <FragmentVisual kind={config.kind} accent={config.accent} />
      {hovered ? (
        <mesh scale={0.9}>
          <sphereGeometry args={[0.24, 16, 16]} />
          <meshBasicMaterial
            color={config.accent}
            transparent
            opacity={0.12}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ) : null}
    </group>
  );
}

function Fragments({ runtime }: { runtime: RefObject<CoreRuntime> }) {
  const { size } = useThree();
  const count = size.width < 768 ? 10 : fragmentConfigs.length;
  return (
    <group>
      {fragmentConfigs.slice(0, count).map((config) => (
        <FragmentItem key={config.seed} config={config} runtime={runtime} />
      ))}
    </group>
  );
}

/* --------------------------------------------------------------------------
   Orbital energy motes
   -------------------------------------------------------------------------- */

const moteVertexShader = `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uPixelRatio;
  attribute float aRadius;
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aSize;
  varying float vAlpha;
  varying float vMix;

  void main() {
    vec3 dir = normalize(position);
    float angle = uTime * aSpeed + aPhase;
    float c = cos(angle);
    float s = sin(angle);
    dir = vec3(
      dir.x * c - dir.z * s,
      dir.y + sin(uTime * 0.4 + aPhase) * 0.05,
      dir.x * s + dir.z * c
    );

    float radius = aRadius + sin(uTime * 0.6 + aPhase) * 0.06;
    vec3 pos = dir * radius;

    vec2 pointer = uPointer * 2.4;
    vec2 delta = pointer - pos.xy;
    float prox = smoothstep(2.2, 0.0, length(delta));
    pos.xy += normalize(delta + 0.0001) * prox * 0.16;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aSize * uPixelRatio * (34.0 / max(0.1, -mvPosition.z));
    gl_Position = projectionMatrix * mvPosition;

    vAlpha = (0.18 + prox * 0.5) * 0.9;
    vMix = fract(aPhase * 0.159 + aRadius * 0.2);
  }
`;

const moteFragmentShader = `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uIntensity;
  varying float vAlpha;
  varying float vMix;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float dist = length(uv);
    float core = smoothstep(0.5, 0.02, dist);
    float glow = smoothstep(0.5, 0.2, dist) * 0.3;
    float alpha = (core + glow) * vAlpha * uIntensity;
    if (alpha < 0.006) discard;
    vec3 color = mix(uColorA, uColorB, step(0.7, vMix));
    gl_FragColor = vec4(color, alpha);
  }
`;

function EnergyMotes({ runtime }: { runtime: RefObject<CoreRuntime> }) {
  const { size } = useThree();
  const count = size.width < 768 ? 130 : 280;

  const { geometry, uniforms } = useMemo(() => {
    const random = seededRandom(31877);
    const positions = new Float32Array(count * 3);
    const radii = new Float32Array(count);
    const phases = new Float32Array(count);
    const speeds = new Float32Array(count);
    const sizes = new Float32Array(count);

    for (let index = 0; index < count; index += 1) {
      const theta = Math.acos(2 * random() - 1);
      const phi = random() * Math.PI * 2;
      const sinTheta = Math.sin(theta);
      positions[index * 3] = sinTheta * Math.cos(phi);
      positions[index * 3 + 1] = Math.cos(theta);
      positions[index * 3 + 2] = sinTheta * Math.sin(phi);
      radii[index] = 0.95 + random() * 1.75;
      phases[index] = random() * Math.PI * 2;
      speeds[index] = 0.16 + random() * 0.42;
      sizes[index] = 0.5 + random() * 1.35;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aRadius", new THREE.BufferAttribute(radii, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    geo.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));

    return {
      geometry: geo,
      uniforms: {
        uTime: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uPixelRatio: { value: 1 },
        uIntensity: { value: 0.9 },
        uColorA: { value: new THREE.Color("#00E5FF") },
        uColorB: { value: new THREE.Color("#8B5CF6") },
      },
    };
  }, [count]);

  useFrame((state, delta) => {
    const core = runtime.current;
    if (!core) return;
    const store = useSceneStore.getState();
    const reducedMotion = store.reducedMotion;
    uniforms.uTime.value = reducedMotion ? 0 : state.clock.elapsedTime;
    uniforms.uIntensity.value = damp(
      uniforms.uIntensity.value,
      0.35 + core.glow * 0.6 + core.neural * 0.25,
      3,
      delta,
    );
    uniforms.uPointer.value.x += (store.pointer.x - uniforms.uPointer.value.x) * 0.05;
    uniforms.uPointer.value.y += (store.pointer.y - uniforms.uPointer.value.y) * 0.05;
    uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 1.8);
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        vertexShader={moteVertexShader}
        fragmentShader={moteFragmentShader}
      />
    </points>
  );
}

/* --------------------------------------------------------------------------
   Core assembly
   -------------------------------------------------------------------------- */

export function EnergyCore() {
  const group = useRef<THREE.Group>(null);
  const runtime = useRef<CoreRuntime>({
    explode: 0,
    glow: 0.9,
    network: 0,
    neural: 0,
    projectCards: 0,
    circuits: 0.1,
    disassemble: 0,
    subStep: 0,
  });
  const keyLight = useRef<THREE.PointLight>(null);
  const rimLight = useRef<THREE.PointLight>(null);
  const { size } = useThree();

  useFrame((state, delta) => {
    const store = useSceneStore.getState();
    const stage = stageAt(store.timeline);
    const mobile = size.width < 768;
    const reducedMotion = store.reducedMotion;
    const node = group.current;
    const core = runtime.current;

    core.explode = damp(core.explode, stage.explode, 3.2, delta);
    core.glow = damp(core.glow, stage.glow, 3, delta);
    core.network = damp(core.network, stage.network, 3, delta);
    core.neural = damp(core.neural, stage.neural, 3, delta);
    core.projectCards = damp(core.projectCards, stage.projectCards, 3, delta);
    core.circuits = damp(core.circuits, stage.circuits, 3, delta);

    if (!node) return;
    const time = reducedMotion ? 0 : state.clock.elapsedTime;
    const pointerX = reducedMotion ? 0 : store.pointer.x;
    const pointerY = reducedMotion ? 0 : store.pointer.y;

    const targetX = mobile ? stage.computer[0] * 0.32 : stage.computer[0];
    const targetY =
      (mobile ? stage.computer[1] * 0.7 - 0.62 : stage.computer[1]) +
      (reducedMotion ? 0 : Math.sin(time * 0.55) * 0.045);
    const targetZ = mobile ? stage.computer[2] * 0.6 : stage.computer[2];

    node.position.x = damp(node.position.x, targetX, 3.1, delta);
    node.position.y = damp(node.position.y, targetY, 3.1, delta);
    node.position.z = damp(node.position.z, targetZ, 3.1, delta);

    node.rotation.x = damp(
      node.rotation.x,
      stage.rotation[0] + pointerY * 0.1 + (reducedMotion ? 0 : Math.sin(time * 0.13) * 0.02),
      3,
      delta,
    );
    node.rotation.y = damp(
      node.rotation.y,
      stage.rotation[1] + pointerX * 0.16 + (reducedMotion ? 0 : time * 0.035),
      3,
      delta,
    );
    node.rotation.z = damp(node.rotation.z, stage.rotation[2], 3, delta);

    const baseScale = mobile ? 0.74 : 1;
    node.scale.x = damp(node.scale.x, baseScale, 3, delta);
    node.scale.y = damp(node.scale.y, baseScale, 3, delta);
    node.scale.z = damp(node.scale.z, baseScale, 3, delta);

    if (keyLight.current) {
      keyLight.current.position.x = damp(keyLight.current.position.x, pointerX * 2.4, 4, delta);
      keyLight.current.position.y = damp(keyLight.current.position.y, pointerY * 1.8 + 0.9, 4, delta);
      keyLight.current.position.z = damp(keyLight.current.position.z, 2, 4, delta);
      keyLight.current.intensity = 5 + core.glow * 5 + core.neural * 2;
    }
    if (rimLight.current) {
      rimLight.current.position.x = damp(rimLight.current.position.x, -pointerX * 2.1, 4, delta);
      rimLight.current.position.y = damp(rimLight.current.position.y, -pointerY * 1.4 - 0.3, 4, delta);
      rimLight.current.position.z = damp(rimLight.current.position.z, -1.6, 4, delta);
      rimLight.current.intensity = 4 + core.glow * 3;
    }
  });

  return (
    <CoreSurfaceProvider>
    <group ref={group} position={[1.55, 0.12, 0]}>
      <Shell runtime={runtime} />
      <CoreRings runtime={runtime} />
      <Chamber runtime={runtime} />
      <NeuralLattice runtime={runtime} />
      <Fragments runtime={runtime} />
      <EnergyMotes runtime={runtime} />
      <EnergyLinks runtime={runtime} />
      <pointLight ref={keyLight} color="#00E5FF" intensity={7} distance={16} decay={2} />
      <pointLight ref={rimLight} color="#8B5CF6" intensity={5} distance={16} decay={2} />
      <pointLight color="#BFFBFF" intensity={2} distance={7} decay={2} />
    </group>
    </CoreSurfaceProvider>
  );
}
