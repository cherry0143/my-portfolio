"use client";

import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { Component, useEffect, useState, type ReactNode } from "react";
import { useSceneStore } from "@/lib/scene-store";
import { Scene } from "./Scene";
import { PortraitParticles } from "./PortraitParticles";

function webglSupported() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    return false;
  }
}

class SceneErrorBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

export function SceneCanvas() {
  const setWebglAvailable = useSceneStore((state) => state.setWebglAvailable);
  const setSelectedComponent = useSceneStore((state) => state.setSelectedComponent);
  const [status, setStatus] = useState<"checking" | "ready" | "unsupported">("checking");

  useEffect(() => {
    const supported = webglSupported();
    setStatus(supported ? "ready" : "unsupported");
    setWebglAvailable(supported);
    useSceneStore.getState().setSelectedComponent(null);
    if (!supported) {
      useSceneStore.getState().setSceneReady(true);
    }
  }, [setWebglAvailable]);

  const handleError = () => {
    setStatus("unsupported");
    setWebglAvailable(false);
    useSceneStore.getState().setSceneReady(true);
  };

  if (status === "checking") {
    return <div className="scene-fallback" aria-hidden="true" />;
  }

  if (status === "unsupported") {
    return (
      <>
        <div className="scene-fallback" aria-hidden="true" />
        <p className="scene-fallback-note" role="status">
          3D scene unavailable — all portfolio content remains accessible in the standard layout.
        </p>
      </>
    );
  }

  return (
    <div className="fixed inset-0 z-0" aria-hidden="true">
      <SceneErrorBoundary onError={handleError}>
        <Canvas
          camera={{ position: [9.4, 3.8, 12.4], fov: 38, near: 0.1, far: 80 }}
          dpr={[1, 1.75]}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: "high-performance",
            stencil: false,
            depth: true,
          }}
          performance={{ min: 0.58 }}
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.12;
            gl.outputColorSpace = THREE.SRGBColorSpace;
            gl.setClearColor(0x050505, 0);
          }}
          onPointerMissed={() => setSelectedComponent(null)}
        >
          <Scene />
          <PortraitParticles />
        </Canvas>
      </SceneErrorBoundary>
    </div>
  );
}
