import { useState, type CSSProperties } from 'react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  style?: CSSProperties;
  draggable?: boolean;
  fallbackLabel?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  style,
  draggable,
  fallbackLabel,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        style={style}
        className={`flex items-center justify-center bg-gradient-to-br from-surface-container via-surface-container-low to-surface-dim text-on-surface-variant p-4 text-center select-none ${className}`}
      >
        <div className="flex flex-col items-center gap-1.5">
          <span className="material-symbols-outlined text-title-lg text-primary/70" aria-hidden="true">
            image
          </span>
          <span className="text-label-sm tracking-wide uppercase text-on-surface-variant/80">
            {fallbackLabel || alt}
          </span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      draggable={draggable}
      style={style}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
