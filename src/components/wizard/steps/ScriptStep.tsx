'use client';

import { useState, useEffect } from 'react';
import { useProject } from '@/hooks/useProject';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { countWords } from '@/lib/utils';

interface ScriptStepProps {
  onNext: () => void;
  onPrevious: () => void;
}

const MAX_WORDS = 50;

export function ScriptStep({ onNext, onPrevious }: ScriptStepProps) {
  const { project, updateScript } = useProject();
  const [script, setScript] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Load existing script
  useEffect(() => {
    if (project) {
      setScript(project.editedScript || project.generatedScript);
    }
  }, [project]);

  const wordCount = countWords(script);
  const isOverLimit = wordCount > MAX_WORDS;

  const handleContinue = () => {
    if (!script.trim()) {
      setError('Scenariusz nie moze byc pusty');
      return;
    }

    if (isOverLimit) {
      setError(`Scenariusz ma ${wordCount} slow. Maksymalnie ${MAX_WORDS} slow.`);
      return;
    }

    updateScript(script.trim());
    onNext();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Edycja scenariusza</CardTitle>
        <CardDescription>
          Przeedytuj wygenerowany scenariusz. Pamietaj, ze wideo trwa 3-5 sekund.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <Label htmlFor="script">Scenariusz</Label>
            <span
              className={`text-sm font-medium ${
                isOverLimit ? 'text-red-600' : 'text-muted-foreground'
              }`}
            >
              {wordCount}/{MAX_WORDS} slow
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
            className={isOverLimit ? 'border-red-500 focus-visible:ring-red-500' : ''}
          />
          {isOverLimit && (
            <p className="text-sm text-red-600">
              Scenariusz jest za dlugi. Skroc do maksymalnie {MAX_WORDS} slow.
            </p>
          )}
        </div>

        {/* Original script for reference */}
        {project?.generatedScript && project.generatedScript !== script && (
          <div className="p-4 bg-muted rounded-lg space-y-2">
            <h4 className="font-medium text-sm">Oryginalny scenariusz (AI)</h4>
            <p className="text-sm text-muted-foreground">{project.generatedScript}</p>
            <Button
              variant="link"
              size="sm"
              className="p-0 h-auto"
              onClick={() => setScript(project.generatedScript)}
            >
              Przywroc oryginal
            </Button>
          </div>
        )}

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
            Dalej
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
