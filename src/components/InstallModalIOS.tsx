import React from 'react';
import {Share, PlusSquare, X} from 'lucide-react';
import {BackToSuiteLink} from './BackToSuiteLink';
import {BrandLogo} from './BrandLogo';

interface InstallModalIOSProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InstallModalIOS: React.FC<InstallModalIOSProps> = ({isOpen, onClose}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ios-install-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 shadow-2xl dark:border-neutral-800 dark:bg-neutral-900">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <BrandLogo size="md" />
            <div className="min-w-0">
              <h3
                id="ios-install-title"
                className="text-base font-bold text-neutral-950 dark:text-white truncate"
              >
                Instalar Luz by XivIoT en iOS
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Acceso directo y consulta sin conexión en Safari
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar guía de instalación"
            className="min-h-[44px] min-w-[44px] -mt-1 -mr-1 inline-flex shrink-0 items-center justify-center rounded-xl text-neutral-500 hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <ol className="mt-5 space-y-3 text-sm text-neutral-700 dark:text-neutral-300">
          <li className="flex items-start gap-3">
            <span className="font-mono-tabular text-xs font-bold text-neutral-950 dark:text-white pt-0.5">
              01.
            </span>
            <span className="flex-1">
              Pulsa el botón <strong className="font-semibold text-neutral-950 dark:text-white inline-flex items-center gap-1">Compartir <Share className="h-3.5 w-3.5 inline" aria-hidden="true" /></strong> en la barra inferior de Safari.
            </span>
          </li>
          <li className="flex items-start gap-3">
            <span className="font-mono-tabular text-xs font-bold text-neutral-950 dark:text-white pt-0.5">
              02.
            </span>
            <span className="flex-1">
              Desliza hacia abajo y selecciona <strong className="font-semibold text-neutral-950 dark:text-white inline-flex items-center gap-1">Añadir a pantalla de inicio <PlusSquare className="h-3.5 w-3.5 inline" aria-hidden="true" /></strong>.
            </span>
          </li>
          <li className="flex items-start gap-3">
            <span className="font-mono-tabular text-xs font-bold text-neutral-950 dark:text-white pt-0.5">
              03.
            </span>
            <span className="flex-1">
              Confirma pulsando <strong className="font-semibold text-neutral-950 dark:text-white">Añadir</strong> arriba a la derecha.
            </span>
          </li>
        </ol>

        <div className="mt-6 flex items-center gap-2.5">
          <BackToSuiteLink />
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] flex-1 rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 transition-colors cursor-pointer"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};
