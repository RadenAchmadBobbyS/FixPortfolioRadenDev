import { useInteractive } from '../context/InteractiveContext';
import { Mochi3D } from './Mochi3D';

export function MochiSpeechBubble({ className = '' }: { className?: string }) {
  const { mood, bubbleText, bubbleVisible } = useInteractive();
  const isAngry = mood === 'angry';

  return (
    <div
      aria-live="polite"
      className={`pointer-events-none select-none z-20 transition-all duration-200 origin-bottom-right ${
        bubbleVisible
          ? 'opacity-100 translate-y-0 scale-100'
          : 'opacity-0 translate-y-1.5 scale-95'
      } ${className}`}
    >
      <div
        className={`relative px-2.5 py-1 rounded-sm border font-mono text-[11px] leading-tight whitespace-nowrap shadow-lg backdrop-blur-sm ${
          isAngry
            ? 'bg-[#2B1211]/95 border-error/80 text-error'
            : 'bg-surface-container-lowest/95 border-primary/55 text-primary'
        }`}
      >
        <span className="inline-flex items-center gap-1.5">
          <span
            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
              isAngry ? 'bg-error animate-ping' : 'bg-primary-container'
            }`}
          />
          <span>{bubbleText}</span>
        </span>
        <span
          aria-hidden="true"
          className={`absolute -bottom-1 right-4 w-2 h-2 rotate-45 border-r border-b ${
            isAngry
              ? 'bg-[#2B1211] border-error/80'
              : 'bg-surface-container-lowest border-primary/55'
          }`}
        />
      </div>
    </div>
  );
}

export function FloatingMochi() {
  const { scrolledPastHero, footerInView, isModalOpen } = useInteractive();

  if (!scrolledPastHero || footerInView) return null;

  return (
    <div
      className={`fixed bottom-4 right-4 sm:bottom-6 sm:right-6 md:bottom-7 md:right-8 z-[52] ${
        isModalOpen ? 'pointer-events-none' : ''
      }`}
    >
      <div className="relative w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 lg:w-36 lg:h-36 drop-shadow-[0_14px_24px_rgba(0,0,0,0.68)]">
        <MochiSpeechBubble className="absolute bottom-full right-0 mb-1.5" />
        <Mochi3D
          transparentBg
          showCornerBadge={false}
          showBubble={false}
          paused={false}
        />
      </div>
    </div>
  );
}
