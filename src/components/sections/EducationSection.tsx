import { timeline, type TimelineItem } from "@/content/resume";
import { Reveal, SectionHeading } from "@/components/ui/Reveal";
import { CoreIcon, SparkIcon } from "@/components/ui/Icons";

const typeLabel: Record<TimelineItem["type"], string> = {
  education: "Education",
  certification: "Certification",
};

export function EducationSection() {
  const items = [...timeline].sort((a, b) => a.sortDate.localeCompare(b.sortDate));

  return (
    <section
      id="education"
      data-nav-section="education"
      data-stage-marker="5"
      className="story-section py-28 sm:py-36 lg:py-44"
      aria-labelledby="education-heading"
    >
      <div className="container-page">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="pointer-events-auto lg:col-span-7">
            <Reveal>
              <SectionHeading
                id="education-heading"
                index="04"
                eyebrow="Journey / signal path"
                title={"Learning. Building. Evolving."}
                description="Education and certifications, in sequence. Each milestone is a node in the path from mathematics and computing fundamentals to applied AI, quantum fundamentals, and interface design."
              />
            </Reveal>
          </div>

          <div className="pointer-events-auto self-end lg:col-span-5 lg:pl-14">
            <Reveal>
              <div className="grid grid-cols-2 gap-1.5" data-reveal-item>
                <div className="border border-white/[0.16] bg-black/40 p-4">
                  <p className="font-display text-4xl tracking-[-0.05em] text-white">8.2</p>
                  <p className="mt-2 font-mono text-xs uppercase tracking-[0.1em] text-white/75">
                    CGPA / B.Tech CSE
                  </p>
                </div>
                <div className="border border-white/[0.16] bg-black/40 p-4">
                  <p className="font-display text-4xl tracking-[-0.05em] text-white">05</p>
                  <p className="mt-2 font-mono text-xs uppercase tracking-[0.1em] text-white/75">
                    Certifications listed
                  </p>
                </div>
                <div className="col-span-2 border border-white/[0.16] bg-black/40 p-4">
                  <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.1em] text-cyan">
                    <SparkIcon width={14} height={14} />
                    Continuous learning loop
                  </p>
                  <p className="mt-2 text-sm leading-6 text-white/82">
                    Applied ML, Generative AI, cloud AI fundamentals, programming, quantum fundamentals,
                    and UI design.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        <div className="mt-16 grid gap-12 lg:grid-cols-12">
          <div className="pointer-events-auto lg:col-span-8">
            <div className="circuit-timeline">
              <ol className="m-0 list-none p-0">
                {items.map((item, index) => (
                  <li key={item.id} className="relative pb-7 pl-10 last:pb-0 sm:pl-12">
                    <span className="timeline-node" aria-hidden="true" />
                    <Reveal delay={index * 0.02} y={18}>
                      <div className="timeline-card border border-white/[0.14] bg-[#08090a]/85 p-4 sm:p-5" data-reveal-item>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            {item.type === "education" ? (
                              <CoreIcon width={14} height={14} className="text-cyan" />
                            ) : (
                              <SparkIcon width={14} height={14} className="text-violet-300" />
                            )}
                            <span className="font-mono text-xs uppercase tracking-[0.12em] text-white/75">
                              {typeLabel[item.type]}
                            </span>
                          </div>
                          <span className="font-mono text-xs uppercase tracking-[0.1em] text-cyan">
                            {item.date}
                          </span>
                        </div>
                        <h3 className="mt-3 font-display text-xl tracking-[-0.035em] text-white sm:text-2xl">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 font-mono text-xs uppercase tracking-[0.08em] text-white/78">
                          {item.organisation}
                        </p>
                        <p className="mt-3 text-[0.94rem] leading-6 text-white/84">{item.summary}</p>
                        {item.details?.length ? (
                          <details className="group mt-4 border-t border-white/[0.12] pt-3">
                            <summary className="cursor-pointer list-none font-mono text-xs uppercase tracking-[0.1em] text-cyan transition hover:text-white">
                              <span className="inline-flex items-center gap-2">
                                View learning modules
                                <span className="transition-transform group-open:rotate-90">›</span>
                              </span>
                            </summary>
                            <ul className="mt-3 grid gap-2 font-mono text-xs leading-5 text-white/80 sm:grid-cols-2">
                              {item.details.map((detail) => (
                                <li key={detail} className="border-l border-white/25 pl-2.5">
                                  {detail}
                                </li>
                              ))}
                            </ul>
                          </details>
                        ) : null}
                      </div>
                    </Reveal>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="pointer-events-auto lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <div className="border border-white/[0.16] bg-black/40 p-5">
                <p className="eyebrow">Current node</p>
                <p className="mt-5 font-display text-2xl leading-tight tracking-[-0.04em] text-white">
                  B.Tech Computer Science & Engineering
                </p>
                <p className="mt-3 font-mono text-xs uppercase tracking-[0.08em] text-white/78">
                  MVGR College of Engineering
                </p>
                <dl className="identity-readout mt-6 border-t border-white/[0.12] pt-4">
                  <div className="flex justify-between gap-4">
                    <dt>Period</dt>
                    <dd>2024 — Present</dd>
                  </div>
                  <div className="mt-2 flex justify-between gap-4">
                    <dt>CGPA</dt>
                    <dd>8.2</dd>
                  </div>
                  <div className="mt-2 flex justify-between gap-4">
                    <dt>Focus</dt>
                    <dd>Applied ML / GenAI</dd>
                  </div>
                </dl>
                <p className="mt-6 border-t border-white/[0.12] pt-4 font-mono text-xs uppercase leading-5 tracking-[0.08em] text-white/74">
                  Prior foundation:
                  <br />
                  Intermediate MPC · 88.5% · 2022—2024
                </p>
              </div>
              <p className="mt-4 font-mono text-xs uppercase leading-5 tracking-[0.08em] text-white/70">
                Energy pulses travel between components in the 3D layer as you scroll.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}