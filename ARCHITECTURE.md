# Architecture

## Tech Stack

- **Framework**: React 19 (`react`, `react-dom` `^19.2.6`) + TypeScript (`~5.9.3`)
- **Build Tool**: Vite 7 (`^7.3.7`) with `@vitejs/plugin-react` (`^5.1.1`)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite` `^4.1.17`, `clsx`, `tailwind-merge`)
- **3D / Graphics**: Three.js (`^0.187.0`)
- **Icons**: `lucide-react` (`^1.85.0`)

## Directory Structure

```text
src/
├── App.tsx                     # Root app, stage & deep-link routing
├── main.tsx                    # Entrypoint
├── index.css                   # Global styles & Tailwind v4 setup
├── types.ts                    # Shared TypeScript types
├── data/
│   └── siteData.ts             # Portfolio content & metadata
├── utils/
│   ├── cn.ts                   # Classname merge helper
│   └── sound.ts                # TactileAudio sound effects
└── components/
    ├── AmbientCanvas.tsx       # Background ambient canvas
    ├── GlobalChrome.tsx        # Navigation chrome & CommandPaletteModal
    ├── TornPaperCurtain.tsx    # Stage transition curtain
    ├── RecordWrapper.tsx       # Interactive record wrapper
    ├── HomeStage.tsx           # Home stage
    ├── AboutDesk.tsx           # About desk & vintage postcard
    ├── LabStage.tsx            # Lab stage container
    ├── StudioStage.tsx         # Studio stage
    ├── WritingStage.tsx        # Writing stage
    ├── ContactSheet.tsx        # Contact sheet
    └── lab/                    # Code-split interactive Lab demos
        ├── CoupledSpringsDemo.tsx
        ├── DialDemo.tsx
        ├── DynamicScrollbarDemo.tsx
        ├── HeartDemo.tsx
        ├── KineticMatrixDemo.tsx
        ├── LiveCursorsDemo.tsx
        ├── OrigamiFoldDemo.tsx
        ├── PocketPalDemo.tsx
        ├── PolkaDotsDemo.tsx
        ├── ReelScrubDemo.tsx
        └── ThreeJsSceneDemo.tsx
```

## Build & Code-Splitting

- Standard Vite chunked build (without `vite-plugin-singlefile`) so async chunks and assets are emitted to `dist/assets/` for caching.
- Lab experiments are split into individual components under `src/components/lab/` for lazy loading.
