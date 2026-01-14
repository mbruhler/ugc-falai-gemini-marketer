'use client';

import { useState, useEffect } from 'react';
import { useProject } from '@/hooks/useProject';
import { useBrand } from '@/hooks/useBrand';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LogoPosition } from '@/types';
import { getCharacter } from '@/lib/storage';
import { cn } from '@/lib/utils';

interface BrandingStepProps {
  onNext: () => void;
  onPrevious: () => void;
}

export function BrandingStep({ onNext, onPrevious }: BrandingStepProps) {
  const { project, updateBrandingConfig } = useProject();
  const { brand } = useBrand();

  const [showLogo, setShowLogo] = useState(true);
  const [logoPosition, setLogoPosition] = useState<LogoPosition>('top-right');
  const [showFrame, setShowFrame] = useState(false);

  // Load existing config
  useEffect(() => {
    if (project?.brandingConfig) {
      setShowLogo(project.brandingConfig.showLogo);
      setLogoPosition(project.brandingConfig.logoPosition);
      setShowFrame(project.brandingConfig.showFrame);
    }
  }, [project]);

  const handleContinue = () => {
    updateBrandingConfig({
      showLogo,
      logoPosition,
      showFrame,
      frameColor: brand?.colors.primary,
    });
    onNext();
  };

  const character = getCharacter();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Konfiguracja brandingu</CardTitle>
        <CardDescription>
          Skonfiguruj wyglad wideo: logo i ramke.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          {/* Configuration */}
          <div className="space-y-4">
            {/* Logo toggle */}
            <div className="space-y-2">
              <Label>Logo</Label>
              <div className="flex gap-2">
                <Button
                  variant={showLogo ? 'default' : 'outline'}
                  onClick={() => setShowLogo(true)}
                  className="flex-1"
                >
                  Wlaczone
                </Button>
                <Button
                  variant={!showLogo ? 'default' : 'outline'}
                  onClick={() => setShowLogo(false)}
                  className="flex-1"
                >
                  Wylaczone
                </Button>
              </div>
            </div>

            {/* Logo position */}
            {showLogo && (
              <div className="space-y-2">
                <Label>Pozycja logo</Label>
                <Select
                  value={logoPosition}
                  onValueChange={(value: LogoPosition) => setLogoPosition(value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="top-left">Gorny lewy rog</SelectItem>
                    <SelectItem value="top-right">Gorny prawy rog</SelectItem>
                    <SelectItem value="bottom-left">Dolny lewy rog</SelectItem>
                    <SelectItem value="bottom-right">Dolny prawy rog</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Frame toggle */}
            <div className="space-y-2">
              <Label>Ramka</Label>
              <div className="flex gap-2">
                <Button
                  variant={showFrame ? 'default' : 'outline'}
                  onClick={() => setShowFrame(true)}
                  className="flex-1"
                >
                  Wlaczona
                </Button>
                <Button
                  variant={!showFrame ? 'default' : 'outline'}
                  onClick={() => setShowFrame(false)}
                  className="flex-1"
                >
                  Wylaczona
                </Button>
              </div>
              {showFrame && brand?.colors.primary && (
                <p className="text-sm text-muted-foreground">
                  Kolor ramki: {brand.colors.primary}
                </p>
              )}
            </div>
          </div>

          {/* Preview */}
          <div className="space-y-2">
            <Label>Podglad</Label>
            <div
              className={cn(
                'relative aspect-[9/16] bg-muted rounded-lg overflow-hidden',
                showFrame && 'ring-4',
              )}
              style={{
                ringColor: showFrame ? brand?.colors.primary : undefined,
              }}
            >
              {/* Character preview */}
              {character && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-full h-full bg-gradient-to-b from-gray-300 to-gray-400 flex items-center justify-center">
                    <span className="text-gray-600 text-sm">Postac</span>
                  </div>
                </div>
              )}

              {/* Logo overlay */}
              {showLogo && (
                <div
                  className={cn(
                    'absolute p-2',
                    logoPosition === 'top-left' && 'top-2 left-2',
                    logoPosition === 'top-right' && 'top-2 right-2',
                    logoPosition === 'bottom-left' && 'bottom-2 left-2',
                    logoPosition === 'bottom-right' && 'bottom-2 right-2'
                  )}
                >
                  <div
                    className="w-12 h-12 rounded flex items-center justify-center text-white text-xs font-bold"
                    style={{ backgroundColor: brand?.colors.primary || '#3b82f6' }}
                  >
                    LOGO
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" onClick={onPrevious}>
            Wstecz
          </Button>
          <Button onClick={handleContinue} className="flex-1">
            Dalej
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
