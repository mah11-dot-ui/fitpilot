import { useState } from 'react';
import { Dumbbell } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  overlay?: boolean;
}

/** Image with a graceful branded fallback if a remote source fails to load. */
export function SmartImage({ src, alt, className, overlay = false }: SmartImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className={cn('flex items-center justify-center bg-gradient-to-br from-base-300 to-base-200 text-lime-400/60', className)}>
        <Dumbbell className="h-8 w-8" />
      </div>
    );
  }

  return (
    <div className={cn('relative overflow-hidden bg-base-300', className)}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      {overlay && <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />}
    </div>
  );
}
