"use client";

import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { useSceneStore } from "@/lib/scene-store";
import { clamp } from "@/lib/utils";

type ScrollContextValue = {
  scrollTo: (target: string | number, options?: { offset?: number; immediate?: boolean }) => void;
  stop: () => void;
  start: () => void;
};

const ScrollContext = createContext<ScrollContextValue>({
  scrollTo: () => undefined,
  stop: () => undefined,
  start: () => undefined,
});

export function useSmoothScroll() {
  return useContext(ScrollContext);
}

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const reducedMotion = usePrefersReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);
  const rafRef = useRef<number>(0);
  const reducedRef = useRef(reducedMotion);

  useEffect(() => {
    reducedRef.current = reducedMotion;
    useSceneStore.getState().setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const lenis = reducedMotion
      ? null
      : new Lenis({
          duration: 1.12,
          easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
          wheelMultiplier: 0.92,
          touchMultiplier: 1.35,
          lerp: 0.085,
        });

    lenisRef.current = lenis;

    if (lenis) {
      const updateScrollTrigger = () => ScrollTrigger.update();
      lenis.on("scroll", updateScrollTrigger);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      return () => {
        gsap.ticker.remove(tick);
        lenis.off("scroll", updateScrollTrigger);
        lenis.destroy();
        lenisRef.current = null;
      };
    }

    return undefined;
  }, [reducedMotion]);

  useEffect(() => {
    const store = useSceneStore.getState();

    const update = () => {
      rafRef.current = 0;
      const scrollY = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pageProgress = clamp(scrollY / maxScroll);

      const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-nav-section]"));
      const focusLine = scrollY + window.innerHeight * 0.43;
      let activeSection = sections[0]?.dataset.navSection ?? "home";

      for (const section of sections) {
        const top = section.getBoundingClientRect().top + scrollY;
        if (focusLine >= top) activeSection = section.dataset.navSection ?? activeSection;
      }

      if (scrollY + window.innerHeight >= document.documentElement.scrollHeight - 8) {
        activeSection = sections.at(-1)?.dataset.navSection ?? activeSection;
      }

      if (useSceneStore.getState().activeSection !== activeSection) {
        store.setActiveSection(activeSection);
      }

      const markers = Array.from(document.querySelectorAll<HTMLElement>("[data-stage-marker]"))
        .map((marker) => ({
          element: marker,
          top: marker.getBoundingClientRect().top + scrollY,
          stage: Number(marker.dataset.stageMarker ?? 0),
        }))
        .sort((a, b) => a.top - b.top);

      let timeline = 0;

      if (markers.length > 0) {
        let currentIndex = 0;
        for (let i = 0; i < markers.length; i += 1) {
          if (focusLine >= markers[i].top) currentIndex = i;
        }
        const nextIndex = Math.min(currentIndex + 1, markers.length - 1);
        const current = markers[currentIndex];
        const next = markers[nextIndex];
        const span = Math.max(1, next.top - current.top);
        const local = nextIndex === currentIndex ? 0 : clamp((focusLine - current.top) / span);
        const currentStage = current.stage;
        const nextStage = next.stage;
        timeline = currentStage + (nextStage - currentStage) * local;
      }

      store.setTimeline(timeline, pageProgress);
    };

    const schedule = () => {
      if (rafRef.current) return;
      rafRef.current = requestAnimationFrame(update);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const x = (event.clientX / window.innerWidth) * 2 - 1;
      const y = -((event.clientY / window.innerHeight) * 2 - 1);
      store.setPointer({ x, y });
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    const resizeObserver = new ResizeObserver(schedule);
    resizeObserver.observe(document.body);

    schedule();
    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
      schedule();
    }, 240);

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("pointermove", onPointerMove);
      resizeObserver.disconnect();
      window.clearTimeout(refreshTimer);
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    };
  }, []);

  const scrollTo = useCallback<ScrollContextValue["scrollTo"]>((target, options) => {
    const offset = options?.offset ?? -72;
    if (typeof target === "string") {
      const element = document.querySelector<HTMLElement>(target);
      if (!element) return;

      if (lenisRef.current) {
        lenisRef.current.scrollTo(element, {
          offset,
          duration: options?.immediate ? 0 : 1.2,
        });
      } else {
        const top = element.getBoundingClientRect().top + window.scrollY + offset;
        window.scrollTo({ top, behavior: reducedRef.current ? "auto" : "smooth" });
      }
      return;
    }

    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, {
        offset,
        duration: options?.immediate ? 0 : 1.2,
      });
    } else {
      window.scrollTo({ top: target + offset, behavior: reducedRef.current ? "auto" : "smooth" });
    }
  }, []);

  const stop = useCallback(() => {
    lenisRef.current?.stop();
    document.documentElement.style.overflow = "hidden";
  }, []);

  const start = useCallback(() => {
    lenisRef.current?.start();
    document.documentElement.style.overflow = "";
  }, []);

  const value = useMemo(
    () => ({
      scrollTo,
      stop,
      start,
    }),
    [scrollTo, start, stop],
  );

  return <ScrollContext.Provider value={value}>{children}</ScrollContext.Provider>;
}
