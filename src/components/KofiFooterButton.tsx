import React from 'react';
import {KofiIcon} from './KofiIcon';

export const KOFI_URL = 'https://ko-fi.com/U1D02BMLEE';

interface KofiFooterButtonProps {
  fullWidth?: boolean;
}

export const KofiFooterButton: React.FC<KofiFooterButtonProps> = ({fullWidth = false}) => {
  return (
    <a
      href={KOFI_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`md-transition min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full border border-[var(--md-outline-variant)]/55 bg-[var(--md-surface-container-lowest)] px-5 py-2 text-xs font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)] whitespace-nowrap ${
        fullWidth ? 'w-full' : ''
      }`}
    >
      <KofiIcon size={16} className="h-4 w-4 shrink-0" />
      <span>Donación</span>
    </a>
  );
};
