'use client';

import { cn } from '@/lib/utils';
/* eslint-disable @next/next/no-img-element */

interface ImagePreviewProps {
  src: string;
  alt: string;
  aspectRatio?: '9:16' | '16:9' | '1:1';
  className?: string;
}

export function ImagePreview({
  src,
  alt,
  aspectRatio = '9:16',
  className,
}: ImagePreviewProps) {
  const aspectClasses = {
    '9:16': 'aspect-[9/16]',
    '16:9': 'aspect-video',
    '1:1': 'aspect-square',
  };

  if (!src) {
    return (
      <div
        className={cn(
          'relative overflow-hidden rounded-lg bg-muted flex items-center justify-center text-muted-foreground text-sm',
          aspectClasses[aspectRatio],
          className
        )}
      >
        No image
      </div>
    );
  }

  // Handle both base64 and URL sources
  // We explicitly check for known URL patterns to distinguish them from base64 strings that might start with / (like /9j for JPEG)
  const isUrl = src.startsWith('http') || src.startsWith('data:') || src.startsWith('/api/');
  
  let imageSrc = src;
  if (!isUrl) {
    // It's likely a raw base64 string
    // Simple heuristic for JPEG vs PNG based on common base64 headers
    // JPEG often starts with /9j, PNG often starts with iVBOR
    const mimeType = src.startsWith('/9j') ? 'image/jpeg' : 'image/png';
    imageSrc = `data:${mimeType};base64,${src}`;
  }

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-lg bg-muted',
        aspectClasses[aspectRatio],
        className
      )}
    >
      <img
        src={imageSrc}
        alt={alt}
        className="w-full h-full object-cover"
      />
    </div>
  );
}
