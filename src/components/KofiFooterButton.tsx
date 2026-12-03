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
      className={`min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-2 text-xs font-semibold text-neutral-900 hover:bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap ${
        fullWidth ? 'w-full' : ''
      }`}
    >
      <KofiIcon className="h-4 w-4 shrink-0" />
      <span>Donación</span>
    </a>
  );
};
