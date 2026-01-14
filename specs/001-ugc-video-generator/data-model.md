# Data Model: UGC Video Generator

**Date**: 2026-01-14
**Feature**: 001-ugc-video-generator

## Entities

### Settings

Konfiguracja aplikacji przechowywana w localStorage.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| googleApiKey | string | Yes | Google AI API Key (Gemini) |
| falApiKey | string | Yes | FAL AI API Key |

**Storage Key**: `ugc-settings`

**Validation**:
- Oba klucze wymagane przed przejściem z kroku Settings
- Format: niepusty string

---

### Brand

Reprezentuje markę/firmę. Przechowywana w localStorage.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| id | string | Yes | UUID, generowane automatycznie |
| url | string | Yes | URL strony źródłowej |
| name | string | Yes | Nazwa firmy/marki |
| logoPath | string | No | Ścieżka do pliku logo (outputs/brands/{id}/logo.png) |
| colors.primary | string | Yes | Kolor główny (hex) |
| colors.secondary | string | No | Kolor drugorzędny (hex) |
| colors.accent | string | No | Kolor akcentowy (hex) |
| fonts.heading | string | No | Font nagłówków |
| fonts.body | string | No | Font treści |
| tone | enum | Yes | Ton komunikacji: 'formal' \| 'casual' \| 'friendly' \| 'professional' |
| tagline | string | No | Slogan/tagline marki |
| products | string[] | Yes | Lista produktów/usług (min 1) |
| targetAudience | string | No | Opis grupy docelowej |
| values | string[] | No | Wartości marki |
| createdAt | number | Yes | Timestamp utworzenia |

**Storage Key**: `ugc-brand`

**Validation**:
- `name` wymagane, niepusty string
- `tone` musi być jedną z dozwolonych wartości
- `products` musi zawierać minimum 1 element
- `colors.primary` musi być valid hex color

**State Indicators**:
- Pola wypełnione przez AI: oznaczone ✓
- Pola wymagające uzupełnienia: oznaczone ⚠

---

### Character

Reprezentuje wygenerowaną postać AI. Przechowywana w localStorage.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| id | string | Yes | UUID, generowane automatycznie |
| brandId | string | Yes | Referencja do Brand.id |
| prompt | string | Yes | Prompt użyty do generacji |
| imagePath | string | Yes | Ścieżka do pliku obrazu (outputs/characters/{id}.png) |
| createdAt | number | Yes | Timestamp utworzenia |

**Storage Key**: `ugc-character`

**Relationships**:
- Belongs to: Brand (1:1 w ramach sesji)

**File Storage**:
- Format: PNG
- Rozmiar: 1080x1920 (9:16 vertical)
- Lokalizacja: `outputs/characters/{id}.png`

---

### Project

Reprezentuje pojedynczy projekt wideo. Przechowywana w localStorage.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| id | string | Yes | UUID, generowane automatycznie |
| brandId | string | Yes | Referencja do Brand.id |
| characterId | string | Yes | Referencja do Character.id |
| userPrompt | string | Yes | Prompt użytkownika opisujący co reklamować |
| generatedScript | string | Yes | Scenariusz wygenerowany przez AI |
| editedScript | string | Yes | Scenariusz po edycji użytkownika |
| audioPath | string | No | Ścieżka do audio (outputs/audio/{id}.mp3) |
| videoPath | string | No | Ścieżka do wideo (outputs/videos/{id}.mp4) |
| brandingConfig.showLogo | boolean | Yes | Czy wyświetlać logo |
| brandingConfig.logoPosition | enum | Yes | Pozycja: 'top-left' \| 'top-right' \| 'bottom-left' \| 'bottom-right' |
| brandingConfig.showFrame | boolean | Yes | Czy wyświetlać ramkę |
| brandingConfig.frameColor | string | No | Kolor ramki (hex) |
| status | enum | Yes | Status projektu |
| createdAt | number | Yes | Timestamp utworzenia |

**Storage Key**: `ugc-project`

**Status Values**:
- `draft` - projekt rozpoczęty
- `script-ready` - scenariusz gotowy (edytowany)
- `audio-ready` - audio wygenerowane
- `video-ready` - wideo gotowe do pobrania

**Relationships**:
- Belongs to: Brand (many:1)
- Belongs to: Character (many:1)

**File Storage**:
- Audio: `outputs/audio/{id}.mp3`
- Video: `outputs/videos/{id}.mp4` (1080x1920, 3-5 sek)

---

## Storage Schema

### localStorage Keys

| Key | Entity | Format |
|-----|--------|--------|
| `ugc-settings` | Settings | JSON object |
| `ugc-brand` | Brand | JSON object (current session) |
| `ugc-character` | Character | JSON object (current session) |
| `ugc-project` | Project | JSON object (current session) |

### File System Structure

```
outputs/
├── brands/
│   └── {brandId}/
│       └── logo.png          # Brand logo (downloaded/extracted)
├── characters/
│   └── {characterId}.png     # Generated character image (9:16)
├── audio/
│   └── {projectId}.mp3       # TTS audio file
└── videos/
    └── {projectId}.mp4       # Final video with lip-sync
```

---

## Entity Lifecycle

### Wizard Flow → Entity Creation

```
Step 1: Settings     → Settings entity created/updated
Step 2: Brand        → Brand entity created
Step 3: Character    → Character entity created
Step 4: Prompt       → Project entity created (status: draft)
Step 5: Script       → Project updated (status: script-ready)
Step 6: Branding     → Project updated (brandingConfig)
Step 7: Result       → Project updated (status: audio-ready → video-ready)
```

### State Transitions: Project

```
draft → script-ready → audio-ready → video-ready
  │                        │              │
  │                        │              └── Video downloaded
  │                        └── Audio generated
  └── Script edited and confirmed
```
