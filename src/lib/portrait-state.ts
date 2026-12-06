"use client";

import { create } from "zustand";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

// The user's updated transparent portrait, copied to public without modification.
export const PORTRAIT_SOURCE = `${basePath}/myphoto%20updated.png`;
export const PORTRAIT_WIDTH = 810;
export const PORTRAIT_HEIGHT = 1080;
export const PORTRAIT_ASPECT = PORTRAIT_WIDTH / PORTRAIT_HEIGHT;

type PortraitState = {
  element: HTMLElement | null;
  ready: boolean;
  phase: "scattered" | "gathering" | "formed";
  setElement: (element: HTMLElement | null) => void;
  setReady: (ready: boolean) => void;
  setPhase: (phase: PortraitState["phase"]) => void;
};

// Only lifecycle state goes through React. Pointer history stays in the renderer.
export const usePortraitStore = create<PortraitState>((set) => ({
  element: null,
  ready: false,
  phase: "scattered",
  setElement: (element) => set({ element }),
  setReady: (ready) => set({ ready }),
  setPhase: (phase) => set({ phase }),
}));
