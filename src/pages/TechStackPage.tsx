import { TechOrb } from "../components/TechOrb";
import InkHeadline from "../components/ui/ink-headline";
import { CV_SKILL_GROUPS } from "../data/portfolio";

export function TechStackPage() {
  return (
    <main className="relative z-10 flex-1 flex flex-col justify-center py-section overflow-x-clip">
      <div className="max-w-5xl w-full mx-auto px-gutter-md md:px-page-margin flex flex-col items-center gap-gutter-md text-center">
        <span className="text-label-sm text-primary uppercase tracking-widest">
          Fullstack Ecosystem
        </span>
        <InkHeadline
          as="h1"
          by="word"
          trigger="mount"
          duration={1350}
          stagger={160}
          bleed={0.52}
          feather={0.14}
          noiseScale={2.2}
          ease="linear"
          className="font-display text-display-lg-mobile md:text-display-lg text-on-surface"
        >
          Tools &amp; Architecture
        </InkHeadline>
      </div>

      <div className="w-full relative flex flex-col items-center justify-center py-gutter-md">
        <TechOrb showSubCaption={false} pillsMaxWidthClass="max-w-3xl" />
      </div>

      <section className="max-w-5xl w-full mx-auto px-gutter-md md:px-page-margin pt-gutter-xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
          {CV_SKILL_GROUPS.map((group) => (
            <div
              key={group.category}
              data-pixel-card
              className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-lg flex flex-col gap-gutter-sm"
            >
              <span className="text-label-sm text-primary uppercase tracking-widest">
                {group.category}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {group.items.map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 rounded-full bg-surface-container border border-outline-variant text-label-sm text-on-surface-variant"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
