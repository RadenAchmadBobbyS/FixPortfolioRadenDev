import { PROFILE, type PageRoute } from '../data/portfolio';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
  elevated?: boolean;
}

const SOCIAL_LINKS = [
  { label: 'LinkedIn', href: PROFILE.linkedin, external: true },
  { label: 'GitHub', href: PROFILE.github, external: true },
  { label: 'Email', href: `mailto:${PROFILE.email}`, external: false },
  { label: 'WhatsApp', href: PROFILE.whatsappUrl, external: true },
];

export function Footer({ onNavigate, elevated = false }: FooterProps) {
  return (
    <footer
      className={`relative ${
        elevated ? 'z-30' : 'z-10'
      } border-t border-outline-variant bg-surface-dim/85 backdrop-blur-sm py-gutter-xl`}
    >
      <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-headline text-title-md text-on-surface hover:text-primary transition-colors cursor-pointer"
          >
            {PROFILE.brand}
          </button>
          <span className="text-label-sm text-on-surface-variant tabular-nums">
            ©2026 {PROFILE.shortName}
          </span>
        </div>
        <div className="flex items-center gap-gutter-lg">
          {SOCIAL_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              target={item.external ? '_blank' : undefined}
              rel={item.external ? 'noopener noreferrer' : undefined}
              className="text-label-md text-on-surface-variant hover:text-primary transition-colors duration-state-change"
            >
              {item.label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
