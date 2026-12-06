"use client";

import { useEffect, useLayoutEffect, useState } from "react";

export function useIsomorphicLayoutEffect(effect: () => void | (() => void), deps: unknown[] = []) {
  const useEffectHook = typeof window === "undefined" ? useEffect : useLayoutEffect;
  useEffectHook(effect, deps);
}

export function useMediaQuery(query: string, defaultValue = false) {
  const [matches, setMatches] = useState(defaultValue);

  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);

  return matches;
}

export function usePrefersReducedMotion() {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

export function useFinePointer() {
  return useMediaQuery("(hover: hover) and (pointer: fine)");
}
