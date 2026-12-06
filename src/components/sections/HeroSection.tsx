import { resume } from "@/content/resume";
import { ArrowDownIcon, ArrowUpRightIcon, DownloadIcon, GithubIcon, LinkedinIcon } from "@/components/ui/Icons";
import { Magnetic } from "@/components/ui/Magnetic";
import { Reveal } from "@/components/ui/Reveal";
import { ScrollLink } from "@/components/portfolio/ScrollLink";
import { Portrait } from "@/components/three/Portrait";

const telemetry = [
  { value: "96.3%", label: "recall / SentinelPay" },
  { value: "0.999", label: "ROC-AUC" },
  { value: "88%", label: "answer accuracy / RAG" },
];

export function HeroSection() {
  return (
    <section
      id="home"
      data-nav-section="home"
      data-stage-marker="0"
      className="story-section hero-section"
      aria-labelledby="hero-title"
    >
      <div className="container-page relative">
        <div className="hero-grid">
          <div className="hero-introduction pointer-events-auto relative z-10">
            <Reveal>
              <p className="editorial-label mb-8" data-reveal-item>
                {resume.headline} · Generative AI
              </p>

              <p className="editorial-eyebrow mb-4" data-reveal-item>
                HELLO, I&apos;M
              </p>

              <h1 id="hero-title" className="hero-title display-heading text-glow" data-reveal-item>
                <span className="block">EMANDI</span>
                <span className="outline-text block">CHHARAN</span>
              </h1>

              <h2 className="hero-headline mt-8" data-reveal-item>
                Engineering Intelligence.
                <br />
                Building Possibilities.
              </h2>

              <p className="hero-copy mt-6" data-reveal-item>
                {resume.role} specializing in Artificial Intelligence and Machine Learning.{" "}
                {resume.summaryShort}
              </p>

              <div className="mt-10 flex flex-wrap items-center gap-4" data-reveal-item>
                <Magnetic>
                  <ScrollLink href="#projects" className="btn btn-primary" aria-label="Explore my projects">
                    Explore My Work
                    <ArrowDownIcon width={14} height={14} />
                  </ScrollLink>
                </Magnetic>
                <Magnetic>
                  <a
                    href={resume.resumePath}
                    download={resume.resumeFileName}
                    className="btn"
                  >
                    Download Resume
                    <DownloadIcon width={14} height={14} />
                  </a>
                </Magnetic>
              </div>

              <div className="mt-10 flex items-center gap-3" data-reveal-item>
                <a
                  href={resume.github}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="icon-link"
                  aria-label={`GitHub — ${resume.githubLabel}`}
                >
                  <GithubIcon />
                </a>
                <a
                  href={resume.linkedin}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="icon-link"
                  aria-label={`LinkedIn — ${resume.linkedinLabel}`}
                >
                  <LinkedinIcon />
                </a>
                <a
                  href={`mailto:${resume.email}`}
                  className="ml-2 font-jakarta text-base text-white/90 transition hover:text-cyan"
                >
                  {resume.email}
                </a>
              </div>

              <div className="terminal-chrome mt-10 hidden max-w-[460px] p-3.5 sm:block" data-reveal-item>
                <div className="mb-2.5 flex items-center justify-between border-b border-white/[0.12] pb-2">
                  <div className="terminal-dots">
                    <span />
                    <span />
                    <span />
                  </div>
                  <span className="font-mono text-xs uppercase tracking-[0.12em] text-white/72">
                    chharan@portfolio:~
                  </span>
                </div>
                <div className="space-y-1.5 font-mono text-xs leading-relaxed text-white/82">
                  {resume.heroTerminal.map((line) => (
                    <p key={line} className="truncate">
                      <span className="mr-2 text-cyan">$</span>
                      {line}
                    </p>
                  ))}
                  <p className="text-cyan">
                    <span className="mr-2">›</span>system ready
                    <span className="ml-1 inline-block h-3 w-1 animate-blink bg-cyan align-middle" />
                  </p>
                </div>
              </div>
            </Reveal>
          </div>

          <div className="hero-identity">
            <Portrait />
            <div className="hero-metrics pointer-events-none hidden text-right xl:block">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-white/75">
                Verified system metrics
              </p>
              <div className="mt-3 space-y-2">
                {telemetry.map((item) => (
                  <div key={item.label} className="flex items-baseline justify-end gap-3">
                    <span className="font-display text-2xl tracking-[-0.04em] text-white">{item.value}</span>
                    <span className="font-mono text-xs uppercase tracking-[0.1em] text-white/75">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-page pointer-events-none absolute inset-x-0 bottom-6 flex items-end justify-between">
        <div className="scroll-cue">
          <span className="scroll-cue-track" />
          <span>From identity to intelligence</span>
        </div>
        <ScrollLink
          href="#about"
          className="pointer-events-auto hidden items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-white/80 transition hover:text-cyan sm:flex"
        >
          Begin teardown
          <ArrowUpRightIcon width={14} height={14} />
        </ScrollLink>
      </div>
    </section>
  );
}
