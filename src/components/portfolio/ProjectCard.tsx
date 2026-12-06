"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRef, useState, type PointerEvent } from "react";
import type { Project } from "@/content/resume";
import { cn, formatIndex } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { ChevronDownIcon, GithubIcon } from "@/components/ui/Icons";
import { Magnetic } from "@/components/ui/Magnetic";
import { ProjectVisual } from "./ProjectVisual";

type ProjectCardProps = {
  project: Project;
  index: number;
};

export function ProjectCard({ project, index }: ProjectCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const [expanded, setExpanded] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const card = cardRef.current;
    if (!card || event.pointerType !== "mouse" || reducedMotion) return;
    const bounds = card.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    card.style.setProperty("--rx", `${(0.5 - y) * 4.8}deg`);
    card.style.setProperty("--ry", `${(x - 0.5) * 5.6}deg`);
    card.style.setProperty("--mx", `${x * 100}%`);
    card.style.setProperty("--my", `${y * 100}%`);
  };

  const resetTilt = () => {
    const card = cardRef.current;
    if (!card) return;
    card.style.setProperty("--rx", "0deg");
    card.style.setProperty("--ry", "0deg");
  };

  return (
    <article
      ref={cardRef}
      className="project-card panel"
      onPointerMove={onPointerMove}
      onPointerLeave={resetTilt}
      aria-labelledby={`project-${project.slug}-title`}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between border-b border-white/[0.12] px-4 py-2 sm:px-5">
        <span className="font-mono text-xs uppercase tracking-[0.14em] text-white/75">
          Project module / {formatIndex(index + 1)}
        </span>
        <span className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.1em] text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_8px_rgba(110,231,183,0.9)]" />
          End-to-end / documented
        </span>
      </div>
      <div className="project-card__shine" />

      <div className="grid gap-0 lg:grid-cols-12">
        <div className="relative z-10 lg:col-span-7">
          <ProjectVisual visual={project.visual} className="border-b border-white/[0.06] lg:border-b-0 lg:border-r" />
        </div>

        <div className="relative z-10 flex flex-col justify-between p-5 pt-12 sm:p-7 lg:col-span-5 lg:pt-14">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-cyan">
              {project.subtitle}
            </p>
            <h3
              id={`project-${project.slug}-title`}
              className="mt-3 font-display text-[clamp(2rem,3.3vw,3.2rem)] leading-[0.98] tracking-[-0.05em] text-white"
            >
              {project.title}
            </h3>
            <p className="mt-4 text-[0.95rem] leading-6 text-white/82">{project.summary}</p>

            <div className="mt-5 grid grid-cols-3 gap-2 border-y border-white/[0.12] py-3">
              {project.metrics.map((metric) => (
                <div key={metric.label}>
                  <p className="font-display text-lg tracking-[-0.04em] text-white">{metric.value}</p>
                  <p className="mt-1 font-mono text-[0.7rem] uppercase leading-4 tracking-[0.06em] text-white/74">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {project.stack.map((item) => (
                <span
                  key={item}
                  className="border border-white/20 px-2.5 py-1 font-mono text-[0.72rem] uppercase tracking-[0.06em] text-white/82"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <div className="flex flex-wrap items-center gap-2">
              {project.github ? (
                <Magnetic strength={0.14}>
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="icon-link"
                    aria-label={`Open ${project.title} on GitHub`}
                    title={`${project.title} — GitHub repository`}
                  >
                    <GithubIcon width={20} height={20} />
                  </a>
                </Magnetic>
              ) : null}
              <button
                type="button"
                className={cn(
                  "btn border-white/25 text-white/88 hover:text-white",
                  expanded && "border-cyan/55 text-cyan",
                )}
                onClick={() => setExpanded((value) => !value)}
                aria-expanded={expanded}
                aria-controls={`project-${project.slug}-details`}
              >
                {expanded ? "Hide details" : "Inspect build"}
                <ChevronDownIcon
                  width={13}
                  height={13}
                  className={cn("transition-transform duration-300", expanded && "rotate-180")}
                />
              </button>
            </div>

            <AnimatePresence initial={false}>
              {expanded ? (
                <motion.div
                  id={`project-${project.slug}-details`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                  className="project-expand"
                >
                  <div className="mt-5 space-y-4 border-t border-white/[0.12] pt-4">
                    <div>
                      <p className="font-mono text-xs uppercase tracking-[0.12em] text-cyan">
                        Problem
                      </p>
                      <p className="mt-2 text-[0.9rem] leading-6 text-white/82">{project.problem}</p>
                    </div>
                    <div>
                      <p className="font-mono text-xs uppercase tracking-[0.12em] text-cyan">
                        Outcome
                      </p>
                      <p className="mt-2 text-[0.9rem] leading-6 text-white/82">{project.outcome}</p>
                    </div>
                    <div>
                      <p className="font-mono text-xs uppercase tracking-[0.12em] text-cyan">
                        Implementation notes
                      </p>
                      <ul className="mt-3 space-y-2">
                        {project.highlights.map((highlight) => (
                          <li key={highlight}>{highlight}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </article>
  );
}
