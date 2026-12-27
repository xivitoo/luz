import React from 'react';
import {X} from 'lucide-react';
import {KOFI_URL} from './KofiFooterButton';
import {KofiIcon} from './KofiIcon';

interface KofiBannerProps {
  isVisible: boolean;
  onDismiss: () => void;
}

export const KofiBanner: React.FC<KofiBannerProps> = ({isVisible, onDismiss}) => {
  if (!isVisible) return null;

  return (
    <div
      role="dialog"
      aria-label="Apoya a Luz by XivIoT"
      className="fixed bottom-24 right-4 left-4 sm:left-auto sm:w-96 lg:bottom-6 lg:right-6 z-50 rounded-[24px] border border-[var(--md-outline-variant)]/55 bg-[var(--md-surface-container-high)] p-4 sm:p-5"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="pr-1">
          <p className="text-sm font-semibold text-[var(--md-on-surface)]">
            ¿Te ayuda Luz by XivIoT?
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--md-on-surface-variant)]">
            Mantenemos el servicio gratuito, rápido y sin publicidad. Si te resulta útil, puedes invitar a un café al proyecto.
          </p>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Cerrar aviso de donación"
          className="md-transition h-11 w-11 -mt-1 -mr-1 inline-flex shrink-0 items-center justify-center rounded-full text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container-highest)] hover:text-[var(--md-on-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)] cursor-pointer"
        >
          <X width={18} height={18} className="h-[18px] w-[18px]" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <a
          href={KOFI_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onDismiss}
          className="md-transition min-h-[44px] flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[var(--md-primary)] px-4 py-2 text-xs font-semibold text-[var(--md-on-primary)] hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-surface-container-high)] whitespace-nowrap"
        >
          <KofiIcon size={16} className="h-4 w-4 shrink-0" />
          <span>Donación</span>
        </a>

        <button
          type="button"
          onClick={onDismiss}
          className="md-transition min-h-[44px] rounded-full border border-[var(--md-outline-variant)]/55 bg-[var(--md-surface-container-lowest)] px-4 py-2 text-xs font-medium text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)] cursor-pointer whitespace-nowrap"
        >
          Ahora no
        </button>
      </div>
    </div>
  );
};
