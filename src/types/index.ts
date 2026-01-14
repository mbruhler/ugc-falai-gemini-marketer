// Settings - API configuration stored in localStorage
export interface Settings {
  googleApiKey: string;
  falApiKey: string;
}

// Brand tone options
export type BrandTone = 'formal' | 'casual' | 'friendly' | 'professional';

// Brand - Company/brand information
export interface Brand {
  id: string;
  url: string;
  name: string;
  logoPath?: string;
  colors: {
    primary: string;
    secondary?: string;
    accent?: string;
  };
  fonts?: {
    heading?: string;
    body?: string;
  };
  tone: BrandTone;
  tagline?: string;
  products: string[];
  targetAudience?: string;
  values?: string[];
  createdAt: number;
}

// Character - AI generated character
export interface Character {
  id: string;
  brandId: string;
  prompt: string;
  imagePath: string;
  createdAt: number;
}

// Logo position options
export type LogoPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

// Branding configuration for video
export interface BrandingConfig {
  showLogo: boolean;
  logoPosition: LogoPosition;
  showFrame: boolean;
  frameColor?: string;
}

// Project status
export type ProjectStatus = 'draft' | 'script-ready' | 'video-ready';

// Project - Video project
export interface Project {
  id: string;
  brandId: string;
  characterId: string;
  userPrompt: string;
  generatedScript: string;
  editedScript: string;
  videoPath?: string;
  brandingConfig: BrandingConfig;
  status: ProjectStatus;
  createdAt: number;
}

// Wizard step names
export type WizardStep =
  | 'settings'
  | 'brand'
  | 'character'
  | 'prompt'
  | 'script'
  | 'branding'
  | 'result';

// API Response types
export interface ParseBrandResponse {
  brand: {
    name: string | null;
    logoUrl: string | null;
    colors: {
      primary: string | null;
      secondary: string | null;
      accent: string | null;
    };
    fonts: {
      heading: string | null;
      body: string | null;
    };
    tone: BrandTone | null;
    tagline: string | null;
    products: string[];
    targetAudience: string | null;
    values: string[];
  };
  fieldsFound: string[];
  fieldsMissing: string[];
}

export interface GenerateCharResponse {
  characterId: string;
  imagePath: string;
  imageBase64: string;
}

export interface GenerateScriptResponse {
  script: string;
  wordCount: number;
}

export interface GenerateVideoResponse {
  videoPath: string;
  videoUrl: string;
  durationSeconds: number;
}

export interface ApiError {
  error: string;
  details?: string;
}
