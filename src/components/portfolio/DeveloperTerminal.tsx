"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { certifications, education, projects, resume, skills, skillCategories } from "@/content/resume";
import { useSceneStore } from "@/lib/scene-store";
import { cn } from "@/lib/utils";
import { CloseIcon, DownloadIcon, GithubIcon, TerminalIcon } from "@/components/ui/Icons";
import { useSmoothScroll } from "./SmoothScrollProvider";

type Entry = {
  id: number;
  command: string | null;
  content: ReactNode;
};

const commandNames = [
  "help",
  "whoami",
  "skills",
  "projects",
  "education",
  "experience",
  "resume",
  "contact",
  "clear",
  "exit",
];

const lineClass = "text-xs leading-6 sm:text-[13px]";

let entryId = 0;

function output(content: ReactNode, command: string | null = null): Entry {
  entryId += 1;
  return { id: entryId, command, content };
}

function CommandResult({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={cn("space-y-1", lineClass)}>
      <p className="text-cyan">{label}</p>
      <div className="text-white/84">{children}</div>
    </div>
  );
}

function makeOutput(command: string): ReactNode {
  switch (command) {
    case "help":
      return (
        <CommandResult label="available commands">
          <div className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
            {commandNames.map((name) => (
              <p key={name}>
                <span className="inline-block w-24 text-white">{name}</span>
                <span className="text-white/75">
                  {name === "whoami" && "profile identity"}
                  {name === "skills" && "technical stack"}
                  {name === "projects" && "documented builds"}
                  {name === "education" && "education + certifications"}
                  {name === "experience" && "applied experience"}
                  {name === "resume" && "download PDF"}
                  {name === "contact" && "email + profiles"}
                  {name === "clear" && "clear terminal"}
                  {name === "exit" && "close terminal"}
                  {name === "help" && "this menu"}
                </span>
              </p>
            ))}
          </div>
          <p className="pt-2 text-xs text-white/70">
            Tab autocompletes. ↑ / ↓ recalls history. No system commands are executed.
          </p>
        </CommandResult>
      );
    case "whoami":
      return (
        <CommandResult label={`${resume.name} / ${resume.headline}`}>
          <p>{resume.subheadline}</p>
          <p className="text-white/78">{resume.summary}</p>
          <p className="pt-1 text-white/74">
            {education[0].qualification} · {education[0].institution} · {education[0].result}
          </p>
        </CommandResult>
      );
    case "skills":
      return (
        <CommandResult label={`technical stack / ${skills.length} skills`}>
          <div className="space-y-1.5">
            {skillCategories.map((category) => (
              <p key={category.id}>
                <span className="text-white">{category.shortLabel}: </span>
                <span className="text-white/78">
                  {skills
                    .filter((skill) => skill.category === category.id)
                    .map((skill) => skill.name)
                    .join(" · ")}
                </span>
              </p>
            ))}
          </div>
        </CommandResult>
      );
    case "projects":
      return (
        <CommandResult label="documented projects">
          <div className="space-y-3">
            {projects.map((project) => (
              <div key={project.slug}>
                <p className="text-white">{project.title}</p>
                <p className="text-white/78">
                  {project.subtitle} · {project.metrics.map((metric) => `${metric.value} ${metric.label}`).join(" · ")}
                </p>
                {project.github ? (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="icon-link mt-2"
                    aria-label={`Open ${project.title} on GitHub`}
                    title={`${project.title} — GitHub repository`}
                  >
                    <GithubIcon width={18} height={18} />
                  </a>
                ) : <p className="text-white/74">No public link listed</p>}
              </div>
            ))}
          </div>
        </CommandResult>
      );
    case "education":
      return (
        <CommandResult label="education + certifications">
          <div className="space-y-2">
            {education.map((item) => (
              <p key={item.institution}>
                <span className="text-white">{item.qualification}</span> · {item.institution} · {item.period} ·{" "}
                {item.result}
              </p>
            ))}
            <div className="pt-1 text-white/78">
              {certifications.map((certification) => (
                <p key={`${certification.title}-${certification.date}`}>
                  [cert] {certification.title} — {certification.issuer} · {certification.date}
                </p>
              ))}
            </div>
          </div>
        </CommandResult>
      );
    case "experience":
      return (
        <CommandResult label="experience / applied">
          <p className="text-white/88">
            No formal internships or work experience are listed on the current resume.
          </p>
          <p className="text-white/76">
            Applied experience is documented through two end-to-end project builds:
          </p>
          <p className="text-white/82">
            SentinelPay — credit risk and anomaly detection pipeline. Zepto Product RAG Assistant —
            retrieval-augmented question answering service.
          </p>
        </CommandResult>
      );
    case "resume":
      return (
        <CommandResult label="resume / PDF">
          <a
            href={resume.resumePath}
            download={resume.resumeFileName}
            className="inline-flex items-center gap-2 text-cyan underline decoration-cyan/50 underline-offset-4 hover:text-white"
          >
            Download {resume.resumeFileName}
            <DownloadIcon width={12} height={12} />
          </a>
        </CommandResult>
      );
    case "contact":
      return (
        <CommandResult label="contact channels">
          <p>
            email: <a className="text-cyan hover:text-white" href={`mailto:${resume.email}`}>{resume.email}</a>
          </p>
          <p>
            github: <a className="text-cyan hover:text-white" href={resume.github} target="_blank" rel="noreferrer">{resume.githubLabel}</a>
          </p>
          <p>
            linkedin: <a className="text-cyan hover:text-white" href={resume.linkedin} target="_blank" rel="noreferrer">{resume.linkedinLabel}</a>
          </p>
          <p className="text-white/76">phone: {resume.phone}</p>
        </CommandResult>
      );
    default:
      return (
        <p className={cn(lineClass, "text-red-300")}>
          command not found: {command}. Type <span className="text-cyan">help</span> to see available commands.
        </p>
      );
  }
}

