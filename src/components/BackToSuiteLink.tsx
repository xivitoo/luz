import React from 'react';
import {ArrowLeft} from 'lucide-react';

interface BackToSuiteLinkProps {
  compact?: boolean;
  className?: string;
}

export const SUITE_URL = 'https://xivitoo.github.io/';

export const BackToSuiteLink: React.FC<BackToSuiteLinkProps> = ({
  compact = false,
  className = '',
}) => {
  return (
    <a
      href={SUITE_URL}
      aria-label="Volver a la Suite"
      className={`inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-neutral-50 text-neutral-800 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700 font-medium whitespace-nowrap shrink-0 transition-colors ${
        compact ? 'min-h-[36px] px-2.5 py-1.5 text-xs' : 'min-h-[44px] px-3 py-2 text-xs'
      } ${className}`}
    >
      <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Volver a la Suite</span>
    </a>
  );
};
