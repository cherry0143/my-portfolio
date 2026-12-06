import { projects } from "@/content/resume";
import { Reveal, SectionHeading } from "@/components/ui/Reveal";
import { ArrowDownIcon, ArrowUpRightIcon, GithubIcon } from "@/components/ui/Icons";

export function ProjectsSection() {
  return (
    <section
      id="projects"
      data-nav-section="projects"
      data-stage-marker="4"
      className="story-section py-28 sm:py-36 lg:py-44"
      aria-labelledby="projects-heading"
    >
      <div className="container-page">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="pointer-events-auto lg:col-span-8">
            <Reveal>
              <SectionHeading
                id="projects-heading"
                index="03"
                eyebrow="Stored proof of work"
                title={"Ideas Turned Into Reality."}
                description="Two end-to-end projects: a rare-event risk pipeline built around honest evaluation, and a retrieval system built around grounded answers. Every claim below is documented in the resume and linked to source."
              />
            </Reveal>
          </div>

          <div className="pointer-events-auto self-end lg:col-span-4 lg:pl-10">
            <Reveal>
              <div className="border-l border-white/[0.25] pl-4" data-reveal-item>
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-white/75">
                  Archive core / project storage
                </p>
                <p className="mt-3 text-[0.95rem] leading-7 text-white/80">
                  Expand any module for the problem, outcome, and implementation notes. No screenshots are fabricated; visuals are labelled as abstract system diagrams.
                </p>
                <a
                  href="#projects-list"
                  className="mt-4 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.1em] text-cyan transition hover:text-white"
                >
                  Jump to modules <ArrowDownIcon width={13} height={13} />
                </a>
              </div>
            </Reveal>
          </div>
        </div>

        <div id="projects-list" className="pointer-events-auto mt-16 space-y-10 sm:mt-20">
          {projects.map((project, index) => (
            <Reveal key={project.slug} y={48}>
              <div data-reveal-item className="border-y border-white/[0.12] pb-8 pt-4">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-10">
                  <div className="lg:col-span-2">
                    <h3 className="font-display text-[clamp(2rem,3.6vw,3rem)] tracking-[-0.04em] text-white lg:text-3xl sm:text-2xl mb-3">
                      <span className="text-cyan">#{"0" + (index + 1).toString().slice(-1)}</span> {project.title}
                    </h3>
                    <p className="text-white/88 text-lg lg:text-base leading-relaxed mb-6">
                      {project.subtitle}
                    </p>
                    <p className="text-white/80 text-[0.95rem] lg:text-base leading-relaxed mb-8">
                      {project.summary}
                    </p>
                  </div>

                  <div className="lg:col-span-1">
                    <div className="space-y-4">
                      <p className="text-cyan text-xs uppercase tracking-[0.1em] mb-3">Problem</p>
                      <p className="text-white/82 text-sm leading-relaxed line-clamp-3">
        {project.problem}
      </p>

                      <p className="text-cyan text-xs uppercase tracking-[0.1em] mt-4 mb-3">Implementation</p>
                      <p className="text-white/82 text-sm leading-relaxed line-clamp-3">
        {project.outcome}
      </p>

                      <p className="text-cyan text-xs uppercase tracking-[0.1em] mt-4 mb-3">Technologies</p>
                      <div className="flex flex-wrap gap-2">
        {project.stack.map((tech) => (
          <span
            key={tech}
            className="font-jakarta text-xs uppercase tracking-[0.06em] border border-white/[0.16] bg-black/45 px-2.5 py-1.5 text-white/85"
          >
            {tech}
          </span>
        ))}
      </div>

                      {(project.github || project.live) && (
                        <div className="mt-4 flex items-center gap-3 border-t border-white/[0.06] pt-4">
                          {project.github && (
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
                          )}
                          {project.live && (
                            <a
                              href={project.live}
                              target="_blank"
                              rel="noreferrer noopener"
                              className="icon-link"
                              aria-label={`Open ${project.title} live demo`}
                              title={`${project.title} — Live demo`}
                            >
                              <ArrowUpRightIcon width={20} height={20} />
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
