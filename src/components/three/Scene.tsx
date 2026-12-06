"use client";

import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import { Suspense, useRef } from "react";
import { useSceneStore } from "@/lib/scene-store";
import { EnergyCore } from "./EnergyCore";
import { GridFloor } from "./GridFloor";
import { ParticleField } from "./ParticleField";
import { SceneRig } from "./SceneRig";
import { SkillsNetwork } from "./SkillsNetwork";

function ReadySignal() {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    useSceneStore.getState().setSceneReady(true);
    useSceneStore.getState().setWebglAvailable(true);
  });
  return null;
}

export function Scene() {
  const { size } = useThree();
  const mobile = size.width < 768;
  const reducedMotion = useSceneStore((state) => state.reducedMotion);

  return (
    <>
      <SceneRig />
      <fog attach="fog" args={["#050505", 18, 42]} />

      <ambientLight intensity={0.32} color="#cdedff" />
      <hemisphereLight args={["#5af4ff", "#050505", 0.7]} />
      <directionalLight
        position={[5.5, 7, 6]}
        intensity={2.4}
        color="#dffaff"
      />
      <directionalLight position={[-7, 2, 4]} intensity={0.85} color="#8B5CF6" />
      <pointLight position={[-3, 1.5, 4]} intensity={28} distance={14} decay={2} color="#00E5FF" />
      <pointLight position={[5, -1.5, 4]} intensity={20} distance={12} decay={2} color="#8B5CF6" />
      <spotLight
        position={[0, 7, 3]}
        angle={0.55}
        penumbra={0.9}
        intensity={32}
        distance={22}
        color="#d8f9ff"
      />

      <Suspense fallback={null}>
        <Environment resolution={128} frames={1}>
          <Lightformer
            form="rect"
            intensity={3.8}
            color="#d9fbff"
            position={[0, 6, -9]}
            scale={[12, 6, 1]}
          />
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#00E5FF"
            position={[-7, 2, 2]}
            rotation-y={Math.PI / 2}
            scale={[5, 7, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.8}
            color="#8B5CF6"
            position={[7, 0, 2]}
            rotation-y={-Math.PI / 2}
            scale={[5, 7, 1]}
          />
          <Lightformer
            form="ring"
            intensity={1.1}
            color="#ffffff"
            position={[0, 2, 8]}
            scale={[4, 4, 1]}
          />
        </Environment>
      </Suspense>

      <EnergyCore />
      <SkillsNetwork />
      <GridFloor />
      <ParticleField count={mobile ? 180 : reducedMotion ? 260 : 640} />
      <ContactShadows
        position={[1.4, -2.74, 0]}
        opacity={0.58}
        scale={24}
        blur={2.6}
        far={5.5}
        resolution={mobile ? 256 : 512}
        color="#000000"
      />

      {!mobile ? (
        <EffectComposer multisampling={0}>
          <Bloom
            intensity={0.55}
            luminanceThreshold={0.62}
            luminanceSmoothing={0.32}
            mipmapBlur
          />
          <Vignette darkness={0.48} offset={0.22} />
        </EffectComposer>
      ) : null}

      <ReadySignal />
    </>
  );
}
