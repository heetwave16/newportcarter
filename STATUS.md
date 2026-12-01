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

## Current Working Tree State

Uncommitted local changes (Pass 1 & Pass 2 refactor/upgrades) are present in the working tree:
- Modified: `.gitignore`, `package.json`, `vite.config.ts`, `src/App.tsx`, `src/index.css`, `src/components/AboutDesk.tsx`, `src/components/ContactSheet.tsx`, `src/components/HomeStage.tsx`, `src/components/LabStage.tsx`, `src/components/RecordWrapper.tsx`, `src/components/StudioStage.tsx`, `src/components/TornPaperCurtain.tsx`, `src/components/WritingStage.tsx`
- Deleted: `src/components/LabExperiments.tsx`
- Added: `src/components/lab/CoupledSpringsDemo.tsx`, `DynamicScrollbarDemo.tsx`, `KineticMatrixDemo.tsx`, `OrigamiFoldDemo.tsx`, `PocketPalDemo.tsx`, `ReelScrubDemo.tsx`

## Next / Pending

- Review and commit the Pass 1 & Pass 2 changes to `main` and push to `origin/main`.
- Browser preview verification (previous Chrome DevTools connection failed with `DevToolsActivePort` not found).
