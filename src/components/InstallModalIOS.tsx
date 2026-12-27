import React, {useEffect} from 'react';
import {PlusSquare, Share, X} from 'lucide-react';
import {BackToSuiteLink} from './BackToSuiteLink';
import {BrandLogo} from './BrandLogo';

interface InstallModalIOSProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InstallModalIOS: React.FC<InstallModalIOSProps> = ({isOpen, onClose}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ios-install-title"
      style={{backgroundColor: 'var(--md-scrim)'}}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="native-scroll w-full sm:max-w-md max-h-[90dvh] overflow-y-auto rounded-t-[28px] sm:rounded-[28px] border border-[var(--md-outline-variant)]/45 bg-[var(--md-surface-container-low)] p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:pb-6">
        {/* Bottom-sheet grab handle on mobile */}
        <div
          className="sm:hidden mx-auto mb-4 h-1 w-10 rounded-full bg-[var(--md-outline-variant)]"
          aria-hidden="true"
        />

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <BrandLogo size="md" />
            <div className="min-w-0">
              <h3
                id="ios-install-title"
                className="text-base font-bold text-[var(--md-on-surface)] truncate"
              >
                Instalar Luz by XivIoT en iOS
              </h3>
              <p className="text-xs text-[var(--md-on-surface-variant)]">
                Acceso directo y consulta sin conexión en Safari
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar guía de instalación"
            className="md-transition h-11 w-11 -mt-1 -mr-1 inline-flex shrink-0 items-center justify-center rounded-full text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container-highest)] hover:text-[var(--md-on-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)] cursor-pointer"
          >
            <X width={18} height={18} className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        </div>

        <ol className="mt-5 space-y-3 text-sm text-[var(--md-on-surface-variant)]">
          <li className="flex items-start gap-3 rounded-2xl bg-[var(--md-surface-container-lowest)] border border-[var(--md-outline-variant)]/35 p-3.5">
            <span className="font-mono-tabular text-xs font-bold text-[var(--md-primary)] pt-0.5">
              01.
            </span>
            <span className="flex-1">
              Pulsa <strong className="font-semibold text-[var(--md-on-surface)] inline-flex items-center gap-1">Compartir <Share width={14} height={14} className="h-3.5 w-3.5 inline" aria-hidden="true" /></strong> en la barra inferior de Safari.
            </span>
          </li>
          <li className="flex items-start gap-3 rounded-2xl bg-[var(--md-surface-container-lowest)] border border-[var(--md-outline-variant)]/35 p-3.5">
            <span className="font-mono-tabular text-xs font-bold text-[var(--md-primary)] pt-0.5">
              02.
            </span>
            <span className="flex-1">
              Desliza hacia abajo y elige <strong className="font-semibold text-[var(--md-on-surface)] inline-flex items-center gap-1">Añadir a pantalla de inicio <PlusSquare width={14} height={14} className="h-3.5 w-3.5 inline" aria-hidden="true" /></strong>.
            </span>
          </li>
          <li className="flex items-start gap-3 rounded-2xl bg-[var(--md-surface-container-lowest)] border border-[var(--md-outline-variant)]/35 p-3.5">
            <span className="font-mono-tabular text-xs font-bold text-[var(--md-primary)] pt-0.5">
              03.
            </span>
            <span className="flex-1">
              Confirma pulsando <strong className="font-semibold text-[var(--md-on-surface)]">Añadir</strong> arriba a la derecha.
            </span>
          </li>
        </ol>

        <div className="mt-6 flex items-center gap-2.5">
          <BackToSuiteLink />
          <button
            type="button"
            onClick={onClose}
            className="md-transition min-h-[44px] flex-1 rounded-full bg-[var(--md-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--md-on-primary)] hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)] cursor-pointer"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};
