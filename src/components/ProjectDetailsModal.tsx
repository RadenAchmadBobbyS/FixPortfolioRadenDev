import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { PROJECT_ORDER, PROJECTS, type ProjectKey } from '../data/portfolio';
import { SafeImage } from './SafeImage';
import InkHeadline from './ui/ink-headline';

interface ProjectDetailsModalProps {
  projectKey: ProjectKey | null;
  onClose: () => void;
  onSelectProject: (key: ProjectKey) => void;
}

export function ProjectDetailsModal({
  projectKey,
  onClose,
  onSelectProject,
}: ProjectDetailsModalProps) {
  const modalRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const detailsRef = useRef<HTMLDivElement | null>(null);
  const prevOpenRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const project = projectKey ? PROJECTS[projectKey] : null;

  useEffect(() => {
    if (!projectKey) {
      prevOpenRef.current = false;
      return;
    }

    const wasClosed = !prevOpenRef.current;
    prevOpenRef.current = true;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    if (trackRef.current) {
      trackRef.current.scrollLeft = 0;
    }

    const modalEl = modalRef.current;
    const cardEl = cardRef.current;
    const detailsEl = detailsRef.current;

    if (modalEl && cardEl) {
      gsap.killTweensOf([modalEl, cardEl, '.modal-gallery-card', detailsEl]);
      if (wasClosed) {
        gsap.fromTo(modalEl, { opacity: 0 }, { opacity: 1, duration: 0.28, ease: 'power2.out' });
        gsap.fromTo(
          cardEl,
          { y: 28, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45, ease: 'power3.out' }
        );
      }
      gsap.fromTo(
        '.modal-gallery-card',
        { x: 24, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.45, stagger: 0.06, ease: 'power3.out', delay: wasClosed ? 0.1 : 0 }
      );
      if (detailsEl) {
        gsap.fromTo(
          detailsEl,
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.4, ease: 'power2.out', delay: wasClosed ? 0.12 : 0.04 }
        );
      }
    }

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [projectKey]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || !projectKey) return;

    let dragging = false;
    let startX = 0;
    let startLeft = 0;

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      dragging = true;
      startX = e.clientX;
      startLeft = track.scrollLeft;
      track.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      track.scrollLeft = startLeft - (e.clientX - startX);
    };
    const onStop = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      if (track.hasPointerCapture(e.pointerId)) {
        track.releasePointerCapture(e.pointerId);
      }
    };

    track.addEventListener('pointerdown', onDown);
    track.addEventListener('pointermove', onMove);
    track.addEventListener('pointerup', onStop);
    track.addEventListener('pointercancel', onStop);

    return () => {
      track.removeEventListener('pointerdown', onDown);
      track.removeEventListener('pointermove', onMove);
      track.removeEventListener('pointerup', onStop);
      track.removeEventListener('pointercancel', onStop);
    };
  }, [projectKey]);

  if (!project || !projectKey) return null;

  const stepProject = (delta: number) => {
    const idx = PROJECT_ORDER.indexOf(projectKey);
    const nextIdx = (idx + delta + PROJECT_ORDER.length) % PROJECT_ORDER.length;
    onSelectProject(PROJECT_ORDER[nextIdx]);
  };

  return (
    <div
      ref={modalRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modalTitle"
      onClick={(e) => {
        if (e.target === modalRef.current) onClose();
      }}
      className="fixed inset-0 z-[60] bg-surface-dim/90 backdrop-blur-sm flex items-center justify-center p-gutter-md overflow-y-auto"
    >
      <div
        ref={cardRef}
        className="w-full max-w-2xl rounded-lg bg-surface-container border border-outline-variant overflow-hidden flex flex-col my-auto shadow-2xl"
      >
        <div className="px-gutter-lg py-gutter-sm flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-label-sm text-primary uppercase truncate">{project.tag}</span>
            <span className="text-outline-variant" aria-hidden="true">
              •
            </span>
            <span className="text-label-sm text-on-surface-variant tabular-nums shrink-0">
              {project.year}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project preview"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-surface-container-low text-on-surface border border-outline-variant hover:border-primary hover:text-primary transition-colors duration-state-change shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="pb-gutter-xs">
          <div
            ref={trackRef}
            aria-label="Project preview gallery"
            className="flex gap-2 px-gutter-lg overflow-x-auto no-scrollbar snap-x snap-mandatory cursor-grab active:cursor-grabbing select-none"
          >
            {project.images.map((src, i) => (
              <div
                key={`${project.id}-${i}`}
                className={`modal-gallery-card ${
                  project.images.length === 1 ? 'w-full' : 'w-[78%] sm:w-[64%]'
                } aspect-[16/10] shrink-0 snap-start rounded-DEFAULT overflow-hidden border border-outline-variant bg-surface-container-low`}
              >
                <SafeImage
                  src={src}
                  alt={`${project.title} preview ${i + 1}`}
                  draggable={false}
                  className="w-full h-full object-cover pointer-events-none"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="p-gutter-lg flex flex-col gap-gutter-md">
          <InkHeadline
            key={project.id}
            as="h3"
            id="modalTitle"
            by="word"
            trigger="mount"
            duration={1150}
            stagger={130}
            bleed={0.45}
            feather={0.14}
            noiseScale={2.2}
            ease="linear"
            className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance"
          >
            {project.title}
          </InkHeadline>

          <div ref={detailsRef} className="flex flex-col gap-gutter-md">
            <p className="text-body-md text-on-surface-variant text-pretty max-w-xl">
              {project.summary}
            </p>
            <div className="flex items-center justify-between gap-gutter-md pt-gutter-sm border-t border-outline-variant">
              <span className="text-label-sm text-on-surface-variant">
                {project.client} • {project.role}
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => stepProject(-1)}
                  className="px-3.5 py-1 rounded-full border border-outline-variant bg-surface-container-low text-label-sm text-on-surface hover:border-primary hover:text-primary transition-colors duration-state-change cursor-pointer"
                >
                  Prev
                </button>
                <button
                  type="button"
                  onClick={() => stepProject(1)}
                  className="px-3.5 py-1 rounded-full border border-outline-variant bg-surface-container-low text-label-sm text-on-surface hover:border-primary hover:text-primary transition-colors duration-state-change cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
