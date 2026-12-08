import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { PROFILE } from '../data/portfolio';
import { useInteractive } from '../context/InteractiveContext';
import { soundEngine } from '../utils/soundEngine';

interface CopyEmailButtonProps {
  className?: string;
  stopPropagation?: boolean;
}

export function CopyEmailButton({
  className = '',
  stopPropagation = false,
}: CopyEmailButtonProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  const { triggerPixelBurst, triggerMascotWink } = useInteractive();

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = (e: MouseEvent<HTMLButtonElement>) => {
    if (stopPropagation) {
      e.stopPropagation();
    }

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(PROFILE.email).catch(() => {});
    } else {
      try {
        const ta = document.createElement('textarea');
        ta.value = PROFILE.email;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        // Ignore clipboard fallback errors
      }
    }

    let burstX = e.clientX;
    let burstY = e.clientY;
    if (burstX === 0 && burstY === 0) {
      const rect = e.currentTarget.getBoundingClientRect();
      burstX = rect.left + rect.width * 0.5;
      burstY = rect.top + rect.height * 0.5;
    }

    triggerPixelBurst(burstX, burstY);
    soundEngine.playDoubleChime();
    triggerMascotWink('Wink • Email copied!');

    setCopied(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
      timerRef.current = null;
    }, 2000);
  };

  return (
    <button
      type="button"
      data-sound="custom"
      onClick={handleCopy}
      aria-label={`Copy email address ${PROFILE.email}`}
      className={`cursor-pointer transition-colors duration-state-change ${
        copied ? 'text-primary' : ''
      } ${className}`}
    >
      {copied ? 'Copied!' : PROFILE.email}
    </button>
  );
}
