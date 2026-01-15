'use client';

import { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { MediaAsset } from '@/types';
import { useProject } from '@/hooks/useProject';
import { useApiKeys } from '@/hooks/useApiKeys';
import { UploadCloud, X, Film, AlertCircle, CheckCircle } from 'lucide-react';

interface MediaStepProps {
  onNext: () => void;
  onPrevious: () => void;
}

export function MediaStep({ onNext, onPrevious }: MediaStepProps) {
  const { project, updateProject } = useProject();
  const { getGoogleApiKey } = useApiKeys();
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [assets, setAssets] = useState<MediaAsset[]>([]);

  // Initialize assets: Fetch from library AND merge with project selection
  useEffect(() => {
    const fetchLibrary = async () => {
        try {
            const res = await fetch('/api/media');
            if (res.ok) {
                const data = await res.json();
                const libraryAssets: MediaAsset[] = data.assets || [];
                
                // Get currently selected IDs from project
                const projectAssetIds = new Set((project?.mediaAssets || []).map(a => a.id));
                
                // Merge: Library assets with 'selected' state based on project
                const mergedAssets = libraryAssets.map(asset => ({
                    ...asset,
                    selected: projectAssetIds.has(asset.id)
                }));
                
                setAssets(mergedAssets);
            }
        } catch (e) {
            console.error("Failed to load media library", e);
        }
    };
    
    fetchLibrary();
  }, [project?.mediaAssets]); // Re-run if project assets change (e.g. initial load)

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    setIsUploading(true);
    setUploadError(null);

    try {
      const newAssets: MediaAsset[] = [];
      const googleApiKey = getGoogleApiKey();

      for (const file of acceptedFiles) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('googleApiKey', googleApiKey);

        const response = await fetch('/api/upload-media', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          throw new Error(`Failed to upload ${file.name}`);
        }

        const data = await response.json();
        // New assets are selected by default
        newAssets.push({ ...data.asset, selected: true });
      }

      setAssets((prev) => {
        const updated = [...prev, ...newAssets]; // This puts new assets at end. Library puts at start. 
        // Actually, we should just re-fetch or prepend.
        // Let's prepend to match library sort order (newest first).
        const finalAssets = [...newAssets, ...prev];
        
        // Immediately update project so we don't lose data if navigating away
        if (project) {
             // Only save SELECTED assets to project
             const selectedAssets = finalAssets.filter(a => a.selected);
             updateProject({
                ...project,
                mediaAssets: selectedAssets,
                status: 'media-ready'
             });
        }
        return finalAssets;
      });

    } catch (err) {
      console.error(err);
      setUploadError('Failed to upload one or more files. Please try again.');
    } finally {
      setIsUploading(false);
    }
  }, [project, updateProject, getGoogleApiKey]);
  
  // Toggle selection
  const toggleSelection = (id: string) => {
      const updatedAssets = assets.map(a => 
          a.id === id ? { ...a, selected: !a.selected } : a
      );
      setAssets(updatedAssets);
      
      // Update project with ONLY the selected assets
      if (project) {
          const selectedAssets = updatedAssets.filter(a => a.selected);
          updateProject({
              ...project,
              mediaAssets: selectedAssets
          });
      }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'video/*': ['.mp4', '.mov', '.webm']
    },
    maxSize: 50 * 1024 * 1024, // 50MB limit per file
  });

  const removeAsset = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent toggling selection
    
    // UI Optimistic update
    const updatedAssets = assets.filter(a => a.id !== id);
    setAssets(updatedAssets);
    
    // Update project state
    if (project) {
      updateProject({
        ...project,
        mediaAssets: updatedAssets.filter(a => a.selected)
      });
    }

    // Call API to delete permanently
    try {
        await fetch('/api/media/delete', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        });
    } catch (err) {
        console.error("Failed to delete asset from server", err);
        // We could revert the UI here if strict consistency is needed, 
        // but for now let's just log it.
    }
  };

  const handleSkip = () => {
    // If skipping, we might want to deselect all? 
    // Or just let onNext handle filtering.
    // Usually "Skip" in this context implies proceeding without adding NEW media,
    // or proceeding without using ANY media.
    // Given the previous code kept assets, we'll assume "Deselect All" logic 
    // effectively disables them for the next steps if filtered correctly.
    // BUT the user asked to "Deselect" manually. 
    // So "Skip" probably just means "Next".
    onNext();
  };
  
  const selectedCount = assets.filter(a => a.selected).length;

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>Dodaj materiały wideo (B-Roll)</CardTitle>
        <CardDescription>
          Wybierz klipy, które chcesz użyć w montażu. Kliknij na klip, aby go zaznaczyć/odznaczyć.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        
        {/* Dropzone */}
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-10 text-center cursor-pointer transition-colors
            ${isDragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-primary/50'}
          `}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center gap-2">
            <div className="p-4 rounded-full bg-muted">
              <UploadCloud className="w-8 h-8 text-muted-foreground" />
            </div>
            <div className="space-y-1">
              <p className="font-medium">Kliknij lub przeciągnij pliki wideo tutaj</p>
              <p className="text-xs text-muted-foreground">MP4, MOV (max 50MB)</p>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {uploadError && (
          <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 p-3 rounded-md">
            <AlertCircle className="w-4 h-4" />
            {uploadError}
          </div>
        )}

        {/* Assets List */}
        {assets.length > 0 && (
          <div className="space-y-3">
            <div className="flex justify-between items-center">
                <Label>Dostępne materiały ({assets.length})</Label>
                <span className="text-xs text-muted-foreground">Wybrano: {selectedCount}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {assets.map((asset) => (
                <div 
                    key={asset.id} 
                    className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-all
                        ${asset.selected 
                            ? 'border-indigo-500 bg-indigo-50/50 ring-1 ring-indigo-500' 
                            : 'border-border bg-card opacity-60 hover:opacity-100 hover:border-indigo-200'}
                    `}
                    onClick={() => toggleSelection(asset.id)}
                >
                  <div className="relative w-10 h-10 rounded bg-muted flex items-center justify-center shrink-0 overflow-hidden">
                    {/* Placeholder for thumbnail? using Icon for now */}
                    <Film className={`w-5 h-5 ${asset.selected ? 'text-indigo-600' : 'text-muted-foreground'}`} />
                    
                    {/* Selection Indicator */}
                    {asset.selected && (
                        <div className="absolute inset-0 bg-indigo-100/20 flex items-center justify-center">
                            {/* Maybe a checkmark overlay? */}
                        </div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${asset.selected ? 'text-indigo-900' : 'text-foreground'}`} title={asset.filename}>
                      {asset.filename}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {asset.description || 'Analiza AI w toku...'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                     {asset.selected && <CheckCircle className="w-4 h-4 text-indigo-600" />}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-red-600 hover:bg-red-50 z-10"
                        onClick={(e) => removeAsset(asset.id, e)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {isUploading && (
          <div className="flex items-center justify-center gap-2 py-4 text-sm text-muted-foreground">
            <LoadingSpinner size="sm" />
            Wgrywanie i analiza plików...
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between pt-6 border-t">
          <Button variant="outline" onClick={onPrevious}>
            Wstecz
          </Button>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={handleSkip}>
              {selectedCount === 0 ? 'Pomiń ten krok' : 'Dalej (bez zmian)'}
            </Button>
            <Button onClick={onNext} disabled={isUploading || selectedCount === 0}>
              Dalej (użyj {selectedCount} klipów)
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
