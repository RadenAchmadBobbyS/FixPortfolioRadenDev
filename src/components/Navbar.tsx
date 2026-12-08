import { useState } from 'react';
import { PROFILE, PROJECT_ORDER, type PageRoute } from '../data/portfolio';
import { useSoundEnabled } from '../utils/soundEngine';

interface NavbarProps {
  activePage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  translucent?: boolean;
}

const NAV_ITEMS: { id: PageRoute; label: string; badge?: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work', badge: `(${PROJECT_ORDER.length})` },
  { id: 'tech-stack', label: 'Tech Stack' },
  { id: 'contact', label: 'Contact' },
];

export function Navbar({ activePage, onNavigate, translucent = false }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [soundEnabled, toggleSound] = useSoundEnabled();

  const handleNav = (page: PageRoute) => {
    setMobileOpen(false);
    onNavigate(page);
  };

  return (
    <header
      className={`sticky top-0 z-50 border-b border-outline-variant ${
        translucent ? 'bg-surface/90 backdrop-blur-sm' : 'bg-surface/85 backdrop-blur-md'
      }`}
    >
      <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin h-16 flex items-center justify-between gap-gutter-md">
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-headline text-title-lg text-on-surface hover:text-primary transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
        >
          {PROFILE.brand}
        </button>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-gutter-xl">
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`text-label-lg transition-colors duration-state-change whitespace-nowrap shrink-0 inline-flex items-baseline gap-1 cursor-pointer ${
                  isActive
                    ? 'text-on-surface border-b border-primary pb-0.5'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span>{item.label}</span>
                {item.badge && (
                  <span className="text-label-sm text-primary tabular-nums">{item.badge}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            data-sound="custom"
            onClick={toggleSound}
            aria-label={soundEnabled ? 'Mute micro sound effects' : 'Enable micro sound effects'}
            aria-pressed={soundEnabled}
            title={soundEnabled ? 'Sound ON' : 'Sound OFF'}
            className={`inline-flex items-center justify-center w-9 h-9 rounded-full border transition-colors duration-state-change shrink-0 cursor-pointer ${
              soundEnabled
                ? 'bg-surface-container text-primary border-outline-variant hover:border-primary'
                : 'bg-surface-container text-on-surface-variant border-outline-variant hover:border-primary hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {soundEnabled ? 'volume_up' : 'volume_off'}
            </span>
          </button>
          <a
            href={PROFILE.cvUrl}
            download={PROFILE.cvFilename}
            aria-label="Download CV"
            title="Download CV"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container text-on-surface border border-outline-variant hover:border-primary hover:text-primary transition-colors duration-state-change shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              download
            </span>
          </a>
          <button
            type="button"
            onClick={() => handleNav('contact')}
            className="hidden sm:inline-flex items-center justify-center gap-2 px-5 py-2 rounded-full bg-primary-container text-on-primary-container font-label font-medium hover:bg-primary hover:text-on-primary transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="text-label-md">Let&apos;s Talk</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-sm bg-surface-container text-on-surface border border-outline-variant hover:border-primary transition-colors duration-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              {mobileOpen ? 'close' : 'drag_handle'}
            </span>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-outline-variant bg-surface-container-low px-gutter-md py-gutter-md">
          <div className="flex flex-col gap-gutter-sm">
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`py-2 text-left text-label-lg transition-colors cursor-pointer ${
                    isActive ? 'text-primary' : 'text-on-surface hover:text-primary'
                  }`}
                >
                  {item.label}
                  {item.badge ? ` ${item.badge}` : ''}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
