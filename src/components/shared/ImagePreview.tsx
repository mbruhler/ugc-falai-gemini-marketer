'use client';

import Image from 'next/image';
import { cn } from '@/lib/utils';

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

  // Handle both base64 and URL sources
  const imageSrc = src.startsWith('data:') || src.startsWith('http') || src.startsWith('/')
    ? src
    : `data:image/png;base64,${src}`;

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-lg bg-muted',
        aspectClasses[aspectRatio],
        className
      )}
    >
      <Image
        src={imageSrc}
        alt={alt}
        fill
        className="object-cover"
        unoptimized={imageSrc.startsWith('data:')}
      />
    </div>
  );
}
