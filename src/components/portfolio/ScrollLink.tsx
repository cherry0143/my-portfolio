"use client";

import type { ReactNode } from "react";
import { useSmoothScroll } from "./SmoothScrollProvider";

type ScrollLinkProps = {
  href: string;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  "aria-label"?: string;
};

export function ScrollLink({ href, children, className, onClick, ...props }: ScrollLinkProps) {
  const { scrollTo } = useSmoothScroll();

  return (
    <a
      href={href}
      className={className}
      onClick={(event) => {
        if (!href.startsWith("#")) return;
        event.preventDefault();
        scrollTo(href);
        onClick?.();
      }}
      {...props}
    >
      {children}
    </a>
  );
}
