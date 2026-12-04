import React from 'react';
import {Download, Moon, Sun} from 'lucide-react';
import type {DataStatus, ZoneId} from '../types/electricity';
import {ZONE_LIST} from '../types/electricity';
import type {ThemeMode} from '../hooks/useTheme';
import {BackToSuiteLink} from './BackToSuiteLink';
import {BrandLogo} from './BrandLogo';

interface HeaderMobileProps {
  zone: ZoneId;
  onZoneChange: (zone: ZoneId) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  status: DataStatus;
  isOnline: boolean;
  canInstall: boolean;
  onInstallClick: () => void;
}

function getCompactStatusText(status: DataStatus, isOnline: boolean): string {
  if (isOnline && status === 'online-fresh') return 'Online · Actualizado';
  if (status === 'offline-fallback') return 'Offline · Respaldo guardado';
  return 'Offline · Últimos precios guardados';
}

export const HeaderMobile: React.FC<HeaderMobileProps> = ({
  zone,
  onZoneChange,
  theme,
  onToggleTheme,
  status,
  isOnline,
  canInstall,
  onInstallClick,
}) => {
  const fullStatus = getCompactStatusText(status, isOnline);
  const shortStatus = isOnline && status === 'online-fresh' ? 'Online' : 'Offline';

  return (
    <header className="lg:hidden sticky top-0 z-30 border-b border-neutral-200 bg-white/95 backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-950/95">
      {/* Top row: Brand + Volver a la Suite */}
      <div className="flex items-center justify-between gap-2 px-3 pt-2 pb-1.5">
        <div className="flex items-center gap-2 min-w-0">
          <BrandLogo size="sm" />
          <div className="min-w-0">
            <span className="block truncate text-sm font-bold tracking-tight text-neutral-950 dark:text-white">
              Luz by XivIoT
            </span>
            <span
              title={fullStatus}
              className="block truncate text-[10px] font-medium text-neutral-500 dark:text-neutral-400"
            >
              {shortStatus}
            </span>
          </div>
        </div>

        <BackToSuiteLink compact />
      </div>

      {/* Bottom controls row: Zone, Install PWA, Theme */}
      <div className="flex items-center justify-between gap-2 border-t border-neutral-100 px-3 py-1.5 dark:border-neutral-900">
        <div className="flex-1 min-w-0">
          <label htmlFor="mobile-zone-select" className="sr-only">
            Zona eléctrica
          </label>
          <select
            id="mobile-zone-select"
            value={zone}
            onChange={(e) => onZoneChange(e.target.value as ZoneId)}
            className="min-h-[44px] w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-xs font-medium text-neutral-900 focus:border-neutral-900 focus:outline-none dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100 dark:focus:border-white"
          >
            {ZONE_LIST.map((z) => (
              <option key={z.id} value={z.id}>
                {z.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {canInstall && (
            <button
              type="button"
              onClick={onInstallClick}
              aria-label="Instalar aplicación Luz by XivIoT"
              title="Instalar PWA"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-neutral-900 px-3 text-xs font-semibold text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 transition-colors cursor-pointer"
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden xs:inline whitespace-nowrap">Instalar</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-800 hover:bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
