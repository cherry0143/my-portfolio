"use client";

import { useEffect, useState } from "react";
import { resume } from "@/content/resume";
import { cn } from "@/lib/utils";
import { ArrowRightIcon, CheckIcon, CopyIcon, DownloadIcon, GithubIcon, LinkedinIcon, MailIcon } from "@/components/ui/Icons";
import { Magnetic } from "@/components/ui/Magnetic";

const endpoint = process.env.NEXT_PUBLIC_CONTACT_FORM_ENDPOINT;

type FormState = {
  name: string;
  email: string;
  message: string;
  company: string;
};

type Errors = Partial<Record<keyof FormState, string>>;

export function CopyEmailButton() {
  const email = resume.email;
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(timer);
  }, [copied]);

  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(email);
          setCopied(true);
        } catch {
          window.location.href = `mailto:${email}`;
        }
      }}
      className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.1em] text-white/80 transition hover:text-cyan"
      aria-live="polite"
    >
      {copied ? <CheckIcon width={14} height={14} /> : <CopyIcon width={14} height={14} />}
      {copied ? "Copied" : "Copy email"}
    </button>
  );
}

export function ContactForm() {
  const [form, setForm] = useState<FormState>({ name: "", email: "", message: "", company: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<
    "idle" | "sending" | "sent" | "mailto" | "error"
  >("idle");
  const [feedback, setFeedback] = useState("");

  const update = (field: keyof FormState, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    if (status !== "idle" && status !== "sending") {
      setStatus("idle");
      setFeedback("");
    }
  };

  const validate = () => {
    const nextErrors: Errors = {};
    if (!form.name.trim()) nextErrors.name = "Please add your name.";
    if (!form.email.trim()) {
      nextErrors.email = "Please add your email.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!form.message.trim()) nextErrors.message = "Please add a short message.";
    if (form.message.trim().length > 4000) nextErrors.message = "Please keep the message under 4,000 characters.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) return;
    if (form.company.trim()) return;

    if (!endpoint) {
      const subject = encodeURIComponent(`Portfolio inquiry from ${form.name.trim()}`);
      const body = encodeURIComponent(`${form.message.trim()}\n\nFrom: ${form.name.trim()} <${form.email.trim()}>`);
      window.location.href = `mailto:${resume.email}?subject=${subject}&body=${body}`;
      setStatus("mailto");
      setFeedback("Your email app has been opened with a prefilled draft. No message is sent until you send it there.");
      return;
    }

    setStatus("sending");
    setFeedback("");

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          message: form.message.trim(),
          source: "portfolio",
        }),
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}.`);
      }

      setStatus("sent");
      setFeedback("Message received. Thank you — I'll get back to you at the email address provided.");
      setForm({ name: "", email: "", message: "", company: "" });
    } catch (error) {
      setStatus("error");
      setFeedback(
        error instanceof Error
          ? `The message could not be sent. ${error.message} You can email ${resume.email} directly.`
          : `The message could not be sent. You can email ${resume.email} directly.`,
      );
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="panel p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between border-b border-white/[0.12] pb-3">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-cyan">Message channel</p>
        <span className="font-mono text-xs uppercase tracking-[0.1em] text-white/74">
          {endpoint ? "Secure endpoint" : "Mail client"}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="font-mono text-xs uppercase tracking-[0.1em] text-white/82">
            Name <span className="text-cyan">*</span>
          </label>
          <input
            id="contact-name"
            name="name"
            autoComplete="name"
            value={form.name}
            maxLength={120}
            required
            onChange={(event) => update("name", event.target.value)}
            className="form-field"
            placeholder="Your name"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
          />
          {errors.name ? (
            <p id="contact-name-error" className="mt-2 font-mono text-xs text-red-400">
              {errors.name}
            </p>
          ) : null}
        </div>
        <div>
          <label htmlFor="contact-email" className="font-mono text-xs uppercase tracking-[0.1em] text-white/82">
            Email <span className="text-cyan">*</span>
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            maxLength={254}
            required
            onChange={(event) => update("email", event.target.value)}
            className="form-field"
            placeholder="you@company.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
          />
          {errors.email ? (
            <p id="contact-email-error" className="mt-2 font-mono text-xs text-red-400">
              {errors.email}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-5">
        <label htmlFor="contact-message" className="font-mono text-xs uppercase tracking-[0.1em] text-white/82">
          Message <span className="text-cyan">*</span>
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          value={form.message}
          maxLength={4000}
          required
          onChange={(event) => update("message", event.target.value)}
          className="form-field resize-none"
          placeholder="What are you building?"
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
        />
        {errors.message ? (
          <p id="contact-message-error" className="mt-2 font-mono text-xs text-red-400">
            {errors.message}
          </p>
        ) : null}
      </div>

      <div className="sr-only" aria-hidden="true">
        <label htmlFor="contact-company">Company</label>
        <input
          id="contact-company"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          value={form.company}
          onChange={(event) => update("company", event.target.value)}
        />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Magnetic strength={0.14}>
          <button
            type="submit"
            disabled={status === "sending"}
            className="btn btn-primary disabled:cursor-wait disabled:opacity-60"
          >
            {status === "sending" ? "Transmitting…" : endpoint ? "Send message" : "Compose email"}
            <ArrowRightIcon width={14} height={14} />
          </button>
        </Magnetic>
        <p className="font-mono text-xs uppercase leading-5 tracking-[0.06em] text-white/74">
          No fake success states.
          <br />
          {endpoint ? "Real endpoint, real feedback." : "Opens a draft in your email client."}
        </p>
      </div>

      <div aria-live="polite" className="min-h-[2.5rem]">
        {feedback ? (
          <p
            className={cn(
              "mt-4 border-t border-white/[0.12] pt-3 font-mono text-xs leading-5",
              status === "sent" ? "text-emerald-300" : status === "error" ? "text-red-300" : "text-cyan",
            )}
          >
            {feedback}
          </p>
        ) : null}
      </div>
    </form>
  );
}

export function ContactAside() {
  const links = [
    { href: `mailto:${resume.email}`, label: resume.email, sub: "Email", icon: MailIcon },
    { href: resume.github, label: resume.githubLabel, sub: "GitHub", icon: GithubIcon },
    { href: resume.linkedin, label: resume.linkedinLabel, sub: "LinkedIn", icon: LinkedinIcon },
    { href: resume.resumePath, label: "Emandi-Chharan-Resume.pdf", sub: "Resume", icon: DownloadIcon },
  ];

  return (
    <div className="space-y-2">
      {links.map((link) => {
        const Icon = link.icon;
        const isDownload = link.href === resume.resumePath;
        const isMail = link.href.startsWith("mailto:");
        return (
          <a
            key={link.sub}
            href={link.href}
            {...(isDownload
              ? { download: resume.resumeFileName }
              : isMail
                ? {}
                : { target: "_blank", rel: "noreferrer noopener" })}
            className="group flex items-center justify-between border border-white/[0.16] bg-black/40 px-4 py-3.5 transition hover:border-cyan/50 hover:bg-cyan/[0.04]"
          >
            <span className="flex min-w-0 items-center gap-3">
              <Icon width={15} height={15} className="shrink-0 text-white/78 transition group-hover:text-cyan" />
              <span className="min-w-0">
                <span className="block font-mono text-xs uppercase tracking-[0.1em] text-white/72">
                  {link.sub}
                </span>
                <span className="mt-0.5 block truncate font-mono text-sm text-white/92">{link.label}</span>
              </span>
            </span>
            <ArrowRightIcon
              width={14}
              height={14}
              className="shrink-0 text-white/65 transition group-hover:translate-x-0.5 group-hover:text-cyan"
            />
          </a>
        );
      })}
      <div className="flex items-center px-1 pt-2">
        <CopyEmailButton />
      </div>
    </div>
  );
}
