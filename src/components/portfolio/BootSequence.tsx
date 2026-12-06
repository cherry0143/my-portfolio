"use client";

import { useEffect, useMemo, useState } from "react";
import { useSceneStore } from "@/lib/scene-store";
import { cn } from "@/lib/utils";

const bootLines = [
  { label: "INITIALIZING SYSTEM", target: 18 },
  { label: "LOADING DEVELOPER PROFILE", target: 42 },
  { label: "CONNECTING NEURAL MODULES", target: 66 },
  { label: "RENDERING INTERFACE", target: 88 },
  { label: "SYSTEM READY", target: 100 },
];

export function BootSequence() {
  const sceneReady = useSceneStore((state) => state.sceneReady);
  const webglAvailable = useSceneStore((state) => state.webglAvailable);
  const reducedMotion = useSceneStore((state) => state.reducedMotion);
  const [mounted, setMounted] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);
  const [pageReady, setPageReady] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    setMounted(true);
    setPageReady(document.readyState === "complete");

    const onPageReady = () => setPageReady(true);
    window.addEventListener("load", onPageReady);

    let cancelled = false;
    document.fonts.ready.then(() => {
      if (!cancelled) setFontsReady(true);
    });

    return () => {
      cancelled = true;
      window.removeEventListener("load", onPageReady);
    };
  }, []);

  const progress = useMemo(() => {
    if (!mounted) return 6;
    let value = 12;
    if (pageReady) value += 12;
    if (fontsReady) value += 26;
    if (!webglAvailable || sceneReady) value += 50;
    return Math.min(100, value);
  }, [fontsReady, mounted, pageReady, sceneReady, webglAvailable]);

  useEffect(() => {
    if (dismissed) return;
    if (progress < 100) return;

    const timer = window.setTimeout(
      () => {
        setExiting(true);
        window.setTimeout(() => setDismissed(true), reducedMotion ? 20 : 720);
      },
      reducedMotion ? 50 : 520,
    );

    return () => window.clearTimeout(timer);
  }, [dismissed, progress, reducedMotion]);

  if (dismissed) return null;

  const completedLines = Math.min(bootLines.length, Math.ceil(progress / 20));

  return (
    <div
      className={cn("boot-screen boot-auto-hide", exiting && "pointer-events-none")}
      data-exiting={exiting ? "true" : "false"}
      role="status"
      aria-live="polite"
      aria-label={`Loading portfolio. ${progress} percent.`}
    >
      <div className="w-[min(88vw,560px)] font-mono">
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center border border-cyan/50 text-xs tracking-[0.14em] text-cyan">
              EC
            </span>
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-white/92">Chharan Systems</p>
              <p className="mt-1 text-xs uppercase tracking-[0.14em] text-white/72">
                Portfolio bootloader / v1.0
              </p>
            </div>
          </div>
          <span className="text-xs tabular-nums text-cyan">{progress}%</span>
        </div>

        <div className="space-y-2.5">
          {bootLines.map((line, index) => {
            const active = index < completedLines;
            const current = index === completedLines - 1;
            return (
              <div
                key={line.label}
                className={cn(
                  "flex items-center gap-3 text-xs tracking-[0.1em] transition-colors duration-300 sm:text-sm",
                  active ? "text-white/90" : "text-white/45",
                )}
              >
                <span className={cn("w-3", active ? "text-cyan" : "text-white/45")}>
                  {index < completedLines - 1 ? "✓" : current ? "›" : "·"}
                </span>
                <span>{line.label}</span>
                <span className="h-px flex-1 bg-white/[0.12]" />
                <span className={cn("tabular-nums", current ? "text-cyan" : "text-white/60")}>
                  {String(Math.min(line.target, progress)).padStart(3, "0")}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-7 boot-progress" aria-hidden="true">
          <span style={{ width: `${progress}%` }} />
        </div>

        <div className="mt-4 flex items-center justify-between text-xs uppercase tracking-[0.12em] text-white/72">
          <span>Compiling shaders · probing WebGL</span>
          <button
            type="button"
            onClick={() => {
              setExiting(true);
              window.setTimeout(() => setDismissed(true), 30);
            }}
            className="pointer-events-auto text-white/85 underline decoration-white/45 underline-offset-4 transition hover:text-cyan"
          >
            Skip intro
          </button>
        </div>
      </div>
    </div>
  );
}
