'use client';

import { useState, useEffect, useCallback } from 'react';
import { Brand, BrandTone } from '@/types';
import { getBrand, setBrand as saveBrand, removeBrand } from '@/lib/storage';
import { generateId } from '@/lib/utils';

export interface BrandFormData {
  url: string;
  name: string;
  logoPath?: string;
  primaryColor: string;
  secondaryColor?: string;
  accentColor?: string;
  tone: BrandTone;
  tagline?: string;
  products: string[];
  targetAudience?: string;
  values?: string[];
}

export function useBrand() {
  const [brand, setBrandState] = useState<Brand | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = getBrand();
    setBrandState(stored);
    setIsLoading(false);
  }, []);

  const createBrand = useCallback((data: BrandFormData): Brand => {
    const newBrand: Brand = {
      id: generateId(),
      url: data.url,
      name: data.name,
      logoPath: data.logoPath,
      colors: {
        primary: data.primaryColor,
        secondary: data.secondaryColor,
        accent: data.accentColor,
      },
      tone: data.tone,
      tagline: data.tagline,
      products: data.products,
      targetAudience: data.targetAudience,
      values: data.values,
      createdAt: Date.now(),
    };

    saveBrand(newBrand);
    setBrandState(newBrand);
    return newBrand;
  }, []);

  const updateBrand = useCallback((updates: Partial<BrandFormData>) => {
    if (!brand) return null;

    const updatedBrand: Brand = {
      ...brand,
      name: updates.name ?? brand.name,
      url: updates.url ?? brand.url,
      logoPath: updates.logoPath ?? brand.logoPath,
      colors: {
        primary: updates.primaryColor ?? brand.colors.primary,
        secondary: updates.secondaryColor ?? brand.colors.secondary,
        accent: updates.accentColor ?? brand.colors.accent,
      },
      tone: updates.tone ?? brand.tone,
      tagline: updates.tagline ?? brand.tagline,
      products: updates.products ?? brand.products,
      targetAudience: updates.targetAudience ?? brand.targetAudience,
      values: updates.values ?? brand.values,
    };

    saveBrand(updatedBrand);
    setBrandState(updatedBrand);
    return updatedBrand;
  }, [brand]);

  const clearBrand = useCallback(() => {
    removeBrand();
    setBrandState(null);
  }, []);

  return {
    brand,
    isLoading,
    createBrand,
    updateBrand,
    clearBrand,
  };
}
