# Product Overview

A tactile, editorial portfolio website inspired by the physical craft and micro-interactions of `carterogunsola.com`.

## Core Experience & Stages

- **Home Stage (`HomeStage.tsx`)**: Primary landing stage with kinetic scroll/arc interactions and navigation into the portfolio stages.
- **About Desk (`AboutDesk.tsx`)**: Tactile desk surface featuring a `~2:1` vintage postcard (`max-w-[780px]`, `aspect-[2/1]` on desktop, stacked on mobile `<= 768px`) with a top-left metallic SVG paperclip and a high-contrast B&W portrait frame (`/avatar.jpg` with a stylized monochrome SVG fallback).
- **Lab Stage (`LabStage.tsx`)**: Interactive playground showcasing 11 physics, WebGL, and UI experiments (`src/components/lab/`), including Coupled Springs, Dial, Dynamic Scrollbar, Heart, Kinetic Matrix, Live Cursors, Origami Fold, Pocket Pal, Polka Dots, Reel Scrub, and Three.js Scene.
- **Studio Stage (`StudioStage.tsx`)**: Project and studio showcase.
- **Writing Stage (`WritingStage.tsx`)**: Editorial essays and notes.
- **Contact Sheet (`ContactSheet.tsx`)**: Contact and social links.

## Signature Interactions

- **TornPaperCurtain (`TornPaperCurtain.tsx`)**: Physical paper-tear transition between stages.
- **TactileAudio (`src/utils/sound.ts`)**: Procedural/tactile sound effects for interactions.
- **CommandPaletteModal & GlobalChrome (`GlobalChrome.tsx`)**: Keyboard-driven navigation and theme controls.
- **RecordWrapper (`RecordWrapper.tsx`)**: Vinyl/record-inspired interactive wrapper.
- **Dark / Light Theme Switching**: Full theme support across all stages and ambient canvas.
