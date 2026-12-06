"use client";

import { create } from "zustand";
import type { ComponentKey } from "@/content/resume";

type PointerState = { x: number; y: number };

type SceneStore = {
  timeline: number;
  pageProgress: number;
  activeSection: string;
  pointer: PointerState;
  selectedComponent: ComponentKey | null;
  hoveredComponent: ComponentKey | null;
  hoveredSkill: string | null;
  sceneReady: boolean;
  webglAvailable: boolean;
  reducedMotion: boolean;
  terminalOpen: boolean;
  setTimeline: (timeline: number, pageProgress: number) => void;
  setActiveSection: (section: string) => void;
  setPointer: (pointer: PointerState) => void;
  setSelectedComponent: (component: ComponentKey | null) => void;
  setHoveredComponent: (component: ComponentKey | null) => void;
  setHoveredSkill: (skill: string | null) => void;
  setSceneReady: (ready: boolean) => void;
  setWebglAvailable: (available: boolean) => void;
  setReducedMotion: (reduced: boolean) => void;
  setTerminalOpen: (open: boolean) => void;
};

export const useSceneStore = create<SceneStore>((set) => ({
  timeline: 0,
  pageProgress: 0,
  activeSection: "home",
  pointer: { x: 0, y: 0 },
  selectedComponent: null,
  hoveredComponent: null,
  hoveredSkill: null,
  sceneReady: false,
  webglAvailable: true,
  reducedMotion: false,
  terminalOpen: false,
  setTimeline: (timeline, pageProgress) => set({ timeline, pageProgress }),
  setActiveSection: (activeSection) => set({ activeSection }),
  setPointer: (pointer) => set({ pointer }),
  setSelectedComponent: (selectedComponent) => set({ selectedComponent }),
  setHoveredComponent: (hoveredComponent) => set({ hoveredComponent }),
  setHoveredSkill: (hoveredSkill) => set({ hoveredSkill }),
  setSceneReady: (sceneReady) => set({ sceneReady }),
  setWebglAvailable: (webglAvailable) => set({ webglAvailable }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setTerminalOpen: (terminalOpen) => set({ terminalOpen }),
}));
