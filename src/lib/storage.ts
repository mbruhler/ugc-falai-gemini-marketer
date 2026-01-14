import { Settings, Brand, Character, Project } from '@/types';

const STORAGE_KEYS = {
  settings: 'ugc-settings',
  brand: 'ugc-brand',
  character: 'ugc-character',
  project: 'ugc-project',
} as const;

// Generic helpers
function getItem<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  const item = localStorage.getItem(key);
  if (!item) return null;
  try {
    return JSON.parse(item) as T;
  } catch {
    return null;
  }
}

function setItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(value));
}

function removeItem(key: string): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(key);
}

// Settings
export function getSettings(): Settings | null {
  return getItem<Settings>(STORAGE_KEYS.settings);
}

export function setSettings(settings: Settings): void {
  setItem(STORAGE_KEYS.settings, settings);
}

export function removeSettings(): void {
  removeItem(STORAGE_KEYS.settings);
}

// Brand
export function getBrand(): Brand | null {
  return getItem<Brand>(STORAGE_KEYS.brand);
}

export function setBrand(brand: Brand): void {
  setItem(STORAGE_KEYS.brand, brand);
}

export function removeBrand(): void {
  removeItem(STORAGE_KEYS.brand);
}

// Character
export function getCharacter(): Character | null {
  return getItem<Character>(STORAGE_KEYS.character);
}

export function setCharacter(character: Character): void {
  setItem(STORAGE_KEYS.character, character);
}

export function removeCharacter(): void {
  removeItem(STORAGE_KEYS.character);
}

// Project
export function getProject(): Project | null {
  return getItem<Project>(STORAGE_KEYS.project);
}

export function setProject(project: Project): void {
  setItem(STORAGE_KEYS.project, project);
}

export function removeProject(): void {
  removeItem(STORAGE_KEYS.project);
}

// Clear all session data (for new project)
export function clearSessionData(): void {
  removeBrand();
  removeCharacter();
  removeProject();
}
