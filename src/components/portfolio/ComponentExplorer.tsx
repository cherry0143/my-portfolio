"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useState } from "react";
import { componentInfo, type ComponentKey } from "@/content/resume";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { useSceneStore } from "@/lib/scene-store";
import { cn } from "@/lib/utils";
import { ArrowUpRightIcon } from "@/components/ui/Icons";

type PinPlacement =
  | "bottom-start"
  | "bottom-center"
  | "bottom-end"
  | "top-start"
  | "top-center"
  | "top-end";

type PinConfig = {
  key: ComponentKey;
  label: string;
  className: string;
  placement: PinPlacement;
};

const pins: PinConfig[] = [
  { key: "cpu", label: "Logic", className: "left-[15%] top-[15%]", placement: "bottom-start" },
  { key: "neural", label: "Neural", className: "left-[50%] top-[10%]", placement: "bottom-center" },
  { key: "ram", label: "Rings", className: "left-[78%] top-[28%]", placement: "bottom-end" },
  { key: "gpu", label: "Chamber", className: "left-[60%] top-[45%]", placement: "top-center" },
  { key: "motherboard", label: "Shell", className: "left-[29%] top-[55%]", placement: "top-start" },
  { key: "ssd", label: "Fragments", className: "left-[68%] top-[66%]", placement: "top-end" },
  { key: "circuits", label: "Links", className: "left-[20%] top-[77%]", placement: "top-start" },
];

const placementClasses: Record<PinPlacement, string> = {
  "bottom-start": "top-full left-0 pt-3",
  "bottom-center": "top-full left-1/2 -translate-x-1/2 pt-3",
  "bottom-end": "top-full right-0 pt-3",
  "top-start": "bottom-full left-0 pb-3",
  "top-center": "bottom-full left-1/2 -translate-x-1/2 pb-3",
  "top-end": "bottom-full right-0 pb-3",
};

const placementOrigins: Record<PinPlacement, string> = {
  "bottom-start": "top left",
  "bottom-center": "top center",
  "bottom-end": "top right",
  "top-start": "bottom left",
  "top-center": "bottom center",
  "top-end": "bottom right",
};

const SLOW_EASE = [0.16, 1, 0.3, 1] as const;

