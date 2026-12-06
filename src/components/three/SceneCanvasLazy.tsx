"use client";

import dynamic from "next/dynamic";

export const SceneCanvasLazy = dynamic(
  () => import("@/components/three/SceneCanvas").then((module) => module.SceneCanvas),
  {
    ssr: false,
    loading: () => <div className="scene-fallback" aria-hidden="true" />,
  },
);
