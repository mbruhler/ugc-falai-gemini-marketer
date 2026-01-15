'use client';

import { useState, useEffect } from 'react';
import { useApiKeys } from '@/hooks/useApiKeys';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface SettingsStepProps {
  onNext: () => void;
}

export function SettingsStep({ onNext }: SettingsStepProps) {
  const { settings, isLoading, updateSettings } = useApiKeys();
  const [googleApiKey, setGoogleApiKey] = useState('');
  const [falApiKey, setFalApiKey] = useState('');
  const [elevenLabsApiKey, setElevenLabsApiKey] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (settings) {
      setGoogleApiKey(settings.googleApiKey || '');
      setFalApiKey(settings.falApiKey || '');
      setElevenLabsApiKey(settings.elevenLabsApiKey || '');
    }
  }, [settings]);

  const handleSave = () => {
    if (!googleApiKey.trim()) {
      setError('Google AI API Key jest wymagany');
      return;
    }
    if (!falApiKey.trim()) {
      setError('FAL AI API Key jest wymagany');
      return;
    }

    // ElevenLabs is optional but recommended
    
    setError(null);
    updateSettings({
      googleApiKey: googleApiKey.trim(),
      falApiKey: falApiKey.trim(),
      elevenLabsApiKey: elevenLabsApiKey.trim() || undefined,
    });
    onNext();
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            Wczytywanie...
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Konfiguracja API</CardTitle>
        <CardDescription>
          Podaj swoje klucze API, aby korzystac z generatora wideo.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="googleApiKey">Google AI API Key</Label>
          <Input
            id="googleApiKey"
            type="password"
            placeholder="AIza..."
            value={googleApiKey}
            onChange={(e) => setGoogleApiKey(e.target.value)}
          />
          <p className="text-sm text-muted-foreground">
            Pobierz z{' '}
            <a
              href="https://aistudio.google.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              Google AI Studio
            </a>
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="falApiKey">FAL AI API Key</Label>
          <Input
            id="falApiKey"
            type="password"
            placeholder="fal_..."
            value={falApiKey}
            onChange={(e) => setFalApiKey(e.target.value)}
          />
          <p className="text-sm text-muted-foreground">
            Pobierz z{' '}
            <a
              href="https://fal.ai/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              FAL AI
            </a>
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="elevenLabsApiKey">ElevenLabs API Key (Opcjonalne)</Label>
          <Input
            id="elevenLabsApiKey"
            type="password"
            placeholder="sk_..."
            value={elevenLabsApiKey}
            onChange={(e) => setElevenLabsApiKey(e.target.value)}
          />
          <p className="text-sm text-muted-foreground">
            Wymagany dla wysokiej jakości głosu. Pobierz z{' '}
            <a
              href="https://elevenlabs.io/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              ElevenLabs
            </a>
          </p>
        </div>

        {error && (
          <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md">
            {error}
          </div>
        )}

        <Button onClick={handleSave} className="w-full">
          Zapisz i kontynuuj
        </Button>
      </CardContent>
    </Card>
  );
}
