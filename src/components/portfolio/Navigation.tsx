"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { navSections, resume as resumeData } from "@/content/resume";
import { useSceneStore } from "@/lib/scene-store";
import { cn } from "@/lib/utils";
import { CloseIcon, DownloadIcon, MenuIcon, TerminalIcon } from "@/components/ui/Icons";
import { Magnetic } from "@/components/ui/Magnetic";
import { ScrollLink } from "./ScrollLink";
import { useSmoothScroll } from "./SmoothScrollProvider";

export function ScrollProgress() {
  const pageProgress = useSceneStore((state) => state.pageProgress);
  return (
    <div className="scroll-progress" aria-hidden="true">
      <span style={{ transform: `scaleX(${Math.max(0.002, pageProgress)})` }} />
    </div>
  );
}

export function Navigation() {
  const activeSection = useSceneStore((state) => state.activeSection);
  const setTerminalOpen = useSceneStore((state) => state.setTerminalOpen);
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { stop, start } = useSmoothScroll();

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const trigger = triggerRef.current;
    stop();
    const focusTimer = window.setTimeout(() => {
      panelRef.current?.querySelector<HTMLElement>("a[href], button")?.focus();
    }, 80);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;

      const focusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.tabIndex >= 0);
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
      start();
      const target =
        previous && previous !== document.body && previous.isConnected ? previous : trigger;
      target?.focus();
    };
  }, [open, start, stop]);

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 sm:px-5 sm:pt-4">
        <nav
          aria-label="Primary navigation"
          className="floating-nav pointer-events-auto flex h-[54px] w-full max-w-[1180px] items-center justify-between px-3 sm:px-4"
        >
          <ScrollLink
            href="#home"
            className="group flex items-center gap-2.5"
            aria-label="Emandi Chharan — back to home"
          >
            <span className="flex h-7 w-7 items-center justify-center border border-cyan/50 font-mono text-xs tracking-[0.08em] text-cyan transition group-hover:border-cyan">
              EC
            </span>
            <span className="hidden font-mono text-xs uppercase tracking-[0.14em] text-white/85 sm:block">
              Emandi Chharan
            </span>
          </ScrollLink>

          <div className="hidden items-center gap-0.5 lg:flex">
            {navSections.map((section) => (
              <ScrollLink
                key={section.id}
                href={`#${section.id}`}
                className="nav-link"
                data-active={activeSection === section.id}
                aria-current={activeSection === section.id ? "page" : undefined}
              >
                {section.label}
              </ScrollLink>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setTerminalOpen(true)}
              className="hidden h-9 items-center gap-2 border border-white/25 px-3 font-mono text-xs uppercase tracking-[0.1em] text-white/85 transition hover:border-cyan/60 hover:text-cyan sm:flex"
              aria-label="Open developer terminal"
            >
              <TerminalIcon width={14} height={14} />
              <span className="hidden xl:inline">Terminal</span>
              <kbd className="hidden border border-white/25 px-1.5 py-0.5 text-[0.6875rem] text-white/72 xl:inline">
                ^`
              </kbd>
            </button>

            <Magnetic strength={0.12}>
              <a
                href={resumeData.resumePath}
                download={resumeData.resumeFileName}
                className="btn hidden h-9 min-h-0 border-cyan/50 bg-cyan/[0.1] px-3.5 text-xs text-cyan hover:bg-cyan hover:text-black sm:flex"
              >
                Resume
                <DownloadIcon width={13} height={13} />
              </a>
            </Magnetic>

            <button
              ref={triggerRef}
              type="button"
              onClick={() => setOpen((value) => !value)}
              className="flex h-9 w-9 items-center justify-center border border-white/10 text-white/60 transition hover:border-cyan/40 hover:text-cyan lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-navigation"
              aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            >
              {open ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open ? (
          <motion.div
            ref={panelRef}
            id="mobile-navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="fixed inset-0 z-40 flex flex-col justify-center bg-obsidian/96 px-6 pt-20 lg:hidden"
          >
            <div className="pointer-events-none absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:64px_64px]" />
            <nav aria-label="Mobile navigation" className="relative flex flex-col">
              {navSections.map((section, index) => (
                <ScrollLink
                  key={section.id}
                  href={`#${section.id}`}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center justify-between border-b border-white/[0.07] py-4 font-display text-3xl tracking-[-0.04em] transition",
                    activeSection === section.id ? "text-cyan" : "text-white/72",
                  )}
                >
                  <span>{section.label}</span>
                  <span className="font-mono text-xs tracking-[0.15em] text-white/70">
                    0{index + 1}
                  </span>
                </ScrollLink>
              ))}
            </nav>
            <div className="relative mt-8 flex flex-wrap items-center gap-3">
              <a
                href={resumeData.resumePath}
                download={resumeData.resumeFileName}
                className="btn btn-primary flex-1"
                onClick={() => setOpen(false)}
              >
                Download resume
                <DownloadIcon width={14} height={14} />
              </a>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setTerminalOpen(true);
                }}
                className="btn flex-1"
              >
                Terminal
                <TerminalIcon width={14} height={14} />
              </button>
            </div>
            <p className="relative mt-8 font-mono text-xs uppercase tracking-[0.16em] text-white/72">
              Portfolio OS / navigation
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
