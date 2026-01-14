'use client';

import { cn } from '@/lib/utils';

interface VideoPlayerProps {
  src: string;
  className?: string;
}

export function VideoPlayer({ src, className }: VideoPlayerProps) {
  return (
    <div className={cn('relative aspect-[9/16] bg-black rounded-lg overflow-hidden', className)}>
      <video
        src={src}
        controls
        className="w-full h-full object-contain"
        playsInline
      >
        Your browser does not support the video tag.
      </video>
    </div>
  );
}
