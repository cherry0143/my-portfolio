"use client";

import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { seededRandom } from "@/lib/utils";

type SurfaceMaps = { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture };
const SurfaceContext = createContext<SurfaceMaps | null>(null);

/** Shared, mipmapped machining maps: texture detail survives camera close-ups
 * without introducing hundreds of extra meshes or external texture downloads. */
export function CoreSurfaceProvider({ children }: { children: ReactNode }) {
  const { gl } = useThree();
  const maps = useMemo(() => {
    const random = seededRandom(80621);
    const canvases = Array.from({ length: 3 }, () => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 1024;
      return canvas;
    });
    const [albedo, relief, roughness] = canvases.map((canvas) => canvas.getContext("2d")!);
    albedo.fillStyle = "#9aa2ac";
    albedo.fillRect(0, 0, 1024, 1024);
    relief.fillStyle = "#808080";
    relief.fillRect(0, 0, 1024, 1024);
    roughness.fillStyle = "#bbbbbb";
    roughness.fillRect(0, 0, 1024, 1024);

    // Directional machining marks, with roughness variation instead of glitter.
    for (let y = 0; y < 1024; y++) {
      const value = Math.floor(108 + random() * 40);
      relief.fillStyle = `rgb(${value},${value},${value})`;
      relief.fillRect(0, y, 1024, 1);
      albedo.fillStyle = `rgba(25,32,40,${random() * 0.07})`;
      albedo.fillRect(0, y, 1024, 1);
      roughness.fillStyle = `rgba(50,50,50,${random() * 0.22})`;
      roughness.fillRect(0, y, 1024, 1);
    }
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const x = col * 128, y = row * 128;
        for (const [ctx, color, width] of [[albedo, "#505b68", 2], [relief, "#383838", 3], [roughness, "#e0e0e0", 4]] as const) {
          ctx.strokeStyle = color;
          ctx.lineWidth = width;
          ctx.beginPath();
          ctx.moveTo(x + 12, y + 14);
          ctx.lineTo(x + 92, y + 14);
          ctx.lineTo(x + 114, y + 36);
          ctx.lineTo(x + 114, y + 106);
          ctx.lineTo(x + 34, y + 106);
          ctx.lineTo(x + 12, y + 84);
          ctx.closePath();
          ctx.stroke();
        }
        // Engraved contact traces and fine index markings.
        albedo.strokeStyle = "#c0c7cd";
        albedo.lineWidth = 1;
        for (let trace = 0; trace < 4; trace++) {
          albedo.beginPath();
          albedo.moveTo(x + 26, y + 32 + trace * 8);
          albedo.lineTo(x + 63, y + 32 + trace * 8);
          albedo.lineTo(x + 82 + trace * 4, y + 51 + trace * 8);
          albedo.stroke();
        }
        albedo.fillStyle = "#545f6b";
        albedo.font = "8px monospace";
        albedo.fillText(`EC-${row}${col}`, x + 25, y + 92);
        for (let tick = 0; tick < 6; tick++) albedo.fillRect(x + 30 + tick * 7, y + 114, 2, 4);
      }
    }
    const textures = canvases.map((canvas, index) => {
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = index === 0 ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
      texture.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
      return texture;
    });
    return { map: textures[0], bumpMap: textures[1], roughnessMap: textures[2] };
  }, [gl]);

  useEffect(() => {
    Object.values(maps).forEach((texture) => { texture.needsUpdate = true; });
    return () => Object.values(maps).forEach((texture) => texture.dispose());
  }, [maps]);

  return <SurfaceContext.Provider value={maps}>{children}</SurfaceContext.Provider>;
}

export function useCoreSurface() {
  return useContext(SurfaceContext) ?? {};
}

