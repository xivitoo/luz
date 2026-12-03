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
      className="fixed bottom-20 right-4 left-4 sm:left-auto sm:w-96 lg:bottom-6 lg:right-6 z-50 rounded-2xl border border-neutral-200 bg-white p-4 shadow-xl dark:border-neutral-800 dark:bg-neutral-900"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="pr-1">
          <p className="text-sm font-semibold text-neutral-950 dark:text-white">
            ¿Te ayuda Luz by XivIoT?
          </p>
          <p className="mt-1 text-xs leading-relaxed text-neutral-600 dark:text-neutral-300">
            Mantenemos el servicio gratuito, rápido y sin publicidad. Si te resulta útil, puedes invitar a un café al proyecto.
          </p>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Cerrar aviso de donación"
          className="min-h-[44px] min-w-[44px] -mt-1 -mr-1 inline-flex shrink-0 items-center justify-center rounded-xl text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <a
          href={KOFI_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onDismiss}
          className="min-h-[44px] flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-neutral-900 px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 transition-colors whitespace-nowrap"
        >
          <KofiIcon className="h-4 w-4 shrink-0" />
          <span>Donación</span>
        </a>

        <button
          type="button"
          onClick={onDismiss}
          className="min-h-[44px] rounded-xl border border-neutral-200 bg-white px-4 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300 dark:hover:bg-neutral-800 transition-colors cursor-pointer whitespace-nowrap"
        >
          Ahora no
        </button>
      </div>
    </div>
  );
};
