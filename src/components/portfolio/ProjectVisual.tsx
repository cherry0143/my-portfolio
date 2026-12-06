import { cn } from "@/lib/utils";

type ProjectVisualProps = {
  visual: "risk" | "rag";
  className?: string;
};

export function ProjectVisual({ visual, className }: ProjectVisualProps) {
  if (visual === "risk") {
    return (
      <div
        className={cn("project-visual relative aspect-[16/10] w-full", className)}
        role="img"
        aria-label="Abstract model diagnostics visualization for SentinelPay, derived from the project's reported ROC and PR metrics. This is not an application screenshot."
      >
        <div className="absolute inset-0 z-10 flex flex-col justify-between p-5 sm:p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-cyan">
                Model diagnostics / abstract
              </p>
              <p className="mt-1 font-mono text-[0.72rem] uppercase tracking-[0.1em] text-white/72">
                Not an application screenshot
              </p>
            </div>
            <span className="border border-cyan/45 px-2.5 py-1 font-mono text-[0.72rem] uppercase tracking-[0.08em] text-cyan">
              Binary classifier
            </span>
          </div>

          <div className="relative mx-2 mt-5 flex-1">
            <svg viewBox="0 0 440 190" className="h-full w-full" aria-hidden="true">
              <defs>
                <linearGradient id="rocFill" x1="0" y1="1" x2="1" y2="0">
                  <stop offset="0%" stopColor="#00E5FF" stopOpacity="0" />
                  <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.13" />
                </linearGradient>
                <linearGradient id="rocLine" x1="0" y1="1" x2="1" y2="0">
                  <stop offset="0%" stopColor="#00E5FF" />
                  <stop offset="100%" stopColor="#8B5CF6" />
                </linearGradient>
                <filter id="glowLine">
                  <feGaussianBlur stdDeviation="2.2" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              {Array.from({ length: 9 }).map((_, index) => (
                <line
                  key={`h-${index}`}
                  x1="0"
                  y1={18 + index * 19}
                  x2="440"
                  y2={18 + index * 19}
                  stroke="rgba(255,255,255,0.055)"
                  strokeWidth="1"
                />
              ))}
              {Array.from({ length: 13 }).map((_, index) => (
                <line
                  key={`v-${index}`}
                  x1={12 + index * 34}
                  y1="10"
                  x2={12 + index * 34}
                  y2="176"
                  stroke="rgba(255,255,255,0.04)"
                  strokeWidth="1"
                />
              ))}
              <line x1="12" y1="176" x2="428" y2="176" stroke="rgba(255,255,255,0.14)" />
              <line x1="12" y1="10" x2="12" y2="176" stroke="rgba(255,255,255,0.14)" />
              <path
                d="M 12 176 C 70 174, 126 162, 169 132 C 220 96, 278 54, 346 27 C 382 14, 410 13, 428 12 L 428 176 Z"
                fill="url(#rocFill)"
              />
              <path
                d="M 12 176 C 70 174, 126 162, 169 132 C 220 96, 278 54, 346 27 C 382 14, 410 13, 428 12"
                fill="none"
                stroke="url(#rocLine)"
                strokeWidth="1.6"
                filter="url(#glowLine)"
              />
              <line
                x1="12"
                y1="176"
                x2="428"
                y2="12"
                stroke="rgba(255,255,255,0.14)"
                strokeDasharray="3 5"
              />
              <circle cx="346" cy="27" r="3.4" fill="#00E5FF" />
              <circle cx="346" cy="27" r="9" fill="none" stroke="rgba(0,229,255,0.18)" />
              <text x="20" y="171" fill="rgba(255,255,255,0.72)" fontSize="10" fontFamily="monospace">
                FPR
              </text>
              <text x="388" y="170" fill="rgba(255,255,255,0.72)" fontSize="10" fontFamily="monospace">
                TPR
              </text>
              <text x="354" y="21" fill="rgba(255,255,255,0.88)" fontSize="10" fontFamily="monospace">
                0.999
              </text>
            </svg>
          </div>

          <div className="mt-4 flex items-end justify-between gap-3">
            <div className="flex gap-5">
              <div>
                <p className="metric-value text-white">96.3%</p>
                <p className="mt-1 font-mono text-xs uppercase tracking-[0.08em] text-white/75">
                  Recall
                </p>
              </div>
              <div>
                <p className="metric-value text-white/90">0.6%</p>
                <p className="mt-1 font-mono text-xs uppercase tracking-[0.08em] text-white/75">
                  False positive
                </p>
              </div>
            </div>
            <div className="text-right font-mono text-xs uppercase leading-4 tracking-[0.08em] text-white/72">
              8,950 accounts
              <br />
              54 suspicious
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn("project-visual relative aspect-[16/10] w-full", className)}
      role="img"
      aria-label="Abstract retrieval pipeline visualization for the Zepto Product RAG Assistant, derived from the project's retrieval architecture and metrics. This is not an application screenshot."
    >
      <div className="absolute inset-0 z-10 flex flex-col justify-between p-5 sm:p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-violet-300">
              Retrieval path / abstract
            </p>
            <p className="mt-1 font-mono text-[0.72rem] uppercase tracking-[0.1em] text-white/72">
              Not an application screenshot
            </p>
          </div>
          <span className="border border-violet-300/45 px-2.5 py-1 font-mono text-[0.72rem] uppercase tracking-[0.08em] text-violet-300">
            RAG pipeline
          </span>
        </div>

        <div className="relative my-4 flex-1">
          <svg viewBox="0 0 440 200" className="h-full w-full" aria-hidden="true">
            <defs>
              <linearGradient id="ragLine" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#00E5FF" stopOpacity="0.18" />
                <stop offset="50%" stopColor="#00E5FF" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.35" />
              </linearGradient>
              <filter id="ragGlow">
                <feGaussianBlur stdDeviation="1.6" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <rect x="16" y="68" width="86" height="62" fill="rgba(0,229,255,0.06)" stroke="rgba(0,229,255,0.48)" />
            <text x="59" y="94" textAnchor="middle" fill="rgba(255,255,255,0.92)" fontSize="10" fontFamily="monospace">
              QUERY
            </text>
            <text x="59" y="110" textAnchor="middle" fill="rgba(255,255,255,0.74)" fontSize="9" fontFamily="monospace">
              top-k = 5
            </text>

            {[0, 1, 2, 3].map((index) => {
              const y = 36 + index * 42;
              return (
                <g key={index}>
                  <rect
                    x="190"
                    y={y}
                    width="92"
                    height="27"
                    fill={index === 1 ? "rgba(139,92,246,0.16)" : "rgba(255,255,255,0.04)"}
                    stroke={index === 1 ? "rgba(167,139,250,0.75)" : "rgba(255,255,255,0.28)"}
                  />
                  <text x="236" y={y + 17} textAnchor="middle" fill="rgba(255,255,255,0.85)" fontSize="9" fontFamily="monospace">
                    CHUNK 0{index + 1}
                  </text>
                  <path
                    d={`M 102 99 C 136 99, 152 ${y + 14}, 190 ${y + 14}`}
                    fill="none"
                    stroke="url(#ragLine)"
                    strokeWidth="1"
                    strokeDasharray={index === 1 ? "0" : "3 5"}
                    opacity={index === 1 ? 1 : 0.6}
                  />
                </g>
              );
            })}

            <rect x="338" y="70" width="86" height="58" fill="rgba(139,92,246,0.1)" stroke="rgba(167,139,250,0.6)" />
            <text x="381" y="96" textAnchor="middle" fill="rgba(255,255,255,0.92)" fontSize="10" fontFamily="monospace">
              ANSWER
            </text>
            <text x="381" y="112" textAnchor="middle" fill="rgba(255,255,255,0.74)" fontSize="9" fontFamily="monospace">
              grounded
            </text>
            <path
              d="M 282 99 C 304 99, 314 99, 338 99"
              fill="none"
              stroke="#8B5CF6"
              strokeWidth="1.4"
              filter="url(#ragGlow)"
            />
            <circle cx="236" cy="99" r="2.4" fill="#00E5FF" />
            <circle cx="381" cy="99" r="2.6" fill="#8B5CF6" />
            <text x="220" y="184" textAnchor="middle" fill="rgba(255,255,255,0.72)" fontSize="9" fontFamily="monospace">
              all-MiniLM-L6-v2 · 500-char recursive chunks · ChromaDB
            </text>
          </svg>
        </div>

        <div className="mt-4 flex items-end justify-between gap-3">
          <div className="flex gap-5">
            <div>
              <p className="metric-value text-white">88%</p>
              <p className="mt-1 font-mono text-xs uppercase tracking-[0.08em] text-white/75">
                Accuracy
              </p>
            </div>
            <div>
              <p className="metric-value text-white/90">1.8s</p>
              <p className="mt-1 font-mono text-xs uppercase tracking-[0.08em] text-white/75">
                Latency
              </p>
            </div>
          </div>
          <div className="text-right font-mono text-xs uppercase leading-4 tracking-[0.08em] text-white/72">
            100-question eval
            <br />
            85% hit-rate@5
          </div>
        </div>
      </div>
    </div>
  );
}
