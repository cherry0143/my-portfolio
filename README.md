# Emandi Chharan — Interactive 3D Portfolio

A production-ready, single-page portfolio for **Emandi Chharan**, an AI/ML engineer focused on applied machine learning and Generative AI. The site is built as a cinematic journey through a procedural computer: a persistent WebGL scene scrolls from boot, through an exploded hardware view, into a skills network, project modules, an education circuit, and a reassembled contact stage.

All personal and professional content comes from the resume in `chharan_resume.pdf` and is centralized in [`src/content/resume.ts`](src/content/resume.ts). No projects, metrics, experience, or credentials are invented.

## Highlights

- **One persistent 3D canvas** behind accessible HTML sections, driven by scroll progress and pointer movement.
- **Procedural hardware** — case, motherboard, CPU, GPU, RAM, storage, and cooling built from geometry and custom shaders, with staged disassembly and reassembly.
- **Interactive skills network** — hoverable 3D nodes linked to a keyboard-accessible HTML skills explorer.
- **Two project modules** with problem, outcome, implementation notes, stack, metrics, and GitHub links.
- **Cinematic boot sequence** using real readiness signals (fonts, page load, first WebGL frame), with a skip control.
- **Custom developer terminal** with a safe command set, history, autocomplete, focus trap, and focus restore.
- **Contact form** that either posts to a configured endpoint or opens a prefilled `mailto:` draft — it never fakes a successful send.
- **Accessible by default** — semantic headings, skip link, keyboard navigation, focus-visible styles, reduced-motion support, and a styled fallback when WebGL is unavailable.
- **SEO ready** — metadata, Open Graph/Twitter images, JSON-LD Person schema, sitemap, robots, web manifest, and favicon/apple icon.

## Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 App Router, React 19, TypeScript |
| Styling | Tailwind CSS 3, custom CSS layers and design tokens |
| 3D | Three.js, React Three Fiber, Drei, custom GLSL shaders |
| Motion | GSAP + ScrollTrigger, Lenis, Motion |
| State | Zustand |
| Fonts | Space Grotesk, Geist, JetBrains Mono (self-hosted via Fontsource) |

## Quick start

Requirements: Node.js 20.9+ (Node 22 LTS recommended) and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts

```bash
npm run dev        # Start the development server
npm run build      # Create an optimized production build
npm run start      # Serve the production build
npm run typecheck  # Run TypeScript with no emit
npm run lint       # Run ESLint
```

## Environment variables

Copy `.env.example` to `.env.local` when you need to override defaults.

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | No | Canonical site URL used by metadata, sitemap, robots, and JSON-LD. Defaults to `https://emandichharan.vercel.app`. |
| `NEXT_PUBLIC_CONTACT_FORM_ENDPOINT` | No | JSON `POST` endpoint for the contact form. When unset, the form composes a `mailto:` draft instead. |

The contact endpoint receives:

```json
{
  "name": "Sender name",
  "email": "sender@example.com",
  "message": "Message body",
  "source": "portfolio"
}
```

A successful response must return an HTTP 2xx status. Without an endpoint, the site opens the visitor's mail client and explicitly states that no message was sent automatically.

## Editing content

All resume-derived content lives in [`src/content/resume.ts`](src/content/resume.ts):

- `resume` — name, headline, summary, contact details, links, resume file path
- `skillCategories`, `skills` — skills grouped by category with resume-grounded context
- `projects` — SentinelPay and Zepto Product RAG Assistant details, metrics, stack, links
- `education`, `certifications` — academic record and credentials
- `timeline` — combined education/certification sequence
- `componentInfo`, `navSections` — 3D component labels and navigation

To replace the downloadable resume, update the PDF at `public/resume/emandi-chharan-resume.pdf` and, if the filename changes, update `resumePath`/`resumeFileName` in `src/content/resume.ts`.

## Architecture

```
src/
  app/
    layout.tsx          # Metadata, fonts, icons, global setup
    page.tsx            # Page composition + Person JSON-LD
    globals.css         # Design system, layout, cursor, boot, responsive rules
    manifest.ts         # Web app manifest
    robots.ts           # robots.txt
    sitemap.ts          # sitemap.xml
  components/
    portfolio/          # Shell, navigation, terminal, forms, cards, boot, scroll
    sections/           # Hero, about, skills, projects, education, contact
    three/              # Persistent canvas, procedural computer, shaders, network
    ui/                 # Shared icons, reveal, magnetic interactions
  content/resume.ts     # Single source of truth for resume content
  lib/
    scene-config.ts     # Seven-stage scroll keyframes and interpolation
    scene-store.ts      # Zustand scene/UI state
    hooks.ts            # Reduced-motion and utility hooks
```

### 3D scene flow

Seven stages are defined in `src/lib/scene-config.ts`. Elements marked with `data-stage-marker` create the scroll timeline; the active stage is interpolated in `SmoothScrollProvider` and written to the Zustand store. The fixed canvas reads that state without remounting, so the computer remains continuous across the page.

The canvas is loaded dynamically (`SceneCanvasLazy`) and mounted once behind the HTML sections. Sections are `pointer-events-none` containers with selective `pointer-events-auto` interactive content, leaving empty areas available for 3D interactions.

## Deployment

### Vercel

1. Push the repository to GitHub/GitLab/Bitbucket.
2. Import the project in Vercel.
3. Add `NEXT_PUBLIC_SITE_URL` and, if used, `NEXT_PUBLIC_CONTACT_FORM_ENDPOINT`.
4. Deploy with the default Next.js settings.

### Other hosts

```bash
npm ci
npm run build
npm run start
```

Set the same environment variables in the host's dashboard. A Node.js runtime is required for the Next.js server; the page is statically generated where possible.

## Accessibility and performance

- **Reduced motion** — the scene and HTML transitions respect `prefers-reduced-motion`; Lenis smooth scrolling is disabled.
- **WebGL fallback** — if WebGL is unavailable, a styled notice replaces the canvas and the boot sequence still completes.
- **Keyboard support** — skip link, semantic navigation, focus-visible outlines, focus trapping in the terminal, arrow-key tabs in the skills explorer, and Escape handling for overlays.
- **Mobile** — layout, typography, and interactive targets adapt at small breakpoints; postprocessing bloom is enabled only on desktop.
- **Performance** — procedural geometry, dynamically imported canvas, capped device pixel ratio, and avoided external 3D assets.

## Assets

- `public/opengraph-image.png` — 1200×630 social preview
- `public/apple-icon.png` — 180×180 home-screen icon
- `public/icon.svg` — favicon
- `public/resume/emandi-chharan-resume.pdf` — downloadable resume

## Notes

- Next.js may generate or update `AGENTS.md` and `next-env.d.ts` while running `next dev`; these are framework-managed files.
- The site intentionally has no fabricated employment history, testimonials, availability claims, or skill percentages.
