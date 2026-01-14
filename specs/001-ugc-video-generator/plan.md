# Implementation Plan: UGC Video Generator

**Branch**: `001-ugc-video-generator` | **Date**: 2026-01-14 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-ugc-video-generator/spec.md`

## Summary

Aplikacja webowa do generowania materiałów marketingowych wideo (UGC) z AI. Użytkownik definiuje markę (auto-parsing ze strony), generuje postać AI (Gemini Image), pisze prompt, edytuje scenariusz, i otrzymuje wideo z lip-sync (FAL AI). Stack: Next.js 14 + Shadcn/ui + Google GenAI + FAL AI.

## Technical Context

**Language/Version**: TypeScript 5.x, Node.js 18+
**Primary Dependencies**: Next.js 14, React 18, Tailwind CSS 3, Shadcn/ui, @google/genai, @fal-ai/client, Cheerio 1.0
**Storage**: localStorage (metadane) + outputs/ folder (pliki binarne)
**Testing**: Playwright (e2e), Vitest (unit) - MVP bez testów, do dodania później
**Target Platform**: Web (modern browsers), localhost deployment
**Project Type**: Web (Next.js fullstack)
**Performance Goals**: Interaktywny UI (<100ms response), generowanie zależne od zewnętrznych API
**Constraints**: Offline nie wspierane, wymaga kluczy API użytkownika
**Scale/Scope**: Single user, local storage, MVP

## Constitution Check

*GATE: Constitution template not configured - no specific gates to verify.*

✅ Pass - proceeding with implementation planning.

## Project Structure

### Documentation (this feature)

```text
specs/001-ugc-video-generator/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output (API contracts)
└── tasks.md             # Phase 2 output (via /speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── layout.tsx                 # Root layout with providers
│   ├── page.tsx                   # Redirect to /wizard
│   ├── wizard/
│   │   └── page.tsx               # Main wizard page
│   └── api/
│       ├── parse-brand/route.ts   # Brand parsing endpoint
│       ├── generate-char/route.ts # Character generation endpoint
│       ├── generate-script/route.ts # Script generation endpoint
│       ├── generate-audio/route.ts  # TTS endpoint
│       └── generate-video/route.ts  # Lip-sync video endpoint
├── components/
│   ├── ui/                        # Shadcn components
│   └── wizard/
│       ├── WizardContainer.tsx    # Stepper + state management
│       ├── Stepper.tsx            # Progress indicator
│       └── steps/
│           ├── SettingsStep.tsx   # API keys configuration
│           ├── BrandStep.tsx      # Brand form with auto-fill
│           ├── CharacterStep.tsx  # Character generation
│           ├── PromptStep.tsx     # Video prompt input
│           ├── ScriptStep.tsx     # Script editor
│           ├── BrandingStep.tsx   # Logo/frame configuration
│           └── ResultStep.tsx     # Video player + download
├── lib/
│   ├── google-ai.ts               # GoogleGenAI client wrapper
│   ├── fal-ai.ts                  # FAL AI client wrapper
│   ├── scraper.ts                 # Cheerio scraping utilities
│   ├── storage.ts                 # localStorage helpers
│   └── utils.ts                   # General utilities
├── hooks/
│   ├── useWizard.ts               # Wizard state management
│   ├── useBrand.ts                # Brand CRUD operations
│   ├── useProject.ts              # Project state
│   └── useApiKeys.ts              # API keys management
└── types/
    └── index.ts                   # TypeScript interfaces

outputs/                           # Generated files (gitignored)
├── brands/{brandId}/logo.png
├── characters/{characterId}.png
├── audio/{projectId}.mp3
└── videos/{projectId}.mp4
```

**Structure Decision**: Next.js fullstack with App Router. All AI operations via API routes (server-side) to keep API keys secure. Client components for wizard UI with hooks for state management.

## Complexity Tracking

N/A - No constitution violations to justify.

## Implementation Phases

### Phase 1: Project Setup
1. Initialize Next.js 14 with TypeScript
2. Configure Tailwind CSS
3. Initialize Shadcn/ui and add required components
4. Create folder structure (src/, outputs/)
5. Define TypeScript types

### Phase 2: Core Wizard UI
1. WizardContainer with step navigation
2. Stepper component for progress
3. SettingsStep for API key configuration
4. localStorage persistence for settings

### Phase 3: Brand Flow
1. API route: /api/parse-brand
2. BrandStep component with smart form
3. Storage helpers for brand data

### Phase 4: Character Generation
1. API route: /api/generate-char
2. CharacterStep with preview and regenerate
3. File saving to outputs/characters/

### Phase 5: Script Generation
1. API route: /api/generate-script
2. PromptStep for user input
3. ScriptStep with editor and character counter

### Phase 6: Video Generation
1. API route: /api/generate-audio (FAL TTS)
2. API route: /api/generate-video (FAL Lipsync)
3. BrandingStep with logo/frame config
4. ResultStep with video player and download
