export type SceneFocus = "overview" | "exploded" | "cpu" | "gpu" | "ssd" | "journey" | "final";

export type SceneStage = {
  name: string;
  camera: [number, number, number];
  target: [number, number, number];
  computer: [number, number, number];
  rotation: [number, number, number];
  explode: number;
  network: number;
  neural: number;
  projectCards: number;
  circuits: number;
  grid: number;
  glow: number;
};

/**
 * One continuous cinematic path. Each stage is a keyframe; SceneRig
 * interpolates the camera while the core reads the same blended values to
 * disassemble the shell, expand the rings, open the chamber, surface the
 * neural lattice, scatter the fragments and route energy between them.
 */
export const sceneStages: SceneStage[] = [
  {
    name: "Core online",
    camera: [8.4, 3.1, 11.6],
    target: [0.75, 0.05, 0],
    computer: [1.55, 0.1, 0],
    rotation: [-0.05, -0.46, 0.015],
    explode: 0,
    network: 0,
    neural: 0,
    projectCards: 0,
    circuits: 0.08,
    grid: 0.52,
    glow: 0.92,
  },
  {
    name: "Shell separation",
    camera: [8.8, 4.3, 13.4],
    target: [0.55, 0.2, 0],
    computer: [1.4, 0.1, 0],
    rotation: [0.02, -0.18, 0],
    explode: 1,
    network: 0.06,
    neural: 0.18,
    projectCards: 0,
    circuits: 0.36,
    grid: 0.68,
    glow: 1,
  },
  {
    name: "Rings expand / skill map",
    camera: [4.4, 2.1, 7.3],
    target: [0.95, 0.35, 0.1],
    computer: [1.5, 0.18, 0],
    rotation: [0.03, 0.12, 0],
    explode: 1,
    network: 1,
    neural: 0.45,
    projectCards: 0,
    circuits: 0.6,
    grid: 0.8,
    glow: 1,
  },
  {
    name: "Inside the energy chamber",
    camera: [1.9, 0.55, 2.45],
    target: [1.56, 0.14, 0],
    computer: [1.55, 0.14, 0.1],
    rotation: [0.05, 0.28, 0],
    explode: 1,
    network: 0.26,
    neural: 1,
    projectCards: 0,
    circuits: 0.55,
    grid: 0.58,
    glow: 1,
  },
  {
    name: "Fragments / project field",
    camera: [4.7, 0.6, 7.3],
    target: [1.35, -0.25, 0.5],
    computer: [1.8, 0, 0.15],
    rotation: [0.06, 0.1, 0.02],
    explode: 0.9,
    network: 0.16,
    neural: 0.34,
    projectCards: 1,
    circuits: 0.66,
    grid: 0.76,
    glow: 0.96,
  },
  {
    name: "Energy routed between components",
    camera: [7.1, 3.0, 11.2],
    target: [0.85, 0.1, 0],
    computer: [1.25, 0.05, 0],
    rotation: [0.02, -0.06, 0],
    explode: 0.7,
    network: 0.18,
    neural: 0.24,
    projectCards: 0.14,
    circuits: 1,
    grid: 0.85,
    glow: 1,
  },
  {
    name: "Core reassembled",
    camera: [7.5, 2.5, 10.6],
    target: [0.5, 0.02, 0],
    computer: [1.0, 0.05, 0],
    rotation: [-0.02, -0.3, 0],
    explode: 0,
    network: 0,
    neural: 0.1,
    projectCards: 0,
    circuits: 0.8,
    grid: 0.9,
    glow: 1,
  },
];

export function stageAt(timeline: number): SceneStage {
  const clamped = Math.max(0, Math.min(timeline, sceneStages.length - 1));
  const low = Math.floor(clamped);
  const high = Math.min(low + 1, sceneStages.length - 1);
  const raw = clamped - low;
  const t = raw * raw * (3 - 2 * raw);
  const a = sceneStages[low];
  const b = sceneStages[high];

  const mix = (x: number, y: number) => x + (y - x) * t;
  const mixVec = (x: [number, number, number], y: [number, number, number]) =>
    [mix(x[0], y[0]), mix(x[1], y[1]), mix(x[2], y[2])] as [number, number, number];

  return {
    ...a,
    name: t < 0.5 ? a.name : b.name,
    camera: mixVec(a.camera, b.camera),
    target: mixVec(a.target, b.target),
    computer: mixVec(a.computer, b.computer),
    rotation: mixVec(a.rotation, b.rotation),
    explode: mix(a.explode, b.explode),
    network: mix(a.network, b.network),
    neural: mix(a.neural, b.neural),
    projectCards: mix(a.projectCards, b.projectCards),
    circuits: mix(a.circuits, b.circuits),
    grid: mix(a.grid, b.grid),
    glow: mix(a.glow, b.glow),
  };
}
