"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: "div" | "section" | "article" | "li";
};

export function Reveal({ children, className, delay = 0, y = 28, as = "div" }: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      const targets = element.querySelectorAll<HTMLElement>("[data-reveal-item]");
      if (!targets.length) return;

      gsap.fromTo(
        targets,
        { y, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.9,
          delay,
          stagger: 0.075,
          ease: "power3.out",
          scrollTrigger: {
            trigger: element,
            start: "top 84%",
            once: true,
          },
        },
      );
    }, element);

    return () => context.revert();
  }, [delay, y]);

  const Tag = as as "div";

  return (
    <Tag ref={ref as never} className={cn(className)}>
      {children}
    </Tag>
  );
}

function AnimatedWords({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const words = element.querySelectorAll<HTMLElement>("[data-word]");
    const context = gsap.context(() => {
      gsap.fromTo(
        words,
        { yPercent: 118, rotate: 1.5 },
        {
          yPercent: 0,
          rotate: 0,
          duration: 1.05,
          stagger: 0.045,
          ease: "power4.out",
          scrollTrigger: {
            trigger: element,
            start: "top 88%",
            once: true,
          },
        },
      );
    }, element);

    return () => context.revert();
  }, []);

  return (
    <span ref={ref} className={cn("block", className)} aria-label={text}>
      {text.split(" ").map((word, index) => (
        <span key={`${word}-${index}`} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
          <span data-word className="inline-block will-change-transform" aria-hidden="true">
            {word}
            {index < text.split(" ").length - 1 ? "\u00A0" : ""}
          </span>
        </span>
      ))}
    </span>
  );
}

type SectionHeadingProps = {
  id?: string;
  index: string;
  eyebrow: string;
  title: string;
  description?: ReactNode;
  className?: string;
  titleClassName?: string;
};

export function SectionHeading({
  id,
  index,
  eyebrow,
  title,
  description,
  className,
  titleClassName,
}: SectionHeadingProps) {
  return (
    <div className={className}>
      <div className="mb-6 flex items-center justify-between gap-5" data-reveal-item>
        <p className="eyebrow">
          <span className="text-white/75">{index}</span>
          {eyebrow}
        </p>
        <span className="section-index hidden sm:block">SEC / {index}</span>
      </div>
      <h2 id={id} className={cn("display-heading text-[clamp(2.8rem,6.5vw,6.4rem)]", titleClassName)}>
        <AnimatedWords text={title} />
      </h2>
      {description ? (
        <p
          className="mt-7 max-w-2xl text-[1.04rem] leading-7 text-white/82"
          data-reveal-item
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
