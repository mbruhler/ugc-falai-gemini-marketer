# Research: UGC Video Generator

**Date**: 2026-01-14
**Feature**: 001-ugc-video-generator

## Technology Decisions

### 1. AI Image Generation

**Decision**: Google Gemini 3 Pro Image (`gemini-3-pro-image-preview`)

**Rationale**:
- Natywne generowanie obrazów przez @google/genai SDK
- Wsparcie dla character consistency (do 14 reference images)
- Format 9:16 (vertical) wspierany
- Jeden provider dla tekstu i obrazów = prostszy billing

**Alternatives Considered**:
- nano-banana MCP → odrzucone, użytkownik chce bezpośrednią integrację przez kod
- Imagen 4 (`imagen-4.0-generate-001`) → backup option, dedykowany do obrazów
- DALL-E 3 → wymaga osobnego OpenAI API key

**SDK Usage**:
```typescript
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey });
// For image generation use gemini-3-pro-image-preview model
```

### 2. Text-to-Speech (TTS)

**Decision**: FAL AI F5-TTS (`fal-ai/f5-tts`)

**Rationale**:
- Dostępny przez FAL AI (jeden provider dla TTS + video)
- Wsparcie dla reference audio
- Dobra jakość dla krótkich form (3-5 sekund)

**Alternatives Considered**:
- ElevenLabs → lepsza jakość, ale osobny API key
- OpenAI TTS → prostszy, ale mniej naturalny
- Dia TTS (`fal-ai/dia-tts`) → alternatywa w FAL AI z emotion control

### 3. Lip-Sync Video Generation

**Decision**: FAL AI Sync Lipsync 2.0 (`fal-ai/sync-lipsync`)

**Rationale**:
- Specjalizowany model do lip-sync
- Wejście: obraz + audio → wyjście: wideo z zsynchronizowanymi ustami
- Wysokiej jakości wyniki dla talking head content

**Alternatives Considered**:
- LatentSync (`fal-ai/latentsync`) → ByteDance model, wspiera anime
- MuseTalk (`fal-ai/musetalk`) → real-time, może być szybszy
- Hedra → osobny provider, więcej integracji

### 4. Script Generation (LLM)

**Decision**: Google Gemini 3 Pro Preview (`gemini-3-pro-preview`)

**Rationale**:
- Użytkownik explicite wybrał ten model
- Dobry w kreatywnym pisaniu
- Ten sam provider co obrazy = jeden API key

**SDK Usage**:
```typescript
const response = await ai.models.generateContent({
  model: 'gemini-3-pro-preview',
  contents: prompt,
});
```

### 5. Web Scraping

**Decision**: Cheerio

**Rationale**:
- Lekka biblioteka do parsowania HTML
- Nie wymaga headless browser
- Wystarczająca dla statycznych stron
- Server-side (Next.js API routes)

**Alternatives Considered**:
- Puppeteer → overkill dla prostego scrapingu, ciężki
- Playwright → podobnie, zbyt ciężki
- node-fetch + regex → mniej niezawodne

### 6. UI Framework

**Decision**: Shadcn/ui + Tailwind CSS

**Rationale**:
- Użytkownik explicite wybrał
- Gotowe komponenty (button, input, select, card, progress)
- Dobra integracja z Next.js
- Customizowalne, nie wymaga dużej stylizacji

### 7. Storage Strategy

**Decision**: localStorage + local files (outputs/)

**Rationale**:
- MVP bez potrzeby bazy danych
- Proste, szybkie do implementacji
- Użytkownik explicite wybrał pliki na dysku zamiast IndexedDB

**Data Distribution**:
- `localStorage`: Settings, Brand metadata, Character metadata, Project metadata
- `outputs/`: Logo images, Character images, Audio files, Video files

## API Integration Patterns

### Google GenAI (@google/genai)

```typescript
// Initialize
const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_API_KEY });

// Text generation
const textResponse = await ai.models.generateContent({
  model: 'gemini-3-pro-preview',
  contents: 'Generate script...',
});

// Image generation
const imageResponse = await ai.models.generateImages({
  model: 'gemini-3-pro-image-preview',
  prompt: 'Professional woman...',
  config: {
    numberOfImages: 1,
    aspectRatio: '9:16',
    personGeneration: 'allow_adult',
  },
});
```

### FAL AI (@fal-ai/client)

```typescript
import * as fal from '@fal-ai/client';

// Configure
fal.config({ credentials: process.env.FAL_API_KEY });

// TTS
const audioResult = await fal.run('fal-ai/f5-tts', {
  input: {
    gen_text: script,
    // reference audio optional
  },
});

// Lip-sync
const videoResult = await fal.run('fal-ai/sync-lipsync', {
  input: {
    video_url: characterImageUrl, // or base64
    audio_url: audioUrl,
  },
});
```

## Unresolved Items

Wszystkie NEEDS CLARIFICATION zostały rozwiązane podczas brainstormingu:

| Item | Resolution |
|------|------------|
| Framework frontend | Next.js 14 |
| Persystencja danych | localStorage + outputs/ folder |
| Kreacja postaci | Prompt-based (Gemini Image) |
| Długość wideo | 3-5 sekund |
| Parsowanie marki | Pełne (logo, kolory, produkty, wartości, ton) |
| Obsługa scenariusza | Generacja → edycja przez użytkownika |
| Audio/głos | Lip-sync z TTS |
| Provider lip-sync | FAL AI |
| Provider TTS | FAL AI |
| User flow | Linear wizard (7 kroków) |
| Branding w wideo | Konfigurowalne (pozycja logo, ramka) |
| API keys | Użytkownik podaje własne |
| Format wideo | 9:16 vertical (1080x1920) |
| LLM dla scenariuszy | Gemini 3 Pro Preview |
| Obsługa błędów | Komunikat + "Spróbuj ponownie" |
