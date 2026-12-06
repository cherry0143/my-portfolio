import { resume } from "@/content/resume";
import { Reveal, SectionHeading } from "@/components/ui/Reveal";
import { ComponentExplorer } from "@/components/portfolio/ComponentExplorer";

export function AboutSection() {
  return (
    <section
      id="about"
      data-nav-section="about"
      data-stage-marker="1"
      className="story-section py-28 sm:py-36 lg:py-44"
      aria-labelledby="about-heading"
    >
      <div className="container-page">
        <div className="grid gap-14 lg:min-h-[125vh] lg:grid-cols-12 lg:items-start lg:gap-8">
          <div className="pointer-events-auto lg:sticky lg:top-28 lg:col-span-6 xl:col-span-5">
            <Reveal>
              <SectionHeading
                id="about-heading"
                index="01"
                eyebrow="Identity"
                title={"Curiosity Meets\nEngineering."}
                description="A computer science student working across applied machine learning and Generative AI — with a bias toward evaluation, reproducibility, and systems that leave the notebook."
              />

              <div className="mt-10 editorial-bio" data-reveal-item>
                <p className="editorial-bio-intro text-base leading-relaxed text-white/95">
                  My name is {resume.name}, and I build applied machine learning and Generative AI systems.
                </p>
                <p className="editorial-bio-sub mt-3 text-[0.95rem] leading-relaxed text-white/80">
                  Skilled in Python, scikit-learn, PyTorch, rigorous model evaluation, leakage-safe imbalanced-data handling, and semantic search.
                </p>
              </div>
            </Reveal>
          </div>

          <div className="lg:sticky lg:top-24 lg:col-span-6 xl:col-span-7">
            <div className="mb-4 flex items-center justify-between gap-4 font-mono text-xs uppercase tracking-[0.14em] text-white/75">
              <span>Energy core / interactive anatomy</span>
              <span className="hidden sm:block">Stage 02 / disassembly</span>
            </div>
            <ComponentExplorer />
          </div>
        </div>

        <div className="mt-10 grid lg:grid-cols-12 lg:gap-8">
          <Reveal className="pointer-events-auto lg:col-span-6 lg:col-start-7 xl:col-span-7 xl:col-start-6">
            <dl
              className="identity-readout grid grid-cols-2 gap-x-6 gap-y-4 border-t border-white/[0.07] pt-6"
              data-reveal-item
            >
              <div>
                <dt className="text-cyan">Discipline</dt>
                <dd>Computer Science & Engineering</dd>
              </div>
              <div>
                <dt className="text-cyan">Current CGPA</dt>
                <dd>8.2 / 10</dd>
              </div>
              <div>
                <dt className="text-cyan">Institution</dt>
                <dd>MVGR College of Engineering</dd>
              </div>
              <div>
                <dt className="text-cyan">Focus</dt>
                <dd className="text-emerald-300">Applied ML / Generative AI</dd>
              </div>
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}