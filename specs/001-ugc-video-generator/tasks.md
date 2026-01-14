# Tasks: UGC Video Generator

**Input**: Design documents from `/specs/001-ugc-video-generator/`
**Prerequisites**: plan.md, spec.md, data-model.md, contracts/api-contracts.md, research.md

**Tests**: Not included - MVP bez testów (per plan.md)

**Organization**: Tasks grouped by user story from spec.md. User stories ordered by priority (P1 first, then P2).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, etc.)
- Paths use Next.js App Router structure per plan.md

---

## Phase 1: Setup (Project Initialization)

**Purpose**: Initialize Next.js project with all dependencies and folder structure

- [x] T001 Initialize Next.js 14 project with TypeScript in repository root using `npx create-next-app@14`
- [x] T002 Install dependencies: `@google/genai`, `@fal-ai/client`, `cheerio`, `uuid` per package.json
- [x] T003 [P] Initialize Shadcn/ui with `npx shadcn@latest init`
- [x] T004 [P] Add Shadcn components: button, input, textarea, select, card, progress, label
- [x] T005 Create folder structure: `src/components/wizard/steps/`, `src/components/shared/`, `src/lib/`, `src/hooks/`, `src/types/`
- [x] T006 Create outputs folder structure: `outputs/brands/`, `outputs/characters/`, `outputs/audio/`, `outputs/videos/`
- [x] T007 Add `.gitignore` entries for `outputs/` and `.env.local`
- [x] T008 Configure `next.config.js` for static file serving from outputs/

**Checkpoint**: Project initialized, dependencies installed, folder structure ready

---

## Phase 2: Foundational (Shared Types & Utilities)

**Purpose**: Core infrastructure that ALL user stories depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T009 [P] Define TypeScript interfaces in `src/types/index.ts`: Settings, Brand, Character, Project, BrandingConfig
- [x] T010 [P] Create localStorage helpers in `src/lib/storage.ts`: get/set/remove for each entity type
- [x] T011 [P] Create utility functions in `src/lib/utils.ts`: generateId(), formatDate(), cn() helper
- [x] T012 Create GoogleGenAI client wrapper in `src/lib/google-ai.ts` with error handling
- [x] T013 Create FAL AI client wrapper in `src/lib/fal-ai.ts` with error handling
- [x] T014 Create Cheerio scraper utilities in `src/lib/scraper.ts` for HTML parsing
- [x] T015 Create useApiKeys hook in `src/hooks/useApiKeys.ts` for settings management
- [x] T016 Create useWizard hook in `src/hooks/useWizard.ts` for step navigation and state
- [x] T017 Create WizardContainer component in `src/components/wizard/WizardContainer.tsx` with step management
- [x] T018 Create Stepper component in `src/components/wizard/Stepper.tsx` for progress indicator
- [x] T019 Create LoadingSpinner component in `src/components/shared/LoadingSpinner.tsx`
- [x] T020 Create root layout in `src/app/layout.tsx` with Tailwind providers
- [x] T021 Create redirect page in `src/app/page.tsx` that redirects to /wizard
- [x] T022 Create wizard page in `src/app/wizard/page.tsx` with WizardContainer

**Checkpoint**: Foundation ready - user story implementation can begin

---

## Phase 3: User Story 1 - Konfiguracja API (Priority: P1) 🎯 MVP

**Goal**: Użytkownik może skonfigurować klucze API (Google AI, FAL AI) i zapisać je lokalnie

**Independent Test**: Wprowadź klucze API → zamknij/otwórz aplikację → klucze nadal zapisane

### Implementation for User Story 1

- [x] T023 [US1] Create SettingsStep component in `src/components/wizard/steps/SettingsStep.tsx` with form for API keys
- [x] T024 [US1] Add validation for API keys (non-empty strings) in SettingsStep
- [x] T025 [US1] Add "Zapisz" button that saves to localStorage via useApiKeys hook
- [x] T026 [US1] Add error message display when keys are missing and user tries to proceed
- [x] T027 [US1] Wire SettingsStep as Step 1 in WizardContainer

**Checkpoint**: User Story 1 complete - API keys can be configured and persisted

---

## Phase 4: User Story 2 - Definiowanie marki (Priority: P1)

**Goal**: Użytkownik wkleja URL strony → system parsuje markę → smart form z auto-fill + edycja

**Independent Test**: Wklej URL strony → formularz częściowo wypełniony → edytuj pola → zapisz

### Implementation for User Story 2

