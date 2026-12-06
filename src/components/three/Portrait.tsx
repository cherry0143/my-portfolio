"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { useSceneStore } from "@/lib/scene-store";
import { PORTRAIT_HEIGHT, PORTRAIT_SOURCE, PORTRAIT_WIDTH, usePortraitStore } from "@/lib/portrait-state";

export function Portrait() {
  const ref = useRef<HTMLDivElement>(null);
  const ready = usePortraitStore((state) => state.ready);
  const phase = usePortraitStore((state) => state.phase);
  const available = useSceneStore((state) => state.webglAvailable);
  const reduced = useSceneStore((state) => state.reducedMotion);
  const interactive = ready && available && !reduced;

  useEffect(() => {
    usePortraitStore.getState().setElement(ref.current);
    return () => usePortraitStore.getState().setElement(null);
  }, []);

  return (
    <figure className="portrait-figure" data-interactive={interactive} data-phase={phase}>
      <div className="portrait-aura" aria-hidden="true" />
      <div
        ref={ref}
        className="portrait-surface"
        tabIndex={interactive && phase !== "formed" ? 0 : undefined}
        role={interactive && phase !== "formed" ? "button" : "img"}
        aria-label={interactive && phase !== "formed"
          ? "Interactive portrait of Emandi Chharan. Hover to reveal part of the photo. Click or press Enter to slowly assemble the complete portrait."
          : "Portrait of Emandi Chharan"}
        aria-describedby="portrait-caption"
      >
        <div className="portrait-static" aria-hidden="true">
          <Image
            src={PORTRAIT_SOURCE}
            alt=""
            width={PORTRAIT_WIDTH}
            height={PORTRAIT_HEIGHT}
            preload
            unoptimized
            draggable={false}
          />
        </div>
      </div>
      <figcaption id="portrait-caption" className="portrait-caption">
        <span className="portrait-caption-label"><i aria-hidden="true" /> Human behind the intelligence</span>
        <span className="portrait-instruction" aria-live="polite">
          {!interactive ? "Emandi Chharan · AI / ML Engineer"
            : phase === "formed" ? "Identity revealed · brush to scatter"
            : phase === "gathering" ? "Coming into focus"
            : "Hover to reveal · click to assemble"}
        </span>
      </figcaption>
    </figure>
  );
}
