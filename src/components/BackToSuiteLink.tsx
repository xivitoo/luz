import React from 'react';
import {ArrowLeft} from 'lucide-react';

interface BackToSuiteLinkProps {
  compact?: boolean;
  iconOnly?: boolean;
  className?: string;
}

export const SUITE_URL = 'https://xiviot.com/';

export const BackToSuiteLink: React.FC<BackToSuiteLinkProps> = ({
  compact = false,
  iconOnly = false,
  className = '',
}) => {
  return (
    <a
      href={SUITE_URL}
      aria-label="Volver a la Suite"
      title="Volver a la Suite"
      className={`md-transition inline-flex items-center justify-center gap-1.5 rounded-full border border-[var(--md-outline-variant)]/55 bg-[var(--md-surface-container-lowest)] text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-surface)] font-medium whitespace-nowrap shrink-0 ${
        iconOnly
          ? 'h-11 w-11 p-0'
          : compact
            ? 'min-h-[38px] px-3 py-1.5 text-xs'
            : 'min-h-[44px] px-4 py-2 text-xs'
      } ${className}`}
    >
      <ArrowLeft width={15} height={15} className="h-[15px] w-[15px] shrink-0" aria-hidden="true" />
      {!iconOnly && <span>Volver a la Suite</span>}
    </a>
  );
};
