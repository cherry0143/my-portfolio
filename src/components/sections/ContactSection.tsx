import { resume } from "@/content/resume";
import { Reveal, SectionHeading } from "@/components/ui/Reveal";
import { CopyEmailButton, ContactAside, ContactForm } from "@/components/portfolio/ContactForm";
import { GithubIcon, LinkedinIcon } from "@/components/ui/Icons";

export function ContactSection() {
  return (
    <section
      id="contact"
      data-nav-section="contact"
      data-stage-marker="6"
      className="story-section relative pb-20 pt-28 sm:pb-24 sm:pt-36 lg:pt-44"
      aria-labelledby="contact-heading"
    >
      <div className="container-page">
        <div className="pointer-events-auto">
          <Reveal>
            <div className="mb-8 flex items-center justify-between gap-4 border-b border-white/[0.12] pb-4">
              <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_10px_rgba(110,231,183,0.9)]" />
                System reassembled
              </p>
              <p className="font-mono text-xs uppercase tracking-[0.12em] text-white/74">
                Stage 07 / contact
              </p>
            </div>

            <SectionHeading
              id="contact-heading"
              index="05"
              eyebrow="Open channel"
              title={"Let's Build Something Meaningful."}
              titleClassName="contact-heading"
            />
          </Reveal>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="pointer-events-auto lg:col-span-5">
            <Reveal>
              <p className="contact-intro" data-reveal-item>
                I build applied machine learning and Generative AI systems, with careful evaluation
                and deployment treated as part of the work. If you want to discuss a project, the
                research, or an opportunity, send a message.
              </p>

              <div className="mt-8 border-t border-white/[0.14] pt-6" data-reveal-item>
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-white/75">Direct line</p>
                <a
                  href={`mailto:${resume.email}`}
                  className="mt-3 inline-block contact-email"
                >
                  {resume.email}
                </a>
                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <CopyEmailButton />
                  <a
                    href={`tel:${resume.phoneHref}`}
                    className="font-mono text-xs uppercase tracking-[0.1em] text-white/80 transition hover:text-cyan"
                  >
                    {resume.phone}
                  </a>
                </div>
              </div>

              <div className="mt-7 flex items-center gap-2" data-reveal-item>
                <a
                  href={resume.github}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="icon-link"
                  aria-label="GitHub profile"
                >
                  <GithubIcon />
                </a>
                <a
                  href={resume.linkedin}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="icon-link"
                  aria-label="LinkedIn profile"
                >
                  <LinkedinIcon />
                </a>
                <span className="ml-2 font-mono text-xs uppercase leading-5 tracking-[0.08em] text-white/75">
                  Direct contact
                  <br />
                  Resume available
                </span>
              </div>

              <div className="mt-8" data-reveal-item>
                <ContactAside />
              </div>
            </Reveal>
          </div>

          <div className="pointer-events-auto lg:col-span-7">
            <Reveal>
              <div data-reveal-item>
                <ContactForm />
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}