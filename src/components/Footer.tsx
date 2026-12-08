import type { PageRoute } from '../data/portfolio';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
  elevated?: boolean;
}

const SOCIAL_LINKS = ['Dribbble', 'LinkedIn', 'GitHub', 'X'];

export function Footer({ onNavigate, elevated = false }: FooterProps) {
  return (
    <footer
      className={`${
        elevated ? 'relative z-30 ' : ''
      }border-t border-outline-variant bg-surface-dim py-gutter-xl`}
    >
      <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md">
          <span className="font-headline text-title-md text-on-surface">Kanso®</span>
          <span className="text-label-sm text-on-surface-variant tabular-nums">
            ©2026 Bobby Syakir
          </span>
        </div>
        <div className="flex items-center gap-gutter-lg">
          {SOCIAL_LINKS.map((label) => (
            <button
              key={label}
              type="button"
              onClick={() => onNavigate('work')}
              className="text-label-md text-on-surface-variant hover:text-primary transition-colors duration-state-change cursor-pointer"
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </footer>
  );
}
