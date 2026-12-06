"use client";

import { BootSequence } from "./BootSequence";
import { CustomCursor } from "./CustomCursor";
import { DeveloperTerminal } from "./DeveloperTerminal";
import { ScrollProgress } from "./Navigation";
import { SmoothScrollProvider } from "./SmoothScrollProvider";
import { SceneCanvasLazy } from "@/components/three/SceneCanvasLazy";
import { HeroSection } from "@/components/sections/HeroSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { SkillsSection } from "@/components/sections/SkillsSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { EducationSection } from "@/components/sections/EducationSection";
import { ContactSection } from "@/components/sections/ContactSection";

export function PortfolioShell() {
  return (
    <SmoothScrollProvider>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <SceneCanvasLazy />
      <div className="pointer-events-none fixed inset-0 z-[2] bg-[linear-gradient(90deg,rgba(5,5,5,0.54)_0%,transparent_36%,transparent_68%,rgba(5,5,5,0.3)_100%)]" />
      <ScrollProgress />

      <main id="main-content" className="pointer-events-none relative z-10">
        <HeroSection />
        <AboutSection />
        <SkillsSection />
        <ProjectsSection />
        <EducationSection />
        <ContactSection />
      </main>

      <DeveloperTerminal />
      <CustomCursor />
      <BootSequence />
    </SmoothScrollProvider>
  );
}
