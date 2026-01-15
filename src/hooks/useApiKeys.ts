'use client';

import { useState, useEffect, useCallback } from 'react';
import { Settings } from '@/types';
import { getSettings, setSettings as saveSettings } from '@/lib/storage';

export function useApiKeys() {
  const [settings, setSettingsState] = useState<Settings | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = getSettings();
    setSettingsState(stored);
    setIsLoading(false);
  }, []);

  const updateSettings = useCallback((newSettings: Settings) => {
    saveSettings(newSettings);
    setSettingsState(newSettings);
  }, []);

  const hasValidKeys = useCallback(() => {
    return !!(settings?.googleApiKey && settings?.falApiKey);
  }, [settings]);

  const getGoogleApiKey = useCallback(() => {
    return settings?.googleApiKey || '';
  }, [settings]);

  const getFalApiKey = useCallback(() => {
    return settings?.falApiKey || '';
  }, [settings]);

  const getElevenLabsApiKey = useCallback(() => {
    return settings?.elevenLabsApiKey || '';
  }, [settings]);

  return {
    settings,
    isLoading,
    updateSettings,
    hasValidKeys,
    getGoogleApiKey,
    getFalApiKey,
    getElevenLabsApiKey,
  };
}
