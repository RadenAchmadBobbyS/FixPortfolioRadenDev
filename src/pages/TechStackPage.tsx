import { TechOrb } from '../components/TechOrb';

export function TechStackPage() {
  return (
    <main className="flex-1 flex flex-col justify-center bg-surface-dim py-section overflow-hidden">
      <div className="max-w-5xl w-full mx-auto px-gutter-md md:px-page-margin flex flex-col items-center gap-gutter-md text-center">
        <span className="text-label-sm text-primary uppercase tracking-widest">
          Fullstack Ecosystem
        </span>
        <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface">
          Tools &amp; Architecture
        </h1>
      </div>

      <div className="w-full relative flex flex-col items-center justify-center py-gutter-md">
        <TechOrb showSubCaption={false} pillsMaxWidthClass="max-w-3xl" />
      </div>
    </main>
  );
}
