# Project Status

**Last Updated:** 2026-12-01  
**Repository:** https://github.com/heetwave16/newportcarter (`main` tracking `origin/main`)

## Completed

- **Initial Commit & GitHub Setup**: Initialized Git on `main` (`a04c50f`), created `heetwave16/newportcarter` on GitHub, and pushed `main`.
- **Graphify Knowledge Graph**: Generated codebase knowledge graph in `graphify-out/` (21 files, 164 nodes, 309 edges, 10 communities).
- **Pass 1 — Architectural Refactor & Code-Splitting**:
  - Removed `vite-plugin-singlefile` from `package.json` and `vite.config.ts` to emit standard split chunks in `dist/assets/`.
  - Split `LabExperiments.tsx` into individual demos under `src/components/lab/`.
  - Updated deep-link routing and stage transitions.
  - Verified with `npx tsc --noEmit` and `npm run build` (0 TypeScript errors).
- **Pass 2 — Tactile Upgrades**:
  - Upgraded `AboutDesk.tsx` center postcard to `~2:1` vintage postcard proportions with metallic SVG paperclip and `/avatar.jpg` + monochrome SVG fallback.
  - Verified with `npx tsc --noEmit` and `npm run build` (0 errors).
- **Pass 3 — Micro-Craft, 3D Depth & Atmospheric Polish**:
  - **Preloader & Folded Paper Creases** (`src/components/TornPaperCurtain.tsx`, `src/index.css`): stripped extra filler copy from `PreloaderCurtain` (retaining textured paper overlay, bottom-left `CO` monogram badge, and bottom-right `0`–`100` rolling odometer with dashed underline); replaced wireframe `--paper-grid` lines with paired 1px shadow/highlight folded-paper creases and multi-layer mottled paper-vignette radials for Light and Dark themes.
  - **Home Stage & Ink Cloud** (`src/components/HomeStage.tsx`, `src/components/AmbientCanvas.tsx`): added 3D perspective tilt + scroll-velocity warp, SVG `objectBoundingBox` barrel-curve `clipPath`, and contact shadows on hero cards; added 3D bevel rims and `#141416` matte-obsidian ceramic tiles in Dark mode; tuned stippled 1–2px ink-dust cloud and spring-return `ReactiveTitle` glyph repulsion (with `Element` target guard in `onPointerMove`).
  - **About Desk** (`src/components/AboutDesk.tsx`): added `FILE :: WRITING` and `FILE :: LAB` right-edge folder tabs; scalloped SVG postage-stamp portrait mask, 2-layer paperclip (`PaperclipBack`/`PaperclipFront`), and crisp focus-elevated action buttons; detached square `×` modal close buttons, folded corner tab in `THE LETTER`, row focus-dimming in `ON FILE` & `THE RECORD`, heatmap hover rings + persistent `GREEN` state, and 3D tilted turntable (`TurntablePlatter`, `TurntableTonearm`, `TurntableOledBar`).
  - **Studio Stage** (`src/components/StudioStage.tsx`): added interactive 2D stippled particle halo behind the 3D WebGL stage; upgraded the pass to a molded 3D extruded polycarbonate bezel, recessed inserts, swivel carabiner D-loop clip, and minimal circular `⊙` flip/reset button.
  - **Lab Stage & Demos** (`src/components/LabStage.tsx`, `src/components/lab/PocketPalDemo.tsx`, `src/components/lab/DynamicScrollbarDemo.tsx`): stripped overlay copy for a pure frameless dark WHEEL preview; added `blur(18px)` experiment transition veil and top-left/top-right corner controls; added protruding game cartridge + translucent `X-RAY` PCB/traces in `PocketPalDemo`; replaced boxed cards with an unclipped sticky narrative stage + right-pinned `36×155px` morphing capsule in `DynamicScrollbarDemo`.
  - **Writing & Contact** (`src/components/WritingStage.tsx`, `src/components/ContactSheet.tsx`): added semi-circular die-cut thumb notch exposing Sheet 1 micro-text and centered `○` pagination dots on the booklet cover; moved the reading sheet `×` button cleanly into the grey right margin below `GlobalChrome`'s utility bar with an ultra-lightweight left `TABLE OF CONTENT`; toned down Light-mode letter stationery to `#EAE8E1` (`#17171A` Dark) with `.paper-grain` and soft edge shadow, true 2-layer z-index receipt paperclip, vertical vector barcode, and crisp 24-tooth serrated receipt edge.
  - **Verification**:
    - `npx tsc --noEmit`: exited 0 with 0 errors.
    - `npm run build`: exited 0 (Vite chunk-size note only on `three.module`).
    - Live Chrome (`1440×900`, Light & Dark themes across `/`, `/about`, `/studio`, `/lab`, `/writing`, `/contact`): 0 runtime exceptions (only pre-existing `/favicon.ico` 404).

## Current Working Tree State

`git status --short` shows:
- Modified (`src/`): `src/components/AboutDesk.tsx`, `src/components/AmbientCanvas.tsx`, `src/components/ContactSheet.tsx`, `src/components/HomeStage.tsx`, `src/components/LabStage.tsx`, `src/components/StudioStage.tsx`, `src/components/TornPaperCurtain.tsx`, `src/components/WritingStage.tsx`, `src/components/lab/DynamicScrollbarDemo.tsx`, `src/components/lab/PocketPalDemo.tsx`, `src/index.css`
- Modified / Rebuilt (`dist/`): `dist/index.html`, deleted previous hashed `dist/assets/*` chunks, untracked newly built `dist/assets/*` chunks and `dist/avatar.jpg`
- Untracked: `public/`

## Next / Pending

- Review and commit the Pass 3 changes and updated `STATUS.md` to `main` and push to `origin/main` when ready.
