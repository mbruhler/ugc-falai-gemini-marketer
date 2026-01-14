# Quickstart: UGC Video Generator

**Date**: 2026-01-14
**Feature**: 001-ugc-video-generator

## Prerequisites

1. **Node.js** 18+ installed
2. **API Keys** (user provides their own):
   - Google AI API Key (Gemini) - get from [Google AI Studio](https://aistudio.google.com/)
   - FAL AI API Key - get from [FAL AI](https://fal.ai/)

## Setup

### 1. Initialize Project

```bash
# Create Next.js app
npx create-next-app@14 ugc-marketer --typescript --tailwind --eslint --app --src-dir

cd ugc-marketer
```

### 2. Install Dependencies

```bash
npm install @google/genai @fal-ai/client cheerio uuid
npm install -D @types/uuid
```

### 3. Initialize Shadcn/ui

```bash
npx shadcn@latest init

# Add required components
npx shadcn@latest add button input textarea select card progress label
```

### 4. Create Folder Structure

```bash
mkdir -p outputs/brands outputs/characters outputs/audio outputs/videos
mkdir -p src/components/wizard/steps src/components/shared
mkdir -p src/lib src/hooks src/types
```

### 5. Configure Environment

Create `.env.local`:
```env
# Optional: Default API keys for development
# Users will provide their own in the app
GOOGLE_API_KEY=
FAL_API_KEY=
```

Add to `.gitignore`:
```
outputs/
.env.local
```

### 6. Configure Next.js for Static Files

Update `next.config.js`:
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable static file serving from outputs/
  async rewrites() {
    return [
      {
        source: '/outputs/:path*',
        destination: '/api/files/:path*',
      },
    ];
  },
};

module.exports = nextConfig;
```

## Running the Application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Development Flow

1. **Start with types** (`src/types/index.ts`) - define Brand, Character, Project, Settings
2. **Build storage layer** (`src/lib/storage.ts`) - localStorage helpers
3. **Create API clients** (`src/lib/google-ai.ts`, `src/lib/fal-ai.ts`)
4. **Build wizard UI** - WizardContainer, Stepper, Steps
5. **Implement API routes** - one by one following the wizard flow
6. **Test end-to-end** - complete flow from URL to video download

## Key Files to Create First

```
src/types/index.ts          # TypeScript interfaces
src/lib/storage.ts          # localStorage CRUD
src/lib/google-ai.ts        # Gemini client
src/lib/fal-ai.ts           # FAL AI client
src/hooks/useWizard.ts      # Wizard state
src/app/wizard/page.tsx     # Main wizard page
```

## Verification Checklist

- [ ] `npm run dev` starts without errors
- [ ] Shadcn components render correctly
- [ ] outputs/ folder writable
- [ ] API routes respond (even with mock data)
- [ ] localStorage persists across page reloads
