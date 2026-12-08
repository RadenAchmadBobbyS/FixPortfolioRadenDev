import { ASSETS, EXPERIENCE_ROADMAP } from '../data/portfolio';
import { SafeImage } from '../components/SafeImage';

export function AboutPage() {
  return (
    <main className="flex-1 flex items-center py-section">
      <div className="max-w-6xl w-full mx-auto px-gutter-md md:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
        {/* Left: Transparent Cutout Portrait */}
        <div className="lg:col-span-5 flex justify-center">
          <div className="relative w-full max-w-sm flex justify-center">
            <SafeImage
              src={ASSETS.bobbyCutout}
              alt="Bobby Syakir — Product Designer and Fullstack Engineer"
              style={{
                WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 68%, rgba(0,0,0,0) 98%)',
                maskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 68%, rgba(0,0,0,0) 98%)',
              }}
              className="w-full h-auto object-contain select-none"
            />
          </div>
        </div>

        {/* Right: Minimalist Bio + Simple 3-Step Roadmap */}
        <div className="lg:col-span-7 flex flex-col gap-gutter-xl">
          <div className="flex flex-col gap-gutter-md">
            <span className="text-label-sm text-primary uppercase tracking-widest">
              About • Bobby Syakir
            </span>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface leading-tight text-balance">
              Clarity from interface to infrastructure.
            </h1>
            <p className="text-body-lg text-on-surface-variant text-pretty max-w-xl">
              Product Designer and Fullstack Engineer in Jakarta with 7+ years of experience
              crafting minimalist digital products, cohesive design systems, and resilient web
              platforms.
            </p>
          </div>

          <div className="flex flex-col gap-gutter-md pt-gutter-lg border-t border-outline-variant">
            <span className="text-label-sm text-on-surface-variant uppercase tracking-widest">
              Experience Roadmap
            </span>
            <div className="relative pl-5 border-l border-outline-variant flex flex-col gap-gutter-md">
              {EXPERIENCE_ROADMAP.map((item) => (
                <div
                  key={item.company}
                  className="relative flex flex-wrap items-baseline justify-between gap-2"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[25px] top-1.5 w-2 h-2 rounded-full ring-4 ring-surface ${
                      item.current ? 'bg-primary' : 'bg-outline-variant'
                    }`}
                  />
                  <span className="font-title text-title-md text-on-surface">
                    {item.role} — {item.companyShort}
                  </span>
                  <span
                    className={`text-label-sm tabular-nums ${
                      item.current ? 'text-primary' : 'text-on-surface-variant'
                    }`}
                  >
                    {item.period}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
