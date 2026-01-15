'use client';

import { useState, useEffect } from 'react';
import { useProject } from '@/hooks/useProject';
import { useApiKeys } from '@/hooks/useApiKeys';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { countWords } from '@/lib/utils';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { Mic } from 'lucide-react';

interface ScriptStepProps {
  onNext: () => void;
  onPrevious: () => void;
}

const MAX_WORDS = 999999;

export function ScriptStep({ onNext, onPrevious }: ScriptStepProps) {
  const { project, updateProject } = useProject();
  const { getElevenLabsApiKey } = useApiKeys();
  const [script, setScript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  // Load existing script and audio
  useEffect(() => {
    if (project) {
      setScript(project.editedScript || project.generatedScript);
      if (project.audioPath) {
        setAudioUrl(`/api/${project.audioPath}`);
      }
    }
  }, [project]);

  const wordCount = countWords(script);
  // const isOverLimit = wordCount > MAX_WORDS; // Removed limit
  const isOverLimit = false;
  const elevenLabsKey = getElevenLabsApiKey();

  const handleGenerateAudio = async () => {
    if (!script.trim()) return;
    if (!elevenLabsKey) {
      setError('Brak klucza API ElevenLabs w ustawieniach');
      return;
    }

    setIsGeneratingAudio(true);
    setError(null);

    try {
      const response = await fetch('/api/generate-audio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: script.trim(),
          apiKey: elevenLabsKey,
          projectId: project?.id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Audio generation failed');
      }

      setAudioUrl(`/api/${data.audioPath}`);
      
      // Update project with audio, script, AND timestamps
      if (project) {
        updateProject({
          ...project,
          editedScript: script.trim(),
          audioPath: data.audioPath,
          wordTimestamps: data.wordTimestamps, // Save timestamps!
          status: 'audio-ready'
        });
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nieznany błąd generowania audio');
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  const handleContinue = () => {
    if (!script.trim()) {
      setError('Scenariusz nie moze byc pusty');
      return;
    }

    if (isOverLimit) {
      setError(`Scenariusz ma ${wordCount} slow. Maksymalnie ${MAX_WORDS} slow.`);
      return;
    }

    if (project) {
        updateProject({
            ...project,
            editedScript: script.trim(),
            status: 'script-ready'
        });
    }
    onNext();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Edycja scenariusza i Głos</CardTitle>
        <CardDescription>
          Przeedytuj scenariusz i wygeneruj profesjonalny lektor (VoiceOver).
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <Label htmlFor="script">Scenariusz</Label>
            <span
              className="text-sm font-medium text-muted-foreground"
            >
              {wordCount} slow
            </span>
          </div>
          <Textarea
            id="script"
            value={script}
            onChange={(e) => {
              setScript(e.target.value);
              setError(null);
            }}
            placeholder="Wpisz scenariusz..."
            rows={6}
            className=""
          />
        </div>

        {/* Audio Generation Section */}
        <div className="p-4 border rounded-lg bg-muted/50 space-y-4">
          <div className="flex items-center justify-between">
            <Label className="flex items-center gap-2">
              <Mic className="w-4 h-4" />
              Lektor (VoiceOver)
            </Label>
            {!elevenLabsKey && (
              <span className="text-xs text-orange-600 bg-orange-100 px-2 py-1 rounded">
                Wymagany klucz ElevenLabs
              </span>
            )}
          </div>

          {audioUrl ? (
            <div className="space-y-2">
              <audio controls src={audioUrl} className="w-full h-10" />
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleGenerateAudio}
                disabled={isGeneratingAudio || !elevenLabsKey}
                className="w-full"
              >
                {isGeneratingAudio ? <LoadingSpinner size="sm" /> : 'Wygeneruj ponownie'}
              </Button>
            </div>
          ) : (
            <Button 
              variant="secondary" 
              onClick={handleGenerateAudio}
              disabled={isGeneratingAudio || !script.trim() || !elevenLabsKey}
              className="w-full"
            >
              {isGeneratingAudio ? (
                <>
                  <LoadingSpinner size="sm" className="mr-2" />
                  Generowanie głosu...
                </>
              ) : (
                'Wygeneruj Głos AI'
              )}
            </Button>
          )}
        </div>

        {error && (
          <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md">
            {error}
          </div>
        )}

        <div className="flex gap-2">
          <Button variant="outline" onClick={onPrevious}>
            Wstecz
          </Button>
          <Button
            onClick={handleContinue}
            disabled={isOverLimit}
            className="flex-1"
          >
            {audioUrl ? 'Dalej (z Audio)' : 'Dalej (bez Audio)'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
