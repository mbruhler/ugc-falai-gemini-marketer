# API Contracts: UGC Video Generator

**Date**: 2026-01-14
**Feature**: 001-ugc-video-generator

## Overview

Wszystkie API routes są Next.js API Routes (App Router) dostępne pod `/api/*`.
Komunikacja: JSON over HTTP POST.
Błędy zwracane z odpowiednim HTTP status code i strukturą `{ error: string, details?: string }`.

---

## POST /api/parse-brand

Parsuje stronę internetową i wyciąga informacje o marce.

### Request

```typescript
interface ParseBrandRequest {
  url: string;  // URL strony do sparsowania
  googleApiKey: string;  // API key do Gemini (przekazywany z klienta)
}
```

### Response (200 OK)

```typescript
interface ParseBrandResponse {
  brand: {
    name: string | null;
    logoUrl: string | null;  // URL do logo (do pobrania osobno)
    colors: {
      primary: string | null;
      secondary: string | null;
      accent: string | null;
    };
    fonts: {
      heading: string | null;
      body: string | null;
    };
    tone: 'formal' | 'casual' | 'friendly' | 'professional' | null;
    tagline: string | null;
    products: string[];
    targetAudience: string | null;
    values: string[];
  };
  fieldsFound: string[];  // Lista pól wypełnionych przez AI
  fieldsMissing: string[];  // Lista pól wymagających uzupełnienia
}
```

### Response (400 Bad Request)

```typescript
interface ErrorResponse {
  error: string;  // "Invalid URL" | "Failed to fetch page"
  details?: string;
}
```

### Response (500 Internal Server Error)

```typescript
interface ErrorResponse {
  error: string;  // "AI parsing failed"
  details?: string;
}
```

---

## POST /api/generate-char

Generuje obraz postaci na podstawie promptu.

### Request

```typescript
interface GenerateCharRequest {
  prompt: string;  // Opis postaci
  brandContext: {
    tone: string;
    targetAudience: string;
    values: string[];
  };
  googleApiKey: string;
}
```

### Response (200 OK)

```typescript
interface GenerateCharResponse {
  characterId: string;  // UUID wygenerowanej postaci
  imagePath: string;  // Względna ścieżka: "outputs/characters/{id}.png"
  imageBase64: string;  // Base64 encoded image dla preview
}
```

### Response (400/500)

```typescript
interface ErrorResponse {
  error: string;  // "Generation failed" | "Invalid prompt"
  details?: string;
}
```

---

## POST /api/generate-script

Generuje scenariusz reklamowy.

### Request

```typescript
interface GenerateScriptRequest {
  userPrompt: string;  // Co postać ma reklamować
  brand: {
    name: string;
    products: string[];
    tone: string;
    targetAudience: string;
    values: string[];
    tagline: string;
  };
  googleApiKey: string;
}
```

### Response (200 OK)

```typescript
interface GenerateScriptResponse {
  script: string;  // Wygenerowany scenariusz (max 50 słów)
  wordCount: number;
}
```

### Response (400/500)

```typescript
interface ErrorResponse {
  error: string;
  details?: string;
}
```

---

## POST /api/generate-audio

Generuje audio z tekstu (TTS).

### Request

```typescript
interface GenerateAudioRequest {
  script: string;  // Tekst do przeczytania
  projectId: string;
  falApiKey: string;
}
```

### Response (200 OK)

```typescript
interface GenerateAudioResponse {
  audioPath: string;  // "outputs/audio/{projectId}.mp3"
  durationSeconds: number;
}
```

### Response (400/500)

```typescript
interface ErrorResponse {
  error: string;  // "TTS generation failed"
  details?: string;
}
```

---

## POST /api/generate-video

Generuje wideo z lip-sync.

### Request

```typescript
interface GenerateVideoRequest {
  characterImagePath: string;  // Ścieżka do obrazu postaci
  audioPath: string;  // Ścieżka do pliku audio
  brandingConfig: {
    showLogo: boolean;
    logoPosition: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
    logoPath?: string;
    showFrame: boolean;
    frameColor?: string;
  };
  projectId: string;
  falApiKey: string;
}
```

### Response (200 OK)

```typescript
interface GenerateVideoResponse {
  videoPath: string;  // "outputs/videos/{projectId}.mp4"
  durationSeconds: number;
}
```

### Response (400/500)

```typescript
interface ErrorResponse {
  error: string;  // "Video generation failed" | "Lip-sync failed"
  details?: string;
}
```

---

## Common Error Handling

Wszystkie endpointy stosują jednolity format błędów:

| HTTP Status | Meaning | Example |
|-------------|---------|---------|
| 400 | Bad Request (invalid input) | Missing required field |
| 401 | Unauthorized (API key issue) | Invalid or expired API key |
| 500 | Internal Server Error | External API failure |
| 503 | Service Unavailable | External service down |

### Retry Strategy (Client-side)

- Na błąd 500/503: wyświetl komunikat z przyciskiem "Spróbuj ponownie"
- Na błąd 401: sugeruj sprawdzenie kluczy API w ustawieniach
- Na błąd 400: wyświetl szczegóły błędu walidacji

---

## File Serving

Wygenerowane pliki są serwowane statycznie przez Next.js z folderu `outputs/`.

### GET /outputs/brands/{brandId}/logo.png
### GET /outputs/characters/{characterId}.png
### GET /outputs/audio/{projectId}.mp3
### GET /outputs/videos/{projectId}.mp4

Konfiguracja w `next.config.js`:
```javascript
// outputs/ as static file serving or use API route for file download
```
