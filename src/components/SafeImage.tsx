import { useEffect, useState, type CSSProperties } from 'react';

interface SafeImageProps {
  src: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
  style?: CSSProperties;
  fallbackStyle?: CSSProperties;
  draggable?: boolean;
  fallbackLabel?: string;
}

export function SafeImage({
  src,
  fallbackSrc,
  alt,
  className = '',
  style,
  fallbackStyle,
  draggable,
  fallbackLabel,
}: SafeImageProps) {
  const [useFallback, setUseFallback] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setUseFallback(false);
    setFailed(false);
  }, [src, fallbackSrc]);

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

  const activeSrc = useFallback && fallbackSrc ? fallbackSrc : src;
  const activeStyle =
    useFallback && fallbackStyle ? { ...style, ...fallbackStyle } : style;

  return (
    <img
      src={activeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      draggable={draggable}
      style={activeStyle}
      className={className}
      onError={() => {
        if (!useFallback && fallbackSrc && fallbackSrc !== src) {
          setUseFallback(true);
        } else {
          setFailed(true);
        }
      }}
    />
  );
}
