'use client';

import { useState, useEffect } from 'react';
import { useApiKeys } from '@/hooks/useApiKeys';
import { useProject } from '@/hooks/useProject';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { VideoPlayer } from '@/components/shared/VideoPlayer';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { ImagePreview } from '@/components/shared/ImagePreview';
import { getCharacter } from '@/lib/storage';
import { WizardStep } from '@/types';
import { Sparkles } from 'lucide-react';

interface ResultStepProps {
  onNewProject: () => void;
  onPrevious: () => void;
  onGoToStep: (step: WizardStep) => void;
}

type GenerationStatus = 'idle' | 'generating-video' | 'generating-montage' | 'complete' | 'error';
type Duration = '5' | '10';
type AspectRatio = '16:9' | '9:16' | '1:1';

export function ResultStep({ onNewProject, onPrevious, onGoToStep }: ResultStepProps) {
  const { getFalApiKey, getGoogleApiKey } = useApiKeys();
  const { project, updateStatus } = useProject();

  const [status, setStatus] = useState<GenerationStatus>('idle');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);

  // Configuration state
  const [videoPrompt, setVideoPrompt] = useState('');
  const [duration, setDuration] = useState<Duration>('5');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('9:16');
  const [characterImage, setCharacterImage] = useState<string | null>(null);
  
  // Montage Mode
  const [isMontageMode, setIsMontageMode] = useState(false);

  // Initialize data
  useEffect(() => {
    // Load character image
    const char = getCharacter();
    if (char) {
      setCharacterImage(char.imagePath ? `/api/${char.imagePath}` : null);
    }

    // Set default prompt based on script if not already set
    if (!videoPrompt && project?.editedScript) {
      setVideoPrompt(`A person speaks directly to the camera and says: "${project.editedScript}"`);
    }

    // Check existing video
    if (project?.videoPath) {
      setVideoUrl(`/api/${project.videoPath}`);
      setStatus('complete');
      setProgress(100);
    }
    
    // Auto-enable montage mode if we have assets
    if (project?.mediaAssets && project.mediaAssets.length > 0) {
      setIsMontageMode(true);
    }
  }, [project, videoPrompt]);

  const handleGenerate = async () => {
    if (!project) {
      setError('Brak projektu');
      return;
    }

    const character = getCharacter();
    if (!character) {
      setError('Brak postaci');
      return;
    }

    if (isMontageMode && !project.audioPath) {
      setError('Tryb montażu wymaga wygenerowanego Audio (Wróć do kroku Scenariusz)');
      return;
    }

    setStatus(isMontageMode ? 'generating-montage' : 'generating-video');
    setProgress(10);
    setError(null);

    try {
      let endpoint = '/api/generate-video';
      let body: any = {
        characterImagePath: character.imagePath,
        script: project.editedScript,
        prompt: videoPrompt,
        duration,
        aspectRatio,
        projectId: project.id,
        falApiKey: getFalApiKey(),
      };

      if (isMontageMode) {
        endpoint = '/api/render-montage';
        
        // Filter only selected assets for the montage render
        const selectedAssets = (project.mediaAssets || []).filter(a => a.selected !== false);
        
        body = {
          ...body,
          audioPath: project.audioPath,
          mediaAssets: selectedAssets,
          googleApiKey: getGoogleApiKey(),
        };
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const videoData = await response.json();

      if (!response.ok) {
        throw new Error(videoData.error || 'Video generation failed');
      }

      setProgress(100);
      setVideoUrl(`/api/${videoData.videoPath}`);
      updateStatus('video-ready', { videoPath: videoData.videoPath });
      setStatus('complete');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nieznany błąd');
      setStatus('error');
    }
  };

  const handleDownload = () => {
    if (!videoUrl) return;
    const link = document.createElement('a');
    link.href = videoUrl;
    link.download = `ugc-video-${project?.id || 'download'}.mp4`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isUploadError = error === 'Failed to upload character image';

  if (status === 'complete' && videoUrl) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Twoje wideo jest gotowe!</CardTitle>
          <CardDescription>Możesz je pobrać lub wygenerować nowe.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="max-w-sm mx-auto">
            <VideoPlayer src={videoUrl} />
          </div>
          <div className="flex gap-4">
            <Button onClick={handleDownload} className="flex-1">
              Pobierz MP4
            </Button>
            <Button variant="outline" onClick={() => setStatus('idle')}>
              Generuj ponownie
            </Button>
          </div>
          <div className="flex justify-center pt-4 border-t">
            <Button variant="ghost" onClick={onNewProject}>
              Rozpocznij nowy projekt
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle>Konfiguracja Wideo</CardTitle>
            <CardDescription>
              Zweryfikuj ustawienia przed wygenerowaniem wideo.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="mode-toggle" className="text-sm cursor-pointer">Tryb Montażu (B-Roll)</Label>
            <Switch 
              id="mode-toggle" 
              checked={isMontageMode} 
              onCheckedChange={setIsMontageMode}
              disabled={status !== 'idle' || !project?.mediaAssets?.length}
            />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Column 1: Context (Image & Script) */}
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Wybrana postać</Label>
              <div className="w-32 h-56 relative rounded-lg overflow-hidden border bg-muted">
                {characterImage ? (
                  <ImagePreview src={characterImage} alt="Character" aspectRatio="9:16" />
                ) : (
                  <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
                    Brak zdjęcia
                  </div>
                )}
              </div>
              <Button variant="link" size="sm" onClick={() => onGoToStep('character')} className="px-0">
                Zmień postać
              </Button>
            </div>

            <div className="space-y-2">
              <Label>Scenariusz (Audio)</Label>
              <div className="p-3 bg-muted rounded-md text-sm italic border max-h-40 overflow-y-auto">
                &quot;{project?.editedScript || 'Brak scenariusza'}&quot;
              </div>
              <div className="flex gap-2 text-xs text-muted-foreground">
                <span>Audio: {project?.audioPath ? '✅ Gotowe' : '❌ Brak'}</span>
                <span>B-Roll: {project?.mediaAssets?.length || 0} klipów</span>
              </div>
              <Button variant="link" size="sm" onClick={() => onGoToStep('script')} className="px-0">
                Edytuj scenariusz / Generuj Audio
              </Button>
            </div>
          </div>

          {/* Column 2: Settings Form */}
          <div className="space-y-6">
            
            {isMontageMode ? (
              <div className="p-4 border border-indigo-200 bg-indigo-50 rounded-lg space-y-3">
                <div className="flex items-center gap-2 text-indigo-700 font-medium">
                  <Sparkles className="w-4 h-4" />
                  Tryb Reżysera AI
                </div>
                <p className="text-sm text-indigo-600">
                  AI automatycznie zmontuje Twoje klipy B-roll z wygenerowaną postacią, dopasowując je do rytmu nagranego audio.
                </p>
                <ul className="text-xs text-indigo-600 list-disc list-inside">
                  <li>Automatyczne cięcia</li>
                  <li>Synchronizacja z głosem</li>
                  <li>Miksowanie A-roll i B-roll</li>
                </ul>
              </div>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="videoPrompt">Opis wideo (Prompt)</Label>
                <Textarea
                  id="videoPrompt"
                  value={videoPrompt}
                  onChange={(e) => setVideoPrompt(e.target.value)}
                  placeholder="Opisz co postać ma robić..."
                  rows={5}
                  className="resize-none"
                />
                <p className="text-xs text-muted-foreground">
                  Instrukcje dla modelu wideo (np. mimika, ruchy). Domyślnie zawiera treść do wypowiedzenia.
                </p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Czas trwania</Label>
                {isMontageMode ? (
                   <div className="h-10 px-3 py-2 border rounded-md bg-muted text-sm flex items-center">
                     Auto (długość audio)
                   </div>
                ) : (
                  <Select value={duration} onValueChange={(v: Duration) => setDuration(v)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">5 sekund</SelectItem>
                      <SelectItem value="10">10 sekund</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </div>

              <div className="space-y-2">
                <Label>Format</Label>
                <Select value={aspectRatio} onValueChange={(v: AspectRatio) => setAspectRatio(v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="9:16">Pionowo (9:16)</SelectItem>
                    <SelectItem value="16:9">Poziomo (16:9)</SelectItem>
                    <SelectItem value="1:1">Kwadrat (1:1)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Error Handling */}
            {error && (
              <div className="p-3 bg-red-50 text-red-600 text-sm rounded-md border border-red-100">
                <p className="font-medium">Błąd generowania</p>
                <p>{error}</p>
                {isUploadError && (
                  <Button 
                    variant="link" 
                    className="h-auto p-0 text-red-700 underline mt-1"
                    onClick={() => onGoToStep('character')}
                  >
                    Wróć do postaci aby naprawić zdjęcie
                  </Button>
                )}
              </div>
            )}

            {/* Action Button */}
            <Button 
              className="w-full" 
              size="lg" 
              onClick={handleGenerate} 
              disabled={status.startsWith('generating')}
            >
              {status.startsWith('generating') ? (
                <>
                  <LoadingSpinner className="mr-2" />
                  {status === 'generating-montage' ? 'Reżyserowanie i Montaż...' : 'Generowanie...'} {progress}%
                </>
              ) : (
                isMontageMode ? 'Generuj Montaż AI' : 'Generuj Proste Wideo'
              )}
            </Button>
          </div>
        </div>
        
        <div className="flex justify-start pt-6 border-t">
          <Button variant="outline" onClick={onPrevious} disabled={status.startsWith('generating')}>
            Wstecz
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
