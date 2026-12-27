import React from 'react';
import {Moon, Sun} from 'lucide-react';
import type {ThemeMode} from '../hooks/useTheme';
import {BackToSuiteLink} from './BackToSuiteLink';
import {BrandLogo} from './BrandLogo';

interface HeaderMobileProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export const HeaderMobile: React.FC<HeaderMobileProps> = ({
  theme,
  onToggleTheme,
}) => {
  return (
    <header
      style={{backgroundColor: 'var(--md-bar-glass)'}}
      className="lg:hidden sticky top-0 z-30 border-b border-[var(--md-outline-variant)]/45 backdrop-blur-md"
    >
      <div className="flex h-14 items-center justify-between gap-2 px-3 sm:px-6">
        <div className="flex items-center gap-2.5 min-w-0">
          <BrandLogo size="sm" />
          <span className="block truncate text-sm font-semibold tracking-tight text-[var(--md-on-surface)]">
            Luz by XivIoT
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <BackToSuiteLink compact />

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
            className="md-transition h-11 w-11 inline-flex items-center justify-center rounded-full border border-[var(--md-outline-variant)]/55 bg-[var(--md-surface-container-lowest)] text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)] cursor-pointer shrink-0"
          >
            {theme === 'dark' ? (
              <Sun width={18} height={18} className="h-[18px] w-[18px]" aria-hidden="true" />
            ) : (
              <Moon width={18} height={18} className="h-[18px] w-[18px]" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
