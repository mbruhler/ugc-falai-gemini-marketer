'use client';

import { useState, useEffect } from 'react';
import { useApiKeys } from '@/hooks/useApiKeys';
import { useBrand } from '@/hooks/useBrand';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ImagePreview } from '@/components/shared/ImagePreview';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { Character, GenerateCharResponse } from '@/types';
import { getCharacter, setCharacter } from '@/lib/storage';

interface CharacterStepProps {
  onNext: () => void;
  onPrevious: () => void;
}

export function CharacterStep({ onNext, onPrevious }: CharacterStepProps) {
  const { getGoogleApiKey } = useApiKeys();
  const { brand } = useBrand();

  const [prompt, setPrompt] = useState('');
  const [character, setCharacterState] = useState<Character | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load existing character
  useEffect(() => {
    const stored = getCharacter();
    if (stored) {
      setCharacterState(stored);
      setPrompt(stored.prompt);
    }
  }, []);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError('Wprowadz opis postaci');
      return;
    }

    if (!brand) {
      setError('Najpierw zdefiniuj marke');
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const response = await fetch('/api/generate-char', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt.trim(),
          brandContext: {
            tone: brand.tone,
            targetAudience: brand.targetAudience || '',
            values: brand.values || [],
          },
          googleApiKey: getGoogleApiKey(),
        }),
      });

      const data: GenerateCharResponse = await response.json();

      if (!response.ok) {
        throw new Error((data as unknown as { error: string }).error || 'Generation failed');
      }

      // Save character to localStorage
      const newCharacter: Character = {
        id: data.characterId,
        brandId: brand.id,
        prompt: prompt.trim(),
        imagePath: data.imagePath,
        createdAt: Date.now(),
      };

      setCharacter(newCharacter);
      setCharacterState(newCharacter);
      setImageBase64(data.imageBase64);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nieznany blad');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleContinue = () => {
    if (!character) {
      setError('Najpierw wygeneruj postac');
      return;
    }
    onNext();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Generowanie postaci</CardTitle>
        <CardDescription>
          Opisz postac, ktora bedzie wystepowac w Twoim wideo reklamowym.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="prompt">Opis postaci</Label>
          <Textarea
            id="prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Np. Mloda kobieta w wieku 25-30 lat, usmiechnieta, profesjonalny wyglad, jasne wlosy..."
            rows={4}
          />
          <p className="text-sm text-muted-foreground">
            Opisz wyglad, wiek, styl i cechy postaci, ktora bedzie reklamowac Twoj produkt.
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            onClick={handleGenerate}
            disabled={isGenerating}
            variant="secondary"
          >
            {isGenerating ? (
              <>
                <LoadingSpinner size="sm" className="mr-2" />
                Generowanie...
              </>
            ) : character ? (
              'Regeneruj'
            ) : (
              'Generuj'
            )}
          </Button>
        </div>

        {error && (
          <div className="flex items-center gap-2">
            <p className="text-sm text-red-600">{error}</p>
            <Button variant="link" size="sm" onClick={handleGenerate}>
              Sprobuj ponownie
            </Button>
          </div>
        )}

        {(imageBase64 || character) && (
          <div className="space-y-2">
            <Label>Podglad postaci</Label>
            <div className="max-w-xs mx-auto">
              <ImagePreview
                src={imageBase64 || `/${character?.imagePath}`}
                alt="Generated character"
                aspectRatio="9:16"
              />
            </div>
          </div>
        )}

        <div className="flex gap-2">
          <Button variant="outline" onClick={onPrevious}>
            Wstecz
          </Button>
          <Button
            onClick={handleContinue}
            disabled={!character}
            className="flex-1"
          >
            Dalej
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
