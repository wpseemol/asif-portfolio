# Asif Iqbol Suzon — Portfolio

Interactive portfolio for **graphic design**, **video editing**, and **content creation**. Visitors can try Photoshop-, Illustrator-, and Premiere-style demos in the browser, then explore services and get in touch.

![Photoshop interactive demo — crop, grade, Remove BG, and rotating service ads](./public/images/photoshop-demo-preview.png)

## What this project does

- Showcase brand, services, work, about, and contact pages
- Live **VIP demos** so clients can edit stock media before hiring
- Clear service packages (Graphic Design, Video Editing, Content Creator)
- Light / dark theme and smooth scroll-driven studio experience

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | [Next.js](https://nextjs.org/) **16** (App Router) |
| UI | [React](https://react.dev/) **19** |
| Language | [TypeScript](https://www.typescriptlang.org/) |
| Styling | [Tailwind CSS](https://tailwindcss.com/) **4** |
| State | [Redux Toolkit](https://redux-toolkit.js.org/) + React Redux (Illustrator demo) |
| Motion | [GSAP](https://gsap.com/) (ScrollTrigger, studio transitions) |
| 3D / visuals | [Three.js](https://threejs.org/) |
| Package manager | [pnpm](https://pnpm.io/) |

## Features & functionality

### Site

- Home hero, why-visit section, services preview, about & contact CTAs
- Routes: `/`, `/services`, `/work`, `/about`, `/contact`
- Theme toggle (light / dark)
- Responsive layout for desktop and mobile

### Interactive studios (Ps / Ai / Pr)

Switch apps from the demo header:

**Photoshop demo**

- Upload or pick stock photos
- Tools: Move, Crop, Brush, Eraser, Eyedropper, Type, Pan, Zoom
- Photopea-style **crop systems**: Free, Fixed Ratio, Fixed Size, Original Ratio, 1:1, 4:3, 3:2, 16:9
- Size presets: **Job 300×300**, **Sign 300×80**
- Color palettes, brightness / contrast
- Basic **Remove BG** with transparency checkerboard on the document
- Dark workspace (Photopea-style); transparent pixels only on the image
- Floating Type tool + Character panel
- Undo / redo, Fit / Center zoom, multi-document tabs
- Download edited PNG / JPEG
- Right-side **rotating service ads** + bottom **Prime Services** CTA

**Illustrator demo**

- Vector-style logo / icon playground
- Redux-backed document state with local persistence
- Tool rail, undo / redo, download

**Premiere demo**

- Timeline-style video scrub / edit preview with stock video
- Tool rail and download

### Services content

- Packages and deliverables for Graphic Design, Video Editing, and Content Creator
- Demo pricing and project examples in `src/lib/services.ts`

## Project structure

```text
src/
  app/                 # App Router pages & layout
  components/          # Site UI + InteractiveStudios
    demos/             # Photoshop / Illustrator / Premiere demos
  store/               # Redux store (Illustrator)
  lib/                 # Services data, palettes, bg-remove, assets
  hooks/               # Shared hooks (modifiers, history helpers)
public/
  demo/                # Stock photos & video
  images/              # README & marketing images
```

## Getting started

Requirements: **Node.js 20+** and **pnpm**.

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
pnpm build   # production build
pnpm start   # run production server
pnpm lint    # ESLint
```

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start Next.js (Turbopack) on port 3000 |
| `pnpm build` | Create production build |
| `pnpm start` | Serve production build |
| `pnpm lint` | Run ESLint |

## License

Private portfolio project — all rights reserved unless otherwise noted.
