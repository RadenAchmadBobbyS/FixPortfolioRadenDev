import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { EXPERIENCE_ROADMAP } from '../data/portfolio';
import InkHeadline from './ui/ink-headline';

interface ExperienceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ExperienceModal({ isOpen, onClose }: ExperienceModalProps) {
  const modalRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    if (modalRef.current && cardRef.current) {
      gsap.killTweensOf([modalRef.current, cardRef.current, '.exp-roadmap-step']);
      gsap.fromTo(modalRef.current, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'power2.out' });
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.38, ease: 'power3.out' }
      );
      gsap.fromTo(
        '.exp-roadmap-step',
        { opacity: 0, x: -12 },
        { opacity: 1, x: 0, duration: 0.34, stagger: 0.08, delay: 0.1, ease: 'power2.out' }
      );
    }

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      ref={modalRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="expModalTitle"
      onClick={(e) => {
        if (e.target === modalRef.current) onClose();
      }}
      className="fixed inset-0 z-[60] bg-surface-dim/90 backdrop-blur-sm flex items-center justify-center p-gutter-md overflow-y-auto"
    >
      <div
        ref={cardRef}
        className="w-full max-w-2xl rounded-lg bg-surface-container border border-outline-variant overflow-hidden flex flex-col my-auto shadow-2xl"
      >
        <div className="px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary" aria-hidden="true" />
            <span className="text-label-sm text-primary uppercase tracking-widest tabular-nums">
              Career &amp; Education • 2016 - Present
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close experience roadmap"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-surface-container-low text-on-surface border border-outline-variant hover:border-primary hover:text-primary transition-colors duration-state-change shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="p-gutter-lg flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-1">
            <InkHeadline
              as="h3"
              id="expModalTitle"
              by="word"
              trigger="mount"
              duration={1150}
              stagger={140}
              bleed={0.45}
              feather={0.14}
              noiseScale={2.2}
              ease="linear"
              className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface"
            >
              Experience Roadmap
            </InkHeadline>
            <p className="text-body-md text-on-surface-variant text-pretty">
              Progression across enterprise frontend engineering, Three.js 3D visualization, and full-stack web architecture.
            </p>
          </div>

          <div className="relative pl-6 border-l border-outline-variant flex flex-col gap-gutter-lg">
            {EXPERIENCE_ROADMAP.map((item) => (
              <div key={item.company} className="exp-roadmap-step relative flex flex-col gap-1.5">
                <span
                  aria-hidden="true"
                  className={`absolute -left-[29px] top-1 w-2.5 h-2.5 rounded-full ring-4 ring-surface-container ${
                    item.current ? 'bg-primary' : 'bg-outline-variant'
                  }`}
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-title text-title-md text-on-surface">{item.role}</span>
                  <span
                    className={`text-label-sm tabular-nums ${
                      item.current ? 'text-primary' : 'text-on-surface-variant'
                    }`}
                  >
                    {item.period}
                  </span>
                </div>
                <span className="text-label-md text-on-surface-variant">
                  {item.company} - {item.location}
                </span>
                <p className="text-body-md text-on-surface-variant text-pretty">
                  {item.description}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-0.5 rounded-full bg-surface-container-low border border-outline-variant text-label-sm text-on-surface-variant"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