export function ComponentExplorer() {
  const selectedComponent = useSceneStore((state) => state.selectedComponent);
  const setSelectedComponent = useSceneStore((state) => state.setSelectedComponent);
  const setHoveredComponent = useSceneStore((state) => state.setHoveredComponent);
  const reducedMotion = usePrefersReducedMotion();

  const [activePin, setActivePin] = useState<ComponentKey | null>(null);
  const [dismissedPin, setDismissedPin] = useState<ComponentKey | null>(null);
  const baseId = useId();

  const elaboratedPin = activePin && activePin !== dismissedPin ? activePin : null;
  const info = selectedComponent ? componentInfo[selectedComponent] : null;

  useEffect(() => {
    if (!elaboratedPin) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDismissedPin(elaboratedPin);
        setHoveredComponent(null);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [elaboratedPin, setHoveredComponent]);

  const openPin = (key: ComponentKey) => {
    setDismissedPin(null);
    setActivePin(key);
    setHoveredComponent(key);
  };

  const closePin = (key: ComponentKey) => {
    setActivePin((current) => (current === key ? null : current));
    setDismissedPin((current) => (current === key ? null : current));
    setHoveredComponent(null);
  };

  return (
    <div className="relative h-full min-h-[580px] w-full">
      <div className="pointer-events-none absolute inset-0 hidden lg:block">
        <div className="hologram-ring left-[6%] top-[6%] h-[420px] w-[420px] opacity-70" />
        <div className="hologram-ring left-[24%] top-[20%] h-[250px] w-[250px] opacity-40" />
        <div className="scanning-line top-[13%] opacity-35" />
      </div>

      <div className="pointer-events-none relative z-10 hidden h-full min-h-[580px] lg:block">
        {pins.map((pin) => {
          const pinInfo = componentInfo[pin.key];
          const isElaborated = elaboratedPin === pin.key;
          const isSelected = selectedComponent === pin.key;
          const opensAbove = pin.placement.startsWith("top");
          const cardId = `${baseId}-elaboration-${pin.key}`;

          return (
            <div
              key={pin.key}
              className={cn(
                "pointer-events-auto absolute",
                pin.className,
                isElaborated ? "z-30" : "z-10",
              )}
              onMouseEnter={() => openPin(pin.key)}
              onMouseLeave={() => closePin(pin.key)}
              onFocus={() => openPin(pin.key)}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                  closePin(pin.key);
                }
              }}
            >
              <button
                type="button"
                className="component-pin"
                data-active={isSelected}
                data-elaborated={isElaborated}
                onClick={() => setSelectedComponent(isSelected ? null : pin.key)}
                aria-label={`Inspect ${pinInfo.title}`}
                aria-pressed={isSelected}
                aria-describedby={isElaborated ? cardId : undefined}
              >
                {pin.label}
              </button>

              <AnimatePresence>
                {isElaborated ? (
                  <div
                    className={cn(
                      "pointer-events-auto absolute z-40 w-[316px]",
                      placementClasses[pin.placement],
                    )}
                  >
                    <motion.div
                      id={cardId}
                      role="tooltip"
                      style={{ transformOrigin: placementOrigins[pin.placement] }}
                      initial={
                        reducedMotion
                          ? { opacity: 0 }
                          : {
                              opacity: 0,
                              y: opensAbove ? 12 : -12,
                              scale: 0.92,
                              clipPath: opensAbove
                                ? "inset(100% 0% 0% 0%)"
                                : "inset(0% 0% 100% 0%)",
                              filter: "blur(6px)",
                            }
                      }
                      animate={
                        reducedMotion
                          ? { opacity: 1 }
                          : {
                              opacity: 1,
                              y: 0,
                              scale: 1,
                              clipPath: "inset(0% 0% 0% 0%)",
                              filter: "blur(0px)",
                            }
                      }
                      exit={
                        reducedMotion
                          ? { opacity: 0 }
                          : {
                              opacity: 0,
                              y: opensAbove ? 8 : -8,
                              scale: 0.95,
                              clipPath: opensAbove
                                ? "inset(100% 0% 0% 0%)"
                                : "inset(0% 0% 100% 0%)",
                              filter: "blur(4px)",
                              transition: { duration: 0.42, ease: SLOW_EASE },
                            }
                      }
                      transition={
                        reducedMotion
                          ? { duration: 0.01 }
                          : { duration: 0.85, ease: SLOW_EASE }
                      }
                      className="relative overflow-hidden border border-cyan/35 bg-[#070809]/95 p-4 shadow-[0_24px_80px_rgba(0,0,0,0.72),0_0_36px_rgba(0,229,255,0.12)] backdrop-blur-md"
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute left-0 top-0 h-2.5 w-2.5 border-l border-t border-cyan/80"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-0 right-0 h-2.5 w-2.5 border-b border-r border-cyan/80"
                      />

                      <motion.span
                        aria-hidden="true"
                        initial={reducedMotion ? false : { scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={
                          reducedMotion
                            ? { duration: 0.01 }
                            : { duration: 0.9, delay: 0.08, ease: SLOW_EASE }
                        }
                        style={{ transformOrigin: "left" }}
                        className="mb-3 block h-px w-full bg-gradient-to-r from-cyan/75 via-cyan/25 to-transparent"
                      />

                      <motion.div
                        initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={
                          reducedMotion
                            ? { duration: 0.01 }
                            : { duration: 0.65, delay: 0.14, ease: SLOW_EASE }
                        }
                        className="flex items-start justify-between gap-3"
                      >
                        <div>
                          <p className="font-mono text-xs uppercase tracking-[0.12em] text-cyan">
                            {pin.label} · {pinInfo.designation}
                          </p>
                          <h3 className="mt-1 font-display text-xl tracking-[-0.03em] text-white">
                            {pinInfo.title}
                          </h3>
                        </div>
                        <ArrowUpRightIcon width={14} height={14} className="mt-0.5 shrink-0 text-cyan" />
                      </motion.div>

                      <motion.p
                        initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={
                          reducedMotion
                            ? { duration: 0.01 }
                            : { duration: 0.72, delay: 0.24, ease: SLOW_EASE }
                        }
                        className="mt-3 text-[0.9rem] leading-6 text-white/88"
                      >
                        {pinInfo.description}
                      </motion.p>

                      <motion.div
                        initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={
                          reducedMotion
                            ? { duration: 0.01 }
                            : { duration: 0.72, delay: 0.34, ease: SLOW_EASE }
                        }
                      >
                        <div className="mt-3.5 flex flex-wrap gap-1.5">
                          {pinInfo.skills.map((skill) => (
                            <span
                              key={skill}
                              className="border border-white/20 bg-white/[0.04] px-2.5 py-1 font-mono text-[0.72rem] uppercase tracking-[0.06em] text-white/86"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>

                        {pinInfo.metric ? (
                          <p className="mt-3 border-t border-white/[0.12] pt-2.5 font-mono text-xs tracking-[0.06em] text-cyan">
                            {pinInfo.metric}
                          </p>
                        ) : null}
                      </motion.div>
                    </motion.div>
                  </div>
                ) : null}
              </AnimatePresence>
            </div>
          );
        })}

        <div className="pointer-events-auto absolute bottom-0 right-0 w-[min(100%,370px)] border border-white/[0.18] bg-[#070809]/95 p-4 shadow-[0_24px_90px_rgba(0,0,0,0.5)]">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-cyan">
              Core inspector
            </span>
            {info ? (
              <button
                type="button"
                onClick={() => setSelectedComponent(null)}
                className="font-mono text-xs uppercase tracking-[0.1em] text-white/75 transition hover:text-cyan"
              >
                Close
              </button>
            ) : null}
          </div>
          <AnimatePresence mode="wait">
            {info ? (
              <motion.div
                key={selectedComponent}
                aria-live="polite"
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={reducedMotion ? { duration: 0.01 } : { duration: 0.55, ease: SLOW_EASE }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-display text-2xl tracking-[-0.04em] text-white">{info.title}</h3>
                    <p className="mt-1 font-mono text-xs uppercase tracking-[0.1em] text-white/74">
                      {info.designation}
                    </p>
                  </div>
                  <ArrowUpRightIcon width={15} height={15} className="mt-1 text-cyan" />
                </div>
                <p className="mt-4 text-[0.9rem] leading-6 text-white/84">{info.description}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {info.skills.map((skill) => (
                    <span
                      key={skill}
                      className="border border-white/20 px-2.5 py-1 font-mono text-[0.72rem] uppercase tracking-[0.06em] text-white/82"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
                {info.metric ? (
                  <p className="mt-4 border-t border-white/[0.12] pt-3 font-mono text-xs text-cyan">
                    {info.metric}
                  </p>
                ) : null}
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={reducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={reducedMotion ? { duration: 0.01 } : { duration: 0.4, ease: SLOW_EASE }}
              >
                <p className="text-[0.9rem] leading-6 text-white/80">
                  Hover any hotspot node to elaborate in place, or click a segment to pin it here.
                </p>
                <div className="mt-4 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.1em] text-white/75">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan shadow-[0_0_10px_#00E5FF]" />
                  Live 3D objects are interactive
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="pointer-events-auto mt-8 grid grid-cols-2 gap-2 lg:hidden">
        {(Object.keys(componentInfo) as ComponentKey[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setSelectedComponent(selectedComponent === key ? null : key)}
            className={cn(
              "border px-3 py-2.5 text-left font-mono text-xs uppercase tracking-[0.08em] transition",
              selectedComponent === key
                ? "border-cyan/60 bg-cyan/[0.1] text-cyan"
                : "border-white/20 text-white/82",
            )}
          >
            {componentInfo[key].title}
          </button>
        ))}
        <AnimatePresence mode="wait">
          {info ? (
            <motion.div
              key={selectedComponent}
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={reducedMotion ? { duration: 0.01 } : { duration: 0.65, ease: SLOW_EASE }}
              className="col-span-2 mt-2 border border-white/20 bg-black/50 p-4"
              aria-live="polite"
            >
              <h3 className="font-display text-xl text-white">{info.title}</h3>
              <p className="mt-1 font-mono text-xs uppercase tracking-[0.1em] text-cyan">
                {info.designation}
              </p>
              <p className="mt-3 text-sm leading-6 text-white/84">{info.description}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {info.skills.map((skill) => (
                  <span
                    key={skill}
                    className="border border-white/20 px-2.5 py-1 font-mono text-xs text-white/82"
                  >
                    {skill}
                  </span>
                ))}
              </div>
              {info.metric ? (
                <p className="mt-3 border-t border-white/[0.12] pt-2.5 font-mono text-xs text-cyan">
                  {info.metric}
                </p>
              ) : null}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
