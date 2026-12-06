import { skillCategories, skills } from "@/content/resume";
import { Reveal, SectionHeading } from "@/components/ui/Reveal";
import { SkillsExplorer } from "@/components/portfolio/SkillsExplorer";
import { CoreIcon, SparkIcon } from "@/components/ui/Icons";

export function SkillsSection() {
  return (
    <section
      id="skills"
      data-nav-section="skills"
      data-stage-marker="2"
      className="story-section relative py-28 sm:py-36 lg:py-40"
      aria-labelledby="skills-heading"
    >
      <span data-stage-marker="3" className="absolute left-0 top-[58%] h-px w-px" aria-hidden="true" />
      <div className="container-page">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="pointer-events-auto lg:col-span-7">
            <Reveal>
              <SectionHeading
                id="skills-heading"
                index="02"
                eyebrow="Capability map"
                title={"The Tools Behind\nMy Ideas."}
                description="Not a checklist of percentages. A living map of the languages, models, libraries, and tools used to move from raw data to a deployed result."
              />
            </Reveal>
          </div>

          <div className="pointer-events-auto self-end lg:col-span-5 lg:pl-12">
            <Reveal>
              <div className="border-l border-cyan/45 pl-4" data-reveal-item>
                <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-cyan">
                  <CoreIcon width={14} height={14} />
                  Core / logic layer
                </p>
                <p className="mt-3 text-[0.95rem] leading-7 text-white/80">
                  Programming is the control surface. It turns an open-ended problem into small,
                  testable operations and a result someone else can reproduce.
                </p>
              </div>
            </Reveal>
          </div>
        </div>

        <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="pointer-events-auto lg:col-span-6 xl:col-span-6">
            <Reveal>
              <SkillsExplorer />
              <p className="mt-4 font-mono text-xs uppercase leading-5 tracking-[0.1em] text-white/72">
                Hover list items to illuminate their connections in the 3D field.
                <br />
                Interactive nodes appear as the core opens.
              </p>
            </Reveal>
          </div>

          <div className="pointer-events-none lg:col-span-6 xl:col-span-6">
            <div className="lg:sticky lg:top-28">
              <div className="pointer-events-auto border border-white/[0.16] bg-black/40 p-5">
                <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-violet-300">
                  <SparkIcon width={14} height={14} />
                  Chamber / intelligence layer
                </p>
                <p className="mt-3 text-[0.95rem] leading-7 text-white/80">
                  The same working memory now becomes an applied intelligence system: classification,
                  anomaly detection, clustering, retrieval, and language models. Hover or focus a skill
                  above to trace its connections through the field.
                </p>
                <div className="mt-5 grid grid-cols-2 gap-1.5">
                  {skillCategories.map((category) => (
                    <div
                      key={category.id}
                      className="flex items-center justify-between border border-white/[0.16] px-3 py-3"
                    >
                      <span className="font-jakarta text-base uppercase tracking-[0.06em] text-white/85">
                        {category.label}
                      </span>
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ background: category.color, boxShadow: `0 0 10px ${category.color}` }}
                      />
                    </div>
                  ))}
                </div>

                <div
                  className="relative mt-[36vh] min-h-[56vh] border-t border-white/[0.14] pt-7 lg:mt-[48vh]"
                >
                  <p className="eyebrow">Neural field</p>
                  <h3 className="mt-5 max-w-md font-display text-[clamp(2rem,3.4vw,3.4rem)] leading-[1.02] tracking-[-0.045em] text-white">
                    Knowledge becomes useful when it connects.
                  </h3>
                  <p className="mt-5 max-w-md text-[0.95rem] leading-7 text-white/80">
                    Data cleaning flows into modeling. Modeling flows into evaluation. Evaluation becomes
                    a deployment decision. The map is the story.
                  </p>
                  <div className="mt-7 flex flex-wrap gap-2">
                    {skills.slice(0, 16).map((skill) => (
                      <span
                        key={skill.id}
                        className="border border-white/[0.18] bg-black/45 px-3 py-2 font-jakarta text-xs uppercase tracking-[0.06em] text-white/82"
                      >
                        {skill.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}