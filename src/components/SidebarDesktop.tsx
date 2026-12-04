import React from 'react';
import {BarChart3, Calculator, Download, Moon, Sun, Zap} from 'lucide-react';
import type {AppTab, DataStatus, DayMode, ZoneId} from '../types/electricity';
import {ZONE_LIST} from '../types/electricity';
import type {ThemeMode} from '../hooks/useTheme';
import {BackToSuiteLink} from './BackToSuiteLink';
import {BrandLogo} from './BrandLogo';
import {KofiFooterButton} from './KofiFooterButton';

interface SidebarDesktopProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  zone: ZoneId;
  onZoneChange: (zone: ZoneId) => void;
  dayMode: DayMode;
  onDayModeChange: (mode: DayMode) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  status: DataStatus;
  isOnline: boolean;
  canInstall: boolean;
  onInstallClick: () => void;
}

const NAV_ITEMS: Array<{id: AppTab; label: string; icon: React.FC<{className?: string}>}> = [
  {id: 'today', label: 'Hoy', icon: Zap},
  {id: 'hours', label: '24 horas', icon: BarChart3},
  {id: 'calculator', label: 'Calculadora', icon: Calculator},
];

function getStatusLabel(status: DataStatus, isOnline: boolean): string {
  if (isOnline && status === 'online-fresh') return 'Online · Actualizado';
  if (status === 'offline-fallback') return 'Offline · Respaldo guardado';
  return 'Offline · Últimos precios guardados';
}

export const SidebarDesktop: React.FC<SidebarDesktopProps> = ({
  activeTab,
  onSelectTab,
  zone,
  onZoneChange,
  dayMode,
  onDayModeChange,
  theme,
  onToggleTheme,
  status,
  isOnline,
  canInstall,
  onInstallClick,
}) => {
  return (
    <aside className="hidden lg:flex lg:w-80 lg:shrink-0 lg:flex-col lg:justify-between lg:fixed lg:inset-y-0 lg:left-0 border-r border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950 p-5">
      <div className="space-y-6">
        {/* Brand + Volver a la Suite */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandLogo size="sm" />
            <div className="min-w-0">
              <div className="text-sm font-bold tracking-tight text-neutral-950 dark:text-white truncate">
                Luz by XivIoT
              </div>
              <div className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                {getStatusLabel(status, isOnline)}
              </div>
            </div>
          </div>

          <BackToSuiteLink />
        </div>

        {/* Navigation */}
        <nav aria-label="Navegación principal" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`min-h-[44px] w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950'
                    : 'text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-900'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Zone & Date selectors */}
        <div className="space-y-4 border-t border-neutral-200 pt-5 dark:border-neutral-800">
          <div>
            <label
              htmlFor="desktop-zone-select"
              className="block text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-1.5"
            >
              Zona eléctrica
            </label>
            <select
              id="desktop-zone-select"
              value={zone}
              onChange={(e) => onZoneChange(e.target.value as ZoneId)}
              className="min-h-[44px] w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-sm font-medium text-neutral-900 focus:border-neutral-900 focus:outline-none dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100 dark:focus:border-white"
            >
              {ZONE_LIST.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-1.5">
              Jornada
            </span>
            <div
              role="group"
              aria-label="Seleccionar día"
              className="grid grid-cols-2 gap-1 rounded-xl border border-neutral-200 bg-neutral-100 p-1 dark:border-neutral-800 dark:bg-neutral-900"
            >
              <button
                type="button"
                onClick={() => onDayModeChange('today')}
                className={`min-h-[44px] rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  dayMode === 'today'
                    ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950'
                    : 'text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
                }`}
              >
                Hoy
              </button>
              <button
                type="button"
                onClick={() => onDayModeChange('tomorrow')}
                className={`min-h-[44px] rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  dayMode === 'tomorrow'
                    ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950'
                    : 'text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
                }`}
              >
                Mañana
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
            className="min-h-[44px] w-full inline-flex items-center justify-between gap-2 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2 text-xs font-medium text-neutral-800 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700 transition-colors cursor-pointer"
          >
            <span>{theme === 'dark' ? 'Modo oscuro' : 'Modo claro'}</span>
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
          </button>

          {canInstall && (
            <button
              type="button"
              onClick={onInstallClick}
              className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-xl border border-neutral-900 bg-neutral-900 px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 transition-colors cursor-pointer"
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              Instalar Luz by XivIoT
            </button>
          )}
        </div>
      </div>

      {/* Permanent Desktop Footer */}
      <footer className="border-t border-neutral-200 pt-5 dark:border-neutral-800 space-y-3">
        <KofiFooterButton fullWidth />
        <p className="text-[11px] leading-relaxed text-neutral-500 dark:text-neutral-400">
          Luz by XivIoT · Tarifa regulada PVPC en España (Red Eléctrica). Funciona sin conexión.
        </p>
      </footer>
    </aside>
  );
};