- [x] T028 [P] [US2] Create API route in `src/app/api/parse-brand/route.ts` per contracts/api-contracts.md
- [x] T029 [US2] Implement HTML fetching and Cheerio parsing in parse-brand route
- [x] T030 [US2] Implement Gemini call for brand analysis in parse-brand route
- [x] T031 [US2] Create useBrand hook in `src/hooks/useBrand.ts` for brand state management
- [x] T032 [US2] Create BrandStep component in `src/components/wizard/steps/BrandStep.tsx` with URL input
- [x] T033 [US2] Add smart form in BrandStep with ✓/⚠ indicators for AI-filled vs missing fields
- [x] T034 [US2] Add form validation for required fields (name, tone, products, colors.primary)
- [x] T035 [US2] Add ColorPicker component in `src/components/shared/ColorPicker.tsx` for color selection
- [x] T036 [US2] Add "Parsuj" button with loading state and error handling (retry button)
- [x] T037 [US2] Wire BrandStep as Step 2 in WizardContainer

**Checkpoint**: User Story 2 complete - Brand can be defined via URL parsing + manual editing

---

## Phase 5: User Story 3 - Generowanie postaci (Priority: P1)

**Goal**: Użytkownik opisuje postać tekstowo → AI generuje obraz 9:16 → preview + regenerate

**Independent Test**: Wpisz opis postaci → kliknij Generuj → obraz wyświetlony → kliknij Regeneruj → nowy obraz

### Implementation for User Story 3

- [x] T038 [P] [US3] Create API route in `src/app/api/generate-char/route.ts` per contracts/api-contracts.md
- [x] T039 [US3] Implement Gemini Image generation (gemini-3-pro-image-preview, 9:16) in generate-char route
- [x] T040 [US3] Implement file saving to outputs/characters/{id}.png in generate-char route
- [x] T041 [US3] Create ImagePreview component in `src/components/shared/ImagePreview.tsx`
- [x] T042 [US3] Create CharacterStep component in `src/components/wizard/steps/CharacterStep.tsx` with prompt input
- [x] T043 [US3] Add "Generuj" and "Regeneruj" buttons with loading states in CharacterStep
- [x] T044 [US3] Add error handling with retry button in CharacterStep
- [x] T045 [US3] Wire CharacterStep as Step 3 in WizardContainer

**Checkpoint**: User Story 3 complete - Character can be generated and regenerated

---

## Phase 6: User Story 4 - Generowanie i edycja scenariusza (Priority: P2)

**Goal**: Użytkownik podaje prompt → AI generuje scenariusz (max 50 słów) → edytor z licznikiem

**Independent Test**: Wpisz prompt → scenariusz wygenerowany → edytuj tekst → licznik aktualizuje się

### Implementation for User Story 4

- [x] T046 [P] [US4] Create API route in `src/app/api/generate-script/route.ts` per contracts/api-contracts.md
- [x] T047 [US4] Implement Gemini script generation with brand context in generate-script route
- [x] T048 [US4] Create useProject hook in `src/hooks/useProject.ts` for project state management
- [x] T049 [US4] Create PromptStep component in `src/components/wizard/steps/PromptStep.tsx` with brand context display
- [x] T050 [US4] Add prompt textarea and "Generuj scenariusz" button in PromptStep
- [x] T051 [US4] Create ScriptStep component in `src/components/wizard/steps/ScriptStep.tsx` with editor
- [x] T052 [US4] Add character/word counter in ScriptStep (max 50 words indicator)
- [x] T053 [US4] Add error handling with retry button in PromptStep
- [x] T054 [US4] Wire PromptStep as Step 4 and ScriptStep as Step 5 in WizardContainer

**Checkpoint**: User Story 4 complete - Script can be generated and edited

---

## Phase 7: User Story 5 - Konfiguracja brandingu (Priority: P2)

**Goal**: Użytkownik konfiguruje logo (pozycja, on/off) i ramkę → preview z overlayem

**Independent Test**: Włącz logo → wybierz pozycję → preview pokazuje logo w wybranym miejscu

### Implementation for User Story 5

- [x] T055 [US5] Create BrandingStep component in `src/components/wizard/steps/BrandingStep.tsx`
- [x] T056 [US5] Add toggle for logo visibility in BrandingStep
- [x] T057 [US5] Add select for logo position (4 corners) in BrandingStep
- [x] T058 [US5] Add toggle for frame visibility in BrandingStep
- [x] T059 [US5] Add preview canvas/image with branding overlay in BrandingStep
- [x] T060 [US5] Wire BrandingStep as Step 6 in WizardContainer

**Checkpoint**: User Story 5 complete - Branding can be configured with live preview

---

## Phase 8: User Story 6 - Generowanie i pobieranie wideo (Priority: P1)

**Goal**: Generuj audio (TTS) → generuj video (lip-sync) → odtwarzacz → pobierz MP4

**Independent Test**: Kliknij Generuj wideo → progress widoczny → video gotowe → kliknij Pobierz → plik MP4 pobrany