export function DeveloperTerminal() {
  const open = useSceneStore((state) => state.terminalOpen);
  const setOpen = useSceneStore((state) => state.setTerminalOpen);
  const [entries, setEntries] = useState<Entry[]>([
    output(
      <div className={lineClass}>
        <p className="text-cyan">Chharan Systems Terminal v1.0</p>
        <p className="text-white/78">
          Portfolio interface. Type <span className="text-white">help</span> to inspect the system.
        </p>
      </div>,
      null,
    ),
  ]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const { stop, start } = useSmoothScroll();

  const close = useCallback(() => setOpen(false), [setOpen]);

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === "`") {
        event.preventDefault();
        setOpen(!useSceneStore.getState().terminalOpen);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setOpen]);

  useEffect(() => {
    if (!open) return;
    const activeElement = document.activeElement as HTMLElement | null;
    previouslyFocused.current =
      activeElement && activeElement !== document.body
        ? activeElement
        : document.querySelector<HTMLElement>('[aria-label="Open developer terminal"]');
    stop();
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])',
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
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
      start();
      const target = previouslyFocused.current;
      if (target?.isConnected) target.focus();
    };
  }, [close, open, start, stop]);

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [entries, open]);

  const runCommand = (raw: string) => {
    const command = raw.trim().toLowerCase();
    if (!command) return;
    if (command === "clear") {
      setEntries([]);
      setValue("");
      return;
    }
    if (command === "exit") {
      close();
      return;
    }

    setEntries((current) => [...current, output(makeOutput(command), raw.trim())]);
    setHistory((current) => [...current, raw.trim()].slice(-50));
    setHistoryIndex(-1);
    setValue("");
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      runCommand(value);
      return;
    }

    if (event.key === "Tab") {
      event.preventDefault();
      const partial = value.trim().toLowerCase();
      if (!partial) return;
      const matches = commandNames.filter((name) => name.startsWith(partial));
      if (matches.length === 1) {
        setValue(matches[0]);
      } else if (matches.length > 1) {
        setEntries((current) => [
          ...current,
          output(
            <p className={cn(lineClass, "text-white/78")}>
              {matches.join("    ")}
            </p>,
            value,
          ),
        ]);
      }
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!history.length) return;
      const nextIndex = historyIndex < 0 ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIndex);
      setValue(history[nextIndex] ?? "");
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (historyIndex < 0) return;
      const nextIndex = historyIndex + 1;
      if (nextIndex >= history.length) {
        setHistoryIndex(-1);
        setValue("");
      } else {
        setHistoryIndex(nextIndex);
        setValue(history[nextIndex] ?? "");
      }
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-3 sm:p-6">
      <button
        type="button"
        className="absolute inset-0 bg-black/72 backdrop-blur-sm"
        onClick={close}
        aria-label="Close developer terminal"
        tabIndex={-1}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="terminal-title"
        aria-describedby="terminal-hint"
        className="terminal-window relative z-10 flex w-full max-w-[780px] flex-col"
        style={{ maxHeight: "min(82vh, 720px)" }}
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="terminal-dots">
              <span />
              <span />
              <span />
            </div>
            <div className="flex items-center gap-2">
              <TerminalIcon width={14} height={14} className="text-cyan" />
              <p id="terminal-title" className="font-mono text-xs uppercase tracking-[0.14em] text-white/88">
                Developer terminal
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden font-mono text-xs uppercase tracking-[0.08em] text-white/70 sm:block">
              Esc to close
            </span>
            <button
              type="button"
              onClick={close}
              className="text-white/78 transition hover:text-cyan"
              aria-label="Close terminal"
            >
              <CloseIcon width={16} height={16} />
            </button>
          </div>
        </div>

        <div
          ref={outputRef}
          className="terminal-output min-h-[280px] flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-5"
          aria-live="polite"
        >
          {entries.map((entry) => (
            <div key={entry.id} className="terminal-line">
              {entry.command ? (
                <p className={cn(lineClass, "text-white/75")}>
                  <span className="text-cyan">chharan@portfolio</span>
                  <span className="text-white/65">:~$</span>{" "}
                  <span className="text-white">{entry.command}</span>
                </p>
              ) : null}
              <div className="mt-1">{entry.content}</div>
            </div>
          ))}
        </div>

        <div className="border-t border-white/[0.12] px-4 py-3 sm:px-5">
          <label htmlFor="terminal-input" className="sr-only">
            Terminal command
          </label>
          <div className="flex items-center gap-2">
            <span className="shrink-0 font-mono text-xs text-cyan">›</span>
            <input
              ref={inputRef}
              id="terminal-input"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              onKeyDown={handleKeyDown}
              className="terminal-input min-w-0 flex-1"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              placeholder="type a command…"
              aria-describedby="terminal-hint"
            />
            <span className="hidden font-mono text-xs uppercase tracking-[0.08em] text-white/70 sm:block">
              Tab / autocomplete
            </span>
          </div>
          <p id="terminal-hint" className="mt-2 font-mono text-xs uppercase tracking-[0.08em] text-white/68">
            Safe command set only. No arbitrary system access.
          </p>
        </div>
      </div>
    </div>
  );
}
