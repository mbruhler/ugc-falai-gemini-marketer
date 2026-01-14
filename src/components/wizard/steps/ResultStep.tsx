'use client';

import { useState, useEffect } from 'react';
import { useApiKeys } from '@/hooks/useApiKeys';
import { useProject } from '@/hooks/useProject';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { VideoPlayer } from '@/components/shared/VideoPlayer';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { getCharacter } from '@/lib/storage';

interface ResultStepProps {
  onNewProject: () => void;
  onPrevious: () => void;
}

type GenerationStatus = 'idle' | 'generating-video' | 'complete' | 'error';

export function ResultStep({ onNewProject, onPrevious }: ResultStepProps) {
  const { getFalApiKey } = useApiKeys();
  const { project, updateStatus } = useProject();

  const [status, setStatus] = useState<GenerationStatus>('idle');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);

  // Auto-start generation if project is ready
  useEffect(() => {
    if (project?.status === 'script-ready' && status === 'idle') {
      handleGenerate();
    } else if (project?.videoPath) {
      setVideoUrl(`/${project.videoPath}`);
      setStatus('complete');
      setProgress(100);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project?.status]);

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

    setStatus('generating-video');
    setProgress(20);
    setError(null);

    try {
      // Generate video with audio in one step using Kling
      const videoResponse = await fetch('/api/generate-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          characterImagePath: character.imagePath,
          script: project.editedScript,
          projectId: project.id,
          falApiKey: getFalApiKey(),
        }),
      });

      const videoData = await videoResponse.json();

      if (!videoResponse.ok) {
        throw new Error(videoData.error || 'Video generation failed');
      }

      setProgress(100);
      setVideoUrl(videoData.videoUrl);
      updateStatus('video-ready', { videoPath: videoData.videoPath });
      setStatus('complete');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nieznany blad');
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

  const getStatusText = () => {
    switch (status) {
      case 'generating-video':
        return 'Generowanie wideo z audio...';
      case 'complete':
        return 'Wideo gotowe!';
      case 'error':
        return 'Wystapil blad';
      default:
        return 'Gotowy do generowania';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Generowanie wideo</CardTitle>
        <CardDescription>
          {getStatusText()}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Progress indicator */}
        {status === 'generating-video' && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <LoadingSpinner size="sm" />
              <span className="text-sm">Generowanie wideo z audio (moze potrwac kilka minut)...</span>
            </div>
            <Progress value={progress} />
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="p-4 bg-red-50 rounded-lg space-y-2">
            <p className="text-sm text-red-600">{error}</p>
            <Button variant="outline" size="sm" onClick={handleGenerate}>
              Sprobuj ponownie
            </Button>
          </div>
        )}

        {/* Video player */}
        {videoUrl && status === 'complete' && (
          <div className="space-y-4">
            <div className="max-w-xs mx-auto">
              <VideoPlayer src={videoUrl} />
            </div>
            <Button onClick={handleDownload} className="w-full">
              Pobierz MP4
            </Button>
          </div>
        )}

        {/* Idle state */}
        {status === 'idle' && !error && (
          <div className="text-center py-8">
            <p className="text-muted-foreground mb-4">
              Kliknij przycisk, aby wygenerowac wideo.
            </p>
            <Button onClick={handleGenerate}>
              Generuj wideo
            </Button>
          </div>
        )}

        <div className="flex gap-2 pt-4 border-t">
          <Button variant="outline" onClick={onPrevious}>
            Wstecz
          </Button>
          <Button
            onClick={onNewProject}
            variant={status === 'complete' ? 'default' : 'outline'}
            className="flex-1"
          >
            Nowy projekt
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
