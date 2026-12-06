"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { useSceneStore } from "@/lib/scene-store";
import { stageAt } from "@/lib/scene-config";
import { damp } from "@/lib/utils";

export function SceneRig() {
  const { camera, size } = useThree();
  const currentPosition = useRef(new THREE.Vector3(9.4, 3.8, 12.4));
  const currentTarget = useRef(new THREE.Vector3(1.6, 0.1, 0));

  useFrame((_, delta) => {
    const store = useSceneStore.getState();
    const stage = stageAt(store.timeline);
    const mobile = size.width < 768;
    const reduced = store.reducedMotion;

    const parallax = reduced ? 0 : 1;
    const pointerX = store.pointer.x * parallax;
    const pointerY = store.pointer.y * parallax;

    const targetX = mobile ? stage.camera[0] * 0.4 : stage.camera[0];
    const targetY = mobile ? stage.camera[1] * 0.82 + 0.2 : stage.camera[1];
    const targetZ = mobile ? stage.camera[2] * 1.18 : stage.camera[2];

    const lookX = mobile ? stage.target[0] * 0.3 : stage.target[0];
    const lookY = mobile ? stage.target[1] * 0.6 - 0.28 : stage.target[1];
    const lookZ = stage.target[2];

    const desiredPosition = new THREE.Vector3(
      targetX + pointerX * 0.28,
      targetY + pointerY * 0.18,
      targetZ,
    );
    const desiredTarget = new THREE.Vector3(
      lookX + pointerX * 0.08,
      lookY + pointerY * 0.06,
      lookZ,
    );

    const speed = reduced ? 14 : 3.2;

    currentPosition.current.x = damp(currentPosition.current.x, desiredPosition.x, speed, delta);
    currentPosition.current.y = damp(currentPosition.current.y, desiredPosition.y, speed, delta);
    currentPosition.current.z = damp(currentPosition.current.z, desiredPosition.z, speed, delta);
    currentTarget.current.x = damp(currentTarget.current.x, desiredTarget.x, speed, delta);
    currentTarget.current.y = damp(currentTarget.current.y, desiredTarget.y, speed, delta);
    currentTarget.current.z = damp(currentTarget.current.z, desiredTarget.z, speed, delta);

    camera.position.copy(currentPosition.current);
    camera.lookAt(currentTarget.current);
  });

  return null;
}
