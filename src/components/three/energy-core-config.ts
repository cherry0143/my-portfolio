import { seededRandom } from "@/lib/utils";

/** Shared configuration for the AI Energy Core.
 * 
 * The scroll timeline drives a single runtime object that every subsystem
 * reads from, so the shell, rings, chamber, neural lattice, fragments and
 * energy links all disassemble and reassemble as one precision instrument.
 */
export type CoreRuntime = {
  explode: number;
  glow: number;
  network: number;
  neural: number;
  projectCards: number;
  circuits: number;
  /** Overall disassembly progress 0–1 */
  disassemble: number;
  /** Secondary animation state for nested components */
  subStep: number;
};

export const CORE_RADIUS = 1.46;
export const SHELL_THICKNESS = 0.12;

/** Fragment kinds used in the core's disassembly. */
export type FragmentKind = "plate" | "ring" | "crystal";

/** Configuration for each floating fragment. */
export type FragmentConfig = {
  direction: [number, number, number];
  distance: number;
  rotation: [number, number, number];
  scale: number;
  accent: string;
  kind: FragmentKind;
  seed: number;
};

/** Deterministic Fibonacci-sphere distribution so the fragments feel
 * engineered rather than scattered, and so the energy links can target
 * the exact same anchor points without duplicating the maths.
 *
 * Colors accent the AI Energy Core palette: cyan (#00E5FF) and violet (#8B5CF6)
 * with secondary accents teal (#7DF9FF) and pale rose (#A78BFA).
 */
function buildFragments(count: number): FragmentConfig[] {
  const random = seededRandom(82417);
  const accents = ["#00E5FF", "#8B5CF6", "#7DF9FF", "#A78BFA"];
  const kinds: FragmentKind[] = ["plate", "ring", "crystal", "plate", "crystal", "ring"];

  return Array.from({ length: count }, (_, index) => {
    const y = 1 - (2 * (index + 0.5)) / count;
    const ring = Math.sqrt(Math.max(0, 1 - y * y));
    const angle = index * 2.399963229728653;
    return {
      direction: [Math.cos(angle) * ring, y, Math.sin(angle) * ring] as [number, number, number],
      distance: 2.15 + random() * 0.95,
      rotation: [random() * Math.PI, random() * Math.PI, random() * Math.PI] as [number, number, number],
      scale: 0.72 + random() * 0.7,
      accent: accents[index % accents.length],
      kind: kinds[index % kinds.length],
      seed: index * 97 + 13,
    };
  });
}

export const fragmentConfigs = buildFragments(16);