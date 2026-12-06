"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { skillCategories, skills, type SkillCategoryId } from "@/content/resume";
import { useSceneStore } from "@/lib/scene-store";
import { stageAt } from "@/lib/scene-config";
import { damp, seededRandom } from "@/lib/utils";

type Node = {
  skillId: string;
  name: string;
  category: SkillCategoryId;
  position: THREE.Vector3;
  color: THREE.Color;
  size: number;
};

const clusterPositions: Record<SkillCategoryId, [number, number, number]> = {
  programming: [-2.25, 1.18, 0.28],
  "machine-learning": [-0.55, 1.72, -0.16],
  ai: [1.58, 1.38, 0.2],
  libraries: [2.45, -0.08, -0.28],
  data: [0.62, -1.62, 0.14],
  tools: [-1.88, -1.22, -0.22],
};

export function SkillsNetwork() {
  const group = useRef<THREE.Group>(null);
  const core = useRef<THREE.Group>(null);
  const { size } = useThree();
  const hoveredSkill = useSceneStore((state) => state.hoveredSkill);
  const setHoveredSkill = useSceneStore((state) => state.setHoveredSkill);
  const reducedMotion = useSceneStore((state) => state.reducedMotion);
  const opacityRef = useRef(0);
  const opacityTarget = useRef(0);

  const { nodes, edges, hubNodes, sphereGeometry } = useMemo(() => {
    const random = seededRandom(77199);
    const generated: Node[] = [];
    const edgePairs: [number, number][] = [];
    const categoryIndex = new Map<SkillCategoryId, number[]>();

    skillCategories.forEach((category) => {
      const skillsInCategory = skills.filter((skill) => skill.category === category.id);
      const center = new THREE.Vector3(...clusterPositions[category.id]);
      const hubIndex = generated.length;
      generated.push({
        skillId: `hub-${category.id}`,
        name: category.shortLabel,
        category: category.id,
        position: center.clone(),
        color: new THREE.Color(category.color),
        size: 0.085,
      });

      const indexes: number[] = [];
      skillsInCategory.forEach((skill, index) => {
        const angle = index * 2.399963 + random() * 0.4;
        const radius = 0.26 + Math.sqrt((index + 1) / skillsInCategory.length) * 0.62;
        const position = new THREE.Vector3(
          center.x + Math.cos(angle) * radius,
          center.y + Math.sin(angle) * radius * 0.7,
          center.z + (random() - 0.5) * 0.42,
        );
        const nodeIndex = generated.length;
        generated.push({
          skillId: skill.id,
          name: skill.name,
          category: category.id,
          position,
          color: new THREE.Color(category.color),
          size: 0.035 + random() * 0.018,
        });
        indexes.push(nodeIndex);
        edgePairs.push([hubIndex, nodeIndex]);
        if (index > 0 && random() > 0.38) {
          edgePairs.push([nodeIndex, indexes[Math.max(0, index - 1)]]);
        }
      });

      indexes.push(hubIndex);
      categoryIndex.set(category.id, indexes);
    });

    const categoryIds = skillCategories.map((category) => category.id);
    const hubs = skillCategories.map((_, index) => index);
    categoryIds.forEach((_, index) => {
      const next = (index + 1) % categoryIds.length;
      const from = generated.findIndex((node) => node.skillId === `hub-${categoryIds[index]}`);
      const to = generated.findIndex((node) => node.skillId === `hub-${categoryIds[next]}`);
      if (from >= 0 && to >= 0) edgePairs.push([from, to]);
      if (hubs[index] !== undefined && index % 2 === 0) {
        const opposite = generated.findIndex(
          (node) => node.skillId === `hub-${categoryIds[(index + 3) % categoryIds.length]}`,
        );
        if (opposite >= 0 && from >= 0) edgePairs.push([from, opposite]);
      }
    });

    const edgePositions = new Float32Array(edgePairs.length * 6);
    edgePairs.forEach(([from, to], index) => {
      const a = generated[from].position;
      const b = generated[to].position;
      edgePositions.set([a.x, a.y, a.z, b.x, b.y, b.z], index * 6);
    });

    return {
      nodes: generated,
      edges: edgePairs,
      hubNodes: new Set(generated.filter((node) => node.skillId.startsWith("hub-")).map((node) => node.skillId)),
      sphereGeometry: new THREE.SphereGeometry(1, 10, 10),
      edgePositions,
    };
  }, []);

  const edgeGeometry = useMemo(() => {
    const positions = new Float32Array(edges.length * 6);
    edges.forEach(([from, to], index) => {
      const a = nodes[from].position;
      const b = nodes[to].position;
      positions.set([a.x, a.y, a.z, b.x, b.y, b.z], index * 6);
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [edges, nodes]);

  const highlightedEdgeGeometry = useMemo(() => {
    if (!hoveredSkill) return null;
    const nodeIndex = nodes.findIndex((node) => node.skillId === hoveredSkill);
    if (nodeIndex < 0) return null;
    const selectedNode = nodes[nodeIndex];
    const activeEdges = edges.filter(([from, to]) => {
      if (from === nodeIndex || to === nodeIndex) return true;
      const fromNode = nodes[from];
      const toNode = nodes[to];
      return fromNode.category === selectedNode.category && toNode.category === selectedNode.category;
    });

    const positions = new Float32Array(activeEdges.length * 6);
    activeEdges.forEach(([from, to], index) => {
      const a = nodes[from].position;
      const b = nodes[to].position;
      positions.set([a.x, a.y, a.z, b.x, b.y, b.z], index * 6);
    });

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [edges, hoveredSkill, nodes]);

  const hoveredNode = hoveredSkill ? nodes.find((node) => node.skillId === hoveredSkill) : null;

  const materials = useMemo(() => {
    return skillCategories.map((category) => {
      const material = new THREE.MeshStandardMaterial({
        color: category.color,
        emissive: category.color,
        emissiveIntensity: 1.05,
        metalness: 0.6,
        roughness: 0.2,
        transparent: true,
        opacity: 0,
      });
      return material;
    });
  }, []);

  const materialMap = useMemo(
    () => new Map(skillCategories.map((category, index) => [category.id, materials[index]])),
    [materials],
  );

  const baseLineMaterial = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: "#1b6770",
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [],
  );

  const highlightLineMaterial = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: "#A9FBFF",
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [],
  );

  useFrame((state, delta) => {
    const store = useSceneStore.getState();
    const stage = stageAt(store.timeline);
    const mobile = size.width < 768;
    opacityTarget.current = stage.network;
    opacityRef.current = damp(opacityRef.current, opacityTarget.current, 4, delta);
    const node = group.current;
    if (!node) return;

    node.visible = opacityRef.current > 0.012;
    const targetScale = (mobile ? 0.68 : 1) * (0.82 + opacityRef.current * 0.18);
    node.scale.x = damp(node.scale.x, targetScale, 3.2, delta);
    node.scale.y = damp(node.scale.y, targetScale, 3.2, delta);
    node.scale.z = damp(node.scale.z, targetScale, 3.2, delta);
    node.position.x = damp(node.position.x, mobile ? 0.24 : 1.56, 3.2, delta);
    node.position.y = damp(node.position.y, mobile ? -0.52 : 0.08, 3.2, delta);
    node.position.z = damp(node.position.z, mobile ? 0.7 : 0.28, 3.2, delta);

    if (!reducedMotion) {
      node.rotation.y = Math.sin(state.clock.elapsedTime * 0.18) * 0.08 + store.pointer.x * 0.12;
      node.rotation.x = Math.sin(state.clock.elapsedTime * 0.12) * 0.035 - store.pointer.y * 0.05;
    }

    materials.forEach((material) => {
      material.opacity = opacityRef.current;
    });
    baseLineMaterial.opacity = opacityRef.current * 0.38;
    highlightLineMaterial.opacity = opacityRef.current * 0.92;

    if (core.current && !reducedMotion) {
      core.current.rotation.y += delta * 0.12;
      core.current.rotation.x += delta * 0.04;
    }
  });

  return (
    <group ref={group} position={[1.56, 0.08, 0.28]} visible={false}>
      <lineSegments geometry={edgeGeometry} material={baseLineMaterial} />
      {highlightedEdgeGeometry ? (
        <lineSegments geometry={highlightedEdgeGeometry} material={highlightLineMaterial} />
      ) : null}

      {nodes.map((node) => {
        const isHovered = hoveredSkill === node.skillId;
        const isHub = hubNodes.has(node.skillId);
        const material = materialMap.get(node.category);
        if (!material) return null;
        return (
          <mesh
            key={node.skillId}
            geometry={sphereGeometry}
            material={material}
            position={node.position}
            scale={isHovered ? node.size * 2.8 : isHub ? node.size * 1.8 : node.size}
            onPointerOver={(event) => {
              event.stopPropagation();
              if (!node.skillId.startsWith("hub-")) setHoveredSkill(node.skillId);
            }}
            onPointerOut={() => {
              setHoveredSkill(null);
            }}
          />
        );
      })}

      {hoveredNode ? (
        <group position={hoveredNode.position}>
          <mesh scale={hoveredNode.size * 5.2}>
            <sphereGeometry args={[1, 16, 16]} />
            <meshBasicMaterial
              color={hoveredNode.color}
              transparent
              opacity={0.12}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
          <mesh scale={hoveredNode.size * 4}>
            <ringGeometry args={[0.8, 0.92, 36]} />
            <meshBasicMaterial
              color="#D7FDFF"
              transparent
              opacity={0.8}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
          <pointLight color={hoveredNode.color} intensity={2.2} distance={2.1} />
        </group>
      ) : null}

      <group ref={core}>
        <mesh>
          <icosahedronGeometry args={[0.2, 1]} />
          <meshBasicMaterial
            color="#00E5FF"
            wireframe
            transparent
            opacity={0.6}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[0.09, 0]} />
          <meshStandardMaterial
            color="#C8FDFF"
            emissive="#00E5FF"
            emissiveIntensity={3}
            toneMapped={false}
          />
        </mesh>
        <pointLight color="#00E5FF" intensity={1.4} distance={4} />
      </group>

      {Object.entries(clusterPositions).map(([id, position]) => {
        const category = skillCategories.find((entry) => entry.id === id);
        if (!category) return null;
        return (
          <mesh key={id} position={position} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.29, 0.32, 48]} />
            <meshBasicMaterial
              color={category.color}
              transparent
              opacity={0.12}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        );
      })}
    </group>
  );
}
