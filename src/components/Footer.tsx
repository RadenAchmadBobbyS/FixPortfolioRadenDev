import { useEffect, useRef } from "react";
import { PROFILE, type PageRoute } from "../data/portfolio";
import { useInteractive } from "../context/InteractiveContext";
import { CopyEmailButton } from "./CopyEmailButton";
import { FooterCreatures3D } from "./FooterCreatures3D";

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
  elevated?: boolean;
}

const SOCIAL_LINKS = [
  { label: "LinkedIn", href: PROFILE.linkedin, external: true },
  { label: "GitHub", href: PROFILE.github, external: true },
  { label: "WhatsApp", href: PROFILE.whatsappUrl, external: true },
];

export function Footer({ onNavigate, elevated = false }: FooterProps) {
  const { blueprintOpen, toggleBlueprint, setFooterInView } = useInteractive();
  const footerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        setFooterInView(visible);
      },
      { threshold: 0.08 }
    );
    io.observe(el);

    return () => {
      io.disconnect();
      setFooterInView(false);
    };
  }, [setFooterInView]);

  return (
    <footer
      ref={footerRef}
      className={`relative ${
        elevated ? "z-30" : "z-10"
      } border-t border-outline-variant bg-surface-dim/85 backdrop-blur-sm pt-gutter-xl pb-gutter-lg overflow-x-clip`}
    >
      <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin flex flex-col gap-gutter-lg">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <button
              type="button"
              onClick={() => onNavigate("home")}
              className="font-headline text-title-md text-on-surface hover:text-primary transition-colors cursor-pointer"
            >
              {PROFILE.brand}
            </button>
            <span className="text-label-sm text-on-surface-variant tabular-nums">
              ©2026 {PROFILE.shortName}
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-gutter-lg gap-y-2">
            {SOCIAL_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                className="text-label-md text-on-surface-variant hover:text-primary transition-colors duration-state-change"
              >
                {item.label}
              </a>
            ))}
            <CopyEmailButton className="text-label-md text-on-surface-variant hover:text-primary" />
            <button
              type="button"
              data-sound="custom"
              onClick={toggleBlueprint}
              aria-pressed={blueprintOpen}
              title="Toggle Pixel Inspector / Blueprint Grid (Shortcut: G)"
              className={`px-2 py-0.5 rounded-sm border font-mono text-[11px] transition-colors duration-state-change cursor-pointer ${
                blueprintOpen
                  ? "bg-primary-container/20 border-primary text-primary"
                  : "bg-surface-container border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary"
              }`}
            >
              Grid [G]
            </button>
          </div>
        </div>

        {/* 6 Interactive 3D Creatures Bouncing on Top of the Footer Letters */}
        <FooterCreatures3D />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-outline-variant/40 pt-gutter-md text-label-sm font-mono text-on-surface-variant/75">
          <span>{PROFILE.location} • Interactive WebGL Mascot Crew</span>
          <span>Hover or click the 3D creatures</span>
        </div>
      </div>
    </footer>
  );
}
