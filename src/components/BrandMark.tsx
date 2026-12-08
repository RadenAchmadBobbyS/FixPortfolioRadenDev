interface BrandMarkProps {
  className?: string;
  dotClassName?: string;
}

/**
 * Geometric open-circle ® monogram matching the brand logo mark:
 * open ring in the top-right corner with an accent dot and geometric R inside.
 */
export function BrandMark({
  className = 'w-4 h-4 text-primary shrink-0',
  dotClassName = 'fill-[#EC6938]',
}: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Open circle leaving a clean gap in the top-right corner */}
      <path
        d="M 20.6 9.7 A 9 9 0 1 1 14.3 3.4"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Accent dot in the top-right opening */}
      <circle cx="18.35" cy="5.65" r="1.85" className={dotClassName} />
      {/* Geometric R inside */}
      <path
        d="M 9 16.5 V 7.5 H 12.6 A 2.4 2.4 0 0 1 12.6 12.3 H 9 M 12.1 12.3 L 15.6 16.5"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