### Implementation for User Story 6

- [x] T061 [P] [US6] Create API route in `src/app/api/generate-audio/route.ts` per contracts/api-contracts.md
- [x] T062 [P] [US6] Create API route in `src/app/api/generate-video/route.ts` per contracts/api-contracts.md
- [x] T063 [US6] Implement FAL AI F5-TTS call and file saving in generate-audio route
- [x] T064 [US6] Implement FAL AI Sync Lipsync call and file saving in generate-video route
- [x] T065 [US6] Implement branding overlay logic (logo, frame) in generate-video route
- [x] T066 [US6] Create VideoPlayer component in `src/components/shared/VideoPlayer.tsx`
- [x] T067 [US6] Create ResultStep component in `src/components/wizard/steps/ResultStep.tsx`
- [x] T068 [US6] Add progress indicator (audio → video) in ResultStep
- [x] T069 [US6] Add video player and "Pobierz" button in ResultStep
- [x] T070 [US6] Add "Nowy projekt" button that resets wizard to Step 2 in ResultStep
- [x] T071 [US6] Add error handling with retry button in ResultStep
- [x] T072 [US6] Wire ResultStep as Step 7 in WizardContainer

**Checkpoint**: User Story 6 complete - Full video generation pipeline works end-to-end

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Final improvements across all user stories

- [x] T073 [P] Add consistent error message styling across all steps
- [x] T074 [P] Add loading states consistency check across all API calls
- [x] T075 Verify wizard navigation works correctly (forward/back between steps)
- [x] T076 Verify localStorage persistence across page refreshes
- [x] T077 Run quickstart.md validation checklist
- [x] T078 End-to-end test: URL → Brand → Character → Script → Branding → Video → Download

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies - start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 - BLOCKS all user stories
- **Phase 3-8 (User Stories)**: All depend on Phase 2 completion
- **Phase 9 (Polish)**: Depends on all user stories

### User Story Dependencies

```
Phase 2 (Foundational) BLOCKS ALL USER STORIES
         │
         ▼
    ┌────┴────┐
    │  Ready  │
    └────┬────┘
         │
    ┌────┴────────────────────────────────────┐
    │                                          │
    ▼                                          ▼
[US1: API Config] ────────────────────► [US2: Brand] ────► [US3: Character]
    │                                          │                   │
    │ (Settings required for all AI calls)     │                   │
    │                                          ▼                   ▼
    │                                    [US4: Script] ────► [US5: Branding]
    │                                          │                   │
    │                                          └───────┬───────────┘
    │                                                  │
    │                                                  ▼
    └─────────────────────────────────────────► [US6: Video]
```

### Parallel Opportunities

**Phase 2 parallel tasks:**
- T009, T010, T011 (types, storage, utils)

**User Story API routes (can be developed in parallel):**
- T028 (/api/parse-brand)
- T038 (/api/generate-char)
- T046 (/api/generate-script)
- T061, T062 (/api/generate-audio, /api/generate-video)

---

## Parallel Example: API Routes

```bash
# All API routes can be developed in parallel:
Task: "T028 Create API route in src/app/api/parse-brand/route.ts"
Task: "T038 Create API route in src/app/api/generate-char/route.ts"
Task: "T046 Create API route in src/app/api/generate-script/route.ts"
Task: "T061 Create API route in src/app/api/generate-audio/route.ts"
Task: "T062 Create API route in src/app/api/generate-video/route.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1 (API Config)
4. **STOP and VALIDATE**: Can save/load API keys
5. Proceed to next stories

### Incremental Delivery (Recommended)

1. **Setup + Foundational** → Foundation ready
2. **US1 (API Config)** → Can configure keys
3. **US2 (Brand)** → Can define brands from URLs
4. **US3 (Character)** → Can generate characters
5. **US4 (Script)** → Can generate/edit scripts
6. **US5 (Branding)** → Can configure branding
7. **US6 (Video)** → Full pipeline complete!
8. **Polish** → Production ready

### Full Flow After All Stories

```
User opens app
  → Step 1: Enter API keys (US1)
  → Step 2: Paste URL, smart form fills (US2)
  → Step 3: Describe character, generate image (US3)
  → Step 4: Write prompt, generate script (US4)
  → Step 5: Edit script with character counter (US4)
  → Step 6: Configure logo/frame, preview (US5)
  → Step 7: Generate video, download MP4 (US6)
```

---

## Notes

- All API routes handle errors with retry pattern (per spec clarification)
- API keys passed from client to API routes (not stored server-side)
- Files saved to outputs/ folder (not IndexedDB)
- Video format: 9:16 vertical (1080x1920), 3-5 seconds
- No tests in MVP (to be added later per plan.md)
