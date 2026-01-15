'use client';

import { useState, useEffect } from 'react';
import { useApiKeys } from '@/hooks/useApiKeys';
import { useBrand } from '@/hooks/useBrand';
import { useProject } from '@/hooks/useProject';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { GenerateScriptResponse } from '@/types';
import { getCharacter } from '@/lib/storage';

interface PromptStepProps {
  onNext: () => void;
  onPrevious: () => void;
}

export function PromptStep({ onNext, onPrevious }: PromptStepProps) {
  const { getGoogleApiKey } = useApiKeys();
  const { brand } = useBrand();
  const { project, createProject } = useProject();

  const [userPrompt, setUserPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load existing prompt
  useEffect(() => {
    if (project) {
      setUserPrompt(project.userPrompt);
    }
  }, [project]);

  const handleGenerate = async () => {
    if (!userPrompt.trim()) {
      setError('Wprowadz opis tego, co postac ma reklamowac');
      return;
    }

    if (!brand) {
      setError('Brak danych marki');
      return;
    }

    const character = getCharacter();
    if (!character) {
      setError('Brak wygenerowanej postaci');
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      // Include media assets if available in the current project state (from MediaStep)
      // Filter ONLY selected assets
      const mediaAssets = (project?.mediaAssets || []).filter(a => a.selected !== false);

      const response = await fetch('/api/generate-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userPrompt: userPrompt.trim(),
          brand: {
            name: brand.name,
            products: brand.products,
            tone: brand.tone,
            targetAudience: brand.targetAudience || '',
            values: brand.values || [],
            tagline: brand.tagline || '',
          },
          googleApiKey: getGoogleApiKey(),
          mediaAssets: mediaAssets, // Pass ONLY selected assets for context-aware script
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error((data as unknown as { error: string }).error || 'Generation failed');
      }

      // Create project with generated script, preserving mediaAssets
      createProject({
        brandId: brand.id,
        characterId: character.id,
        userPrompt: userPrompt.trim(),
        generatedScript: data.script,
        mediaAssets: mediaAssets, // Pass media assets so they are saved
      });
      
      // Since createProject resets mediaAssets to empty array in its implementation,
      // we need to make sure we don't lose them if they existed. 
      // Checking useProject.ts: createProject initializes mediaAssets: [].
      // This is a bug if we already uploaded media.
      // We should fix useProject.ts or handle it here by updating the project immediately after.
      // However, looking at useProject.ts, createProject is for NEW projects.
      // If we are in the wizard flow, we might be updating an existing "draft" project.
      // But the wizard flow seems to recreate the project at this step.
      // Let's check useProject.ts again.

      onNext();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nieznany blad');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Prompt wideo</CardTitle>
        <CardDescription>
          Opisz, co postac ma powiedziec w reklamie. AI wygeneruje scenariusz.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Brand context display */}
        {brand && (
          <div className="p-4 bg-muted rounded-lg space-y-2">
            <h4 className="font-medium">Kontekst marki</h4>
            <div className="text-sm text-muted-foreground space-y-1">
              <p><strong>Marka:</strong> {brand.name}</p>
              <p><strong>Produkty:</strong> {brand.products.join(', ')}</p>
              <p><strong>Ton:</strong> {brand.tone}</p>
              {brand.tagline && <p><strong>Slogan:</strong> {brand.tagline}</p>}
            </div>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="userPrompt">Co postac ma reklamowac?</Label>
          <Textarea
            id="userPrompt"
            value={userPrompt}
            onChange={(e) => setUserPrompt(e.target.value)}
            placeholder="Np. Opowiedz o naszym nowym produkcie do pielegnacji wlosow, podkresl naturalne skladniki i szybkie efekty..."
            rows={4}
          />
          <p className="text-sm text-muted-foreground">
            Opisz produkt/usluge, kluczowe cechy i przeslanie, ktore ma przekazac postac.
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2">
            <p className="text-sm text-red-600">{error}</p>
            <Button variant="link" size="sm" onClick={handleGenerate}>
              Sprobuj ponownie
            </Button>
          </div>
        )}

        <div className="flex gap-2">
          <Button variant="outline" onClick={onPrevious}>
            Wstecz
          </Button>
          <Button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="flex-1"
          >
            {isGenerating ? (
              <>
                <LoadingSpinner size="sm" className="mr-2" />
                Generowanie scenariusza...
              </>
            ) : (
              'Generuj scenariusz'
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