function mergeParts(parts: THREE.BufferGeometry[]) {
  // RoundedBoxGeometry is non-indexed; cylinders and boxes are indexed.
  // Three.js requires a consistent format across every merged part.
  const needsNonIndexed = parts.some((part) => part.index === null);
  const compatible = parts.map((part) =>
    needsNonIndexed && part.index ? part.toNonIndexed() : part,
  );
  const geometry = mergeGeometries(compatible);
  compatible.forEach((part, index) => {
    if (part !== parts[index]) part.dispose();
  });
  parts.forEach((part) => part.dispose());
  return geometry;
}

/** Bearing housings, fasteners and stator fins are real geometry, so their
 * silhouettes and specular edges remain legible from every scroll camera. */
export function CoreMechanism() {
  const maps = useCoreSurface();
  const { bearings, contacts, fins } = useMemo(() => {
    const bearingParts: THREE.BufferGeometry[] = [];
    const contactParts: THREE.BufferGeometry[] = [];
    const finParts: THREE.BufferGeometry[] = [];
    for (let index = 0; index < 32; index++) {
      const angle = index / 32 * Math.PI * 2;
      const housing = new RoundedBoxGeometry(0.038, 0.025, 0.038, 2, 0.004);
      housing.rotateZ(angle);
      housing.translate(Math.cos(angle) * 0.54, Math.sin(angle) * 0.54, 0);
      bearingParts.push(housing);
      const bolt = new THREE.CylinderGeometry(0.010, 0.010, 0.008, 6);
      bolt.rotateX(Math.PI / 2);
      bolt.translate(Math.cos(angle) * 0.54, Math.sin(angle) * 0.54, 0.026);
      bearingParts.push(bolt);
      if (index % 2 === 0) {
        const contact = new THREE.BoxGeometry(0.02, 0.006, 0.008);
        contact.rotateZ(angle);
        contact.translate(Math.cos(angle) * 0.518, Math.sin(angle) * 0.518, 0.022);
        contactParts.push(contact);
      }
    }
    for (let index = 0; index < 64; index++) {
      const angle = index / 64 * Math.PI * 2;
      const fin = new THREE.BoxGeometry(0.045, 0.006, 0.028);
      fin.rotateZ(angle);
      fin.translate(Math.cos(angle) * 0.385, Math.sin(angle) * 0.385, 0);
      finParts.push(fin);
    }
    return { bearings: mergeParts(bearingParts), contacts: mergeParts(contactParts), fins: mergeParts(finParts) };
  }, []);
  useEffect(() => () => { bearings.dispose(); contacts.dispose(); fins.dispose(); }, [bearings, contacts, fins]);

  return (
    <group name="precision-core-mechanism">
      {[[0.3, 0.2, 0], [1.75, 0.4, 0.3], [0.2, 1.6, 0.6]].map((rotation, index) => (
        <group key={index} rotation={rotation as [number, number, number]} scale={1 + index * 0.23}>
          <mesh raycast={() => undefined}>
            <torusGeometry args={[0.54, 0.017, 16, 160]} />
            <meshPhysicalMaterial {...maps} color="#5c6a78" metalness={0.92} roughness={0.5} bumpScale={0.003} clearcoat={0.18} />
          </mesh>
          <mesh geometry={bearings} raycast={() => undefined}>
            <meshStandardMaterial color="#8793a0" metalness={0.94} roughness={0.32} />
          </mesh>
          <mesh geometry={contacts} raycast={() => undefined}>
            <meshStandardMaterial color={index === 1 ? "#7969b6" : "#348d9a"} emissive={index === 1 ? "#8b5cf6" : "#00e5ff"} emissiveIntensity={0.75} metalness={0.6} roughness={0.34} />
          </mesh>
        </group>
      ))}
      <mesh geometry={fins} rotation={[0.7, 0.4, 0]} raycast={() => undefined}>
        <meshPhysicalMaterial {...maps} color="#77818b" metalness={0.94} roughness={0.52} bumpScale={0.002} />
      </mesh>
    </group>
  );
}
